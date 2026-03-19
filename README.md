# GPT OSS Chat on Baseten

This folder contains a standalone Next.js chat app based on `personal_chatgpt`, adapted to run against Baseten Model APIs with `openai/gpt-oss-120b`.

The current product is intentionally simple:
- fixed model: `GPT OSS 120B`
- text-only chat
- system prompt support
- streaming responses
- local thread persistence in `localStorage`
- user-aware streaming scroll behavior

## Run It

From the repo root:

```bash
cd baseten_chatgpt
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm run start
```

## Environment

The app reads:

```bash
BASETEN_API_KEY=
BASETEN_BASE_URL=https://inference.baseten.co/v1
BASETEN_MODEL=openai/gpt-oss-120b
```

`.env.example` is included in this folder. For local development, copy it to `.env.local` or use the existing local `.env.local` if present.

## Product Behavior

- The UI no longer exposes model switching. It always sends requests to `openai/gpt-oss-120b`.
- The old Thinking controls were removed from the UI.
- System prompts are sent as the first `system` message in the request.
- File and image attachments are not part of the product anymore.
- If a direct API caller still sends `attachments`, the server returns a `400` with a clear error.
- Existing saved threads are sanitized on load so old attachment payloads are stripped from local storage.

## Interaction Notes

- The composer supports multiline input with `Shift+Enter`.
- `Enter` sends the message.
- While a response is streaming, the chat only auto-follows if the user is already near the bottom.
- If the user scrolls upward during streaming, the app stops forcing scroll and shows a small `Latest` control to jump back down.

## UI Notes

- Geist Sans and Geist Mono are used for typography.
- The visible model chrome is simplified to `GPT OSS 120B`.
- The app uses a restrained glass-style visual treatment instead of the original generic control styling.
- Message alignment now carries role distinction instead of visible `You` / `AI` labels.

## API Notes

The chat route lives at `app/api/chat/route.js`.

Current behavior:
- uses Baseten via the OpenAI-compatible client
- streams SSE `data:` events back to the client
- normalizes `reasoning_effort: "none"` to `low`
- rejects attachments with:

```json
{"error":"File attachments are not supported by the configured Baseten model (GPT OSS)."}
```

## Baseten Setup

Make sure your Baseten account has access to Model APIs and that `openai/gpt-oss-120b` is enabled for your account before testing.
