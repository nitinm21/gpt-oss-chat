import OpenAI from 'openai';

export const runtime = 'nodejs';

const DEFAULT_BASE_URL = 'https://inference.baseten.co/v1';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const ATTACHMENT_ERROR =
  'File attachments are not supported by the configured Baseten model (GPT OSS).';

function getClient() {
  const apiKey = process.env.BASETEN_API_KEY;

  if (!apiKey) {
    throw new Error('Missing BASETEN_API_KEY');
  }

  return new OpenAI({
    baseURL: process.env.BASETEN_BASE_URL || DEFAULT_BASE_URL,
    apiKey,
  });
}

function normalizeReasoningEffort(value) {
  if (!value || value === 'none') {
    return 'low';
  }

  if (value === 'low' || value === 'medium' || value === 'high') {
    return value;
  }

  return 'medium';
}

function flattenMessageContent(message) {
  if (Array.isArray(message?.attachments) && message.attachments.length > 0) {
    throw new Error(ATTACHMENT_ERROR);
  }

  if (typeof message?.content !== 'string') {
    return '';
  }

  return message.content.trim();
}

function buildMessages(messages, systemPrompt) {
  const adaptedMessages = [];

  if (typeof systemPrompt === 'string' && systemPrompt.trim()) {
    adaptedMessages.push({
      role: 'system',
      content: systemPrompt.trim(),
    });
  }

  for (const message of messages) {
    const content = flattenMessageContent(message);

    if (!content) {
      continue;
    }

    adaptedMessages.push({
      role: message?.role === 'assistant' ? 'assistant' : 'user',
      content,
    });
  }

  return adaptedMessages;
}

function extractDeltaText(chunk) {
  const content = chunk?.choices?.[0]?.delta?.content;

  if (typeof content === 'string') {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => (part?.type === 'text' ? part.text : ''))
      .join('');
  }

  return '';
}

function jsonError(message, status = 500) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const messages = Array.isArray(body?.messages) ? body.messages : null;

    if (!messages) {
      return jsonError('Invalid request: messages must be an array.', 400);
    }

    const adaptedMessages = buildMessages(messages, body?.system_prompt);
    if (adaptedMessages.length === 0) {
      return jsonError('Invalid request: no message content provided.', 400);
    }

    const client = getClient();
    const encoder = new TextEncoder();
    const requestedModel = process.env.BASETEN_MODEL || DEFAULT_MODEL;
    const reasoningEffort = normalizeReasoningEffort(body?.reasoning_effort);

    const readable = new ReadableStream({
      async start(controller) {
        const send = (payload) => {
          try {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
            );
          } catch {
            // The client may have disconnected.
          }
        };

        const close = () => {
          try {
            controller.close();
          } catch {
            // The stream may already be closed.
          }
        };

        try {
          const stream = await client.chat.completions.create(
            {
              model: requestedModel,
              messages: adaptedMessages,
              stream: true,
              reasoning_effort: reasoningEffort,
            },
            { signal: request.signal }
          );

          for await (const chunk of stream) {
            const text = extractDeltaText(chunk);

            if (text) {
              send({ type: 'delta', text });
            }
          }

          send({ type: 'done' });
          close();
        } catch (error) {
          if (request.signal.aborted) {
            close();
            return;
          }

          send({
            type: 'error',
            message: error?.message || 'Request failed',
          });
          close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    if (error?.message === ATTACHMENT_ERROR) {
      return jsonError(ATTACHMENT_ERROR, 400);
    }

    return jsonError(error?.message || 'Request failed');
  }
}
