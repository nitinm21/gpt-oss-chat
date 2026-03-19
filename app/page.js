'use client';

import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { marked } from 'marked';

// Configure marked
marked.setOptions({
  breaks: true,
  gfm: true,
});

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function createThread(title = 'New Chat') {
  return {
    id: generateId(),
    title,
    messages: [],
    createdAt: Date.now(),
  };
}

function sanitizeThreads(threads) {
  if (!Array.isArray(threads)) {
    return [];
  }

  return threads.map((thread) => ({
    ...thread,
    messages: Array.isArray(thread?.messages)
      ? thread.messages.map(({ attachments, ...message }) => message)
      : [],
  }));
}

// Icons as components
function IconPlus() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function IconSend() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}


function IconStop() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function IconMonitor() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

const REQUEST_MODEL = 'openai/gpt-oss-120b';
const UI_MODEL_LABEL = 'GPT OSS 120B';
const SCROLL_FOLLOW_THRESHOLD = 120;

function IconArrowDown() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14" />
      <path d="M6 13l6 6 6-6" />
    </svg>
  );
}

function isNearBottom(element, threshold = SCROLL_FOLLOW_THRESHOLD) {
  if (!element) {
    return true;
  }

  return element.scrollHeight - element.scrollTop - element.clientHeight <= threshold;
}

function resizeComposerTextarea(element) {
  if (!element) {
    return;
  }

  const maxHeight = 220;
  element.style.height = '0px';
  const nextHeight = Math.min(element.scrollHeight, maxHeight);
  element.style.height = `${Math.max(56, nextHeight)}px`;
  element.style.overflowY = element.scrollHeight > maxHeight ? 'auto' : 'hidden';
}

export default function Home() {
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarClosedDesktop, setSidebarClosedDesktop] = useState(false);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState('system'); // 'system', 'light', 'dark'
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);

  const chatAreaRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);

  // Load threads and system prompt from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('chat-threads');
    if (saved) {
      try {
        const parsed = sanitizeThreads(JSON.parse(saved));
        setThreads(parsed);
        if (parsed.length > 0) {
          setActiveThreadId(parsed[0].id);
        }
      } catch {
        // ignore parse errors
      }
    }
    const savedPrompt = localStorage.getItem('chat-system-prompt');
    if (savedPrompt) setSystemPrompt(savedPrompt);

    const savedTheme = localStorage.getItem('chat-theme');
    if (savedTheme) {
      setTheme(savedTheme);
      document.body.setAttribute('data-theme', savedTheme);
    }
  }, []);

  // Update theme when it changes
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('chat-theme', theme);
  }, [theme]);

  // Save threads to localStorage
  useEffect(() => {
    if (threads.length > 0) {
      localStorage.setItem('chat-threads', JSON.stringify(threads));
    }
  }, [threads]);

  useLayoutEffect(() => {
    resizeComposerTextarea(inputRef.current);
  }, [inputText]);

  const activeThread = threads.find((t) => t.id === activeThreadId);
  const hasActiveMessages = Boolean(activeThread && activeThread.messages.length > 0);
  const composerStatus = isStreaming
    ? 'Generating…'
    : 'Enter to send · Shift+Enter for a new line';

  const scrollToLatest = useCallback((behavior = 'auto') => {
    const container = chatAreaRef.current;
    if (!container) {
      return;
    }

    container.scrollTo({ top: container.scrollHeight, behavior });
    shouldAutoScrollRef.current = true;
    setShowJumpToLatest(false);
  }, []);

  const syncScrollIntent = useCallback(() => {
    const nearBottom = isNearBottom(chatAreaRef.current);
    shouldAutoScrollRef.current = nearBottom;
    setShowJumpToLatest(hasActiveMessages && !nearBottom);
  }, [hasActiveMessages]);

  useEffect(() => {
    if (!hasActiveMessages) {
      shouldAutoScrollRef.current = true;
      setShowJumpToLatest(false);
      return;
    }

    shouldAutoScrollRef.current = true;
    setShowJumpToLatest(false);

    const frame = requestAnimationFrame(() => {
      scrollToLatest('auto');
    });

    return () => cancelAnimationFrame(frame);
  }, [activeThreadId, hasActiveMessages, scrollToLatest]);

  useEffect(() => {
    if (!hasActiveMessages || !shouldAutoScrollRef.current) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      scrollToLatest('auto');
    });

    return () => cancelAnimationFrame(frame);
  }, [activeThread?.messages, hasActiveMessages, scrollToLatest]);

  const handleNewThread = useCallback(() => {
    shouldAutoScrollRef.current = true;
    setShowJumpToLatest(false);

    const thread = createThread();
    setThreads((prev) => [thread, ...prev]);
    setActiveThreadId(thread.id);
    setSidebarOpenMobile(false);
    inputRef.current?.focus();
  }, []);

  const handleDeleteThread = useCallback((e, threadId) => {
    e.stopPropagation();
    setThreads((prev) => {
      const updated = prev.filter((t) => t.id !== threadId);
      if (threadId === activeThreadId) {
        setActiveThreadId(updated.length > 0 ? updated[0].id : null);
      }
      if (updated.length === 0) {
        localStorage.removeItem('chat-threads');
      }
      return updated;
    });
  }, [activeThreadId]);

  const handleSelectThread = useCallback((threadId) => {
    shouldAutoScrollRef.current = true;
    setShowJumpToLatest(false);
    setActiveThreadId(threadId);
    setSidebarOpenMobile(false);
    inputRef.current?.focus();
  }, []);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setSidebarOpenMobile((prev) => !prev);
    } else {
      setSidebarClosedDesktop((prev) => !prev);
    }
  }, []);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text) return;
    if (isStreaming) return;

    shouldAutoScrollRef.current = true;
    setShowJumpToLatest(false);

    let currentThreadId = activeThreadId;

    // Auto-create thread if none exists
    if (!currentThreadId) {
      const thread = createThread();
      setThreads((prev) => [thread, ...prev]);
      currentThreadId = thread.id;
      setActiveThreadId(thread.id);
    }

    const userMessage = {
      id: generateId(),
      role: 'user',
      content: text,
    };

    const assistantMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
      isStreaming: true,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === currentThreadId
          ? {
            ...t,
            messages: [...t.messages, userMessage, assistantMessage],
            // Auto-title from first message
            title:
              t.messages.length === 0
                ? text.substring(0, 50) + (text.length > 50 ? '…' : '')
                : t.title,
          }
          : t
      )
    );

    setInputText('');

    setIsStreaming(true);
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      // Grab the current thread messages to send as context
      const currentThread = threads.find((t) => t.id === currentThreadId);
      const previousMessages = currentThread ? currentThread.messages : [];
      const allMessages = [
        ...previousMessages.filter((m) => !m.isStreaming).map((m) => ({
          role: m.role,
          content: m.content,
        })),
        {
          role: 'user',
          content: text,
        },
      ];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: allMessages,
          model: REQUEST_MODEL,
          system_prompt: systemPrompt || undefined,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Request failed');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'delta') {
                setThreads((prev) =>
                  prev.map((t) =>
                    t.id === currentThreadId
                      ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMessage.id
                            ? { ...m, content: m.content + data.text }
                            : m
                        ),
                      }
                      : t
                  )
                );
              } else if (data.type === 'error') {
                setThreads((prev) =>
                  prev.map((t) =>
                    t.id === currentThreadId
                      ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMessage.id
                            ? { ...m, content: `Error: ${data.message}`, isStreaming: false }
                            : m
                        ),
                      }
                      : t
                  )
                );
              } else if (data.type === 'done') {
                setThreads((prev) =>
                  prev.map((t) =>
                    t.id === currentThreadId
                      ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMessage.id
                            ? { ...m, isStreaming: false }
                            : m
                        ),
                      }
                      : t
                  )
                );
              }
            } catch {
              // ignore malformed JSON
            }
          }
        }
      }
    } catch (error) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === currentThreadId
            ? {
              ...t,
              messages: t.messages.map((m) => {
                if (m.id !== assistantMessage.id) {
                  return m;
                }

                if (error.name === 'AbortError') {
                  return { ...m, isStreaming: false };
                }

                return {
                  ...m,
                  content: `Error: ${error.message}`,
                  isStreaming: false,
                };
              }),
            }
            : t
        )
      );
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }, [inputText, isStreaming, activeThreadId, threads, systemPrompt]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  // Auto-resize textarea
  const handleInputChange = useCallback((e) => {
    setInputText(e.target.value);
  }, []);

  const handleSystemPromptChange = useCallback((e) => {
    setSystemPrompt(e.target.value);
    localStorage.setItem('chat-system-prompt', e.target.value);
  }, []);

  const handleChatScroll = useCallback(() => {
    syncScrollIntent();
  }, [syncScrollIntent]);

  const handleJumpToLatest = useCallback(() => {
    scrollToLatest('smooth');
  }, [scrollToLatest]);

  function renderMarkdown(text) {
    return { __html: marked.parse(text || '') };
  }

  return (
    <div className="app">
      {/* Sidebar overlay for mobile */}
      <div
        className={`sidebar-overlay ${sidebarOpenMobile ? 'visible' : ''}`}
        onClick={() => setSidebarOpenMobile(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarClosedDesktop ? 'closed-desktop' : ''} ${sidebarOpenMobile ? 'open-mobile' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-brand">Chat</span>
          <button type="button" className="btn-new-chat" onClick={handleNewThread}>
            <IconPlus />
            New Chat
          </button>
        </div>
        <div className="thread-list">
          {threads.map((thread) => (
            <div
              key={thread.id}
              className={`thread-item ${thread.id === activeThreadId ? 'active' : ''}`}
            >
              <button
                type="button"
                className="thread-select"
                onClick={() => handleSelectThread(thread.id)}
                aria-current={thread.id === activeThreadId ? 'page' : undefined}
              >
                <span className="thread-title">{thread.title}</span>
              </button>
              <button
                type="button"
                className="thread-delete"
                onClick={(e) => handleDeleteThread(e, thread.id)}
                aria-label={`Delete ${thread.title}`}
              >
                <IconTrash />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main id="main-content" className="main">
        <h1 className="sr-only">GPT OSS Chat</h1>
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button
              type="button"
              className="btn-sidebar-toggle"
              onClick={toggleSidebar}
              aria-label="Toggle Sidebar"
            >
              <IconMenu />
            </button>
            <div className="model-badge" aria-label={`Model: ${UI_MODEL_LABEL}`}>
              <span className="model-badge-title">{UI_MODEL_LABEL}</span>
            </div>
          </div>
          <div className="header-right">
            <button
              type="button"
              className={`btn-settings ${showSettings ? 'active' : ''}`}
              onClick={() => setShowSettings(!showSettings)}
              title="Open Settings"
              aria-label="Open Settings"
              aria-expanded={showSettings}
              aria-controls="settings-panel"
            >
              <IconSettings />
            </button>
          </div>
        </header>

        {/* System Prompt Panel */}
        {showSettings && (
          <div id="settings-panel" className="settings-panel">
            <div className="settings-panel-row">
              <div className="settings-panel-group">
                <div className="settings-panel-header">
                  <span className="settings-panel-label">Theme</span>
                </div>
                <div className="theme-toggle-group">
                  <button
                    type="button"
                    className={`btn-theme ${theme === 'system' ? 'active' : ''}`}
                    onClick={() => setTheme('system')}
                    title="System Theme"
                  >
                    <IconMonitor /> System
                  </button>
                  <button
                    type="button"
                    className={`btn-theme ${theme === 'light' ? 'active' : ''}`}
                    onClick={() => setTheme('light')}
                    title="Light Theme"
                  >
                    <IconSun /> Light
                  </button>
                  <button
                    type="button"
                    className={`btn-theme ${theme === 'dark' ? 'active' : ''}`}
                    onClick={() => setTheme('dark')}
                    title="Dark Theme"
                  >
                    <IconMoon /> Dark
                  </button>
                </div>
              </div>
            </div>

            <div className="settings-panel-header settings-panel-section">
              <span className="settings-panel-label">System Prompt</span>
              <span className="settings-panel-hint">Instructs the AI how to behave</span>
            </div>
            <textarea
              className="system-prompt-input"
              placeholder="You are a helpful assistant…"
              value={systemPrompt}
              onChange={handleSystemPromptChange}
              aria-label="System Prompt"
              name="system_prompt"
              autoComplete="off"
              rows={3}
            />
          </div>
        )}

        {/* Chat Area */}
        <div ref={chatAreaRef} className="chat-area" onScroll={handleChatScroll}>
          {(!activeThread || activeThread.messages.length === 0) ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <IconChat />
              </div>
              <h2>Start a conversation</h2>
              <p>Ask a question or paste context to get started.</p>
            </div>
          ) : (
            <div className="messages">
              {activeThread.messages.map((msg) => (
                <div key={msg.id} className={`message ${msg.role}`}>
                  <span className="sr-only">{msg.role === 'user' ? 'Your message' : 'Assistant response'}</span>
                  {msg.content && (
                    <div
                      className={`message-content ${msg.isStreaming ? 'streaming-cursor' : ''}`}
                      dangerouslySetInnerHTML={renderMarkdown(msg.content)}
                    />
                  )}
                  {msg.isStreaming && !msg.content && (
                    <div className="loading-dots">
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {showJumpToLatest && (
            <div className="jump-to-latest-wrap">
              <button
                type="button"
                className="btn-jump-to-latest"
                onClick={handleJumpToLatest}
                aria-label="Jump to latest response"
              >
                <span>Latest</span>
                <IconArrowDown />
              </button>
            </div>
          )}

          {/* Input Area */}
          <div className="input-area">
            <div className="input-shell">
              <textarea
                ref={inputRef}
                className="chat-input"
                placeholder="Send a message…"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                aria-label="Message"
                name="prompt"
                autoComplete="off"
                rows={1}
              />
              <div className="composer-footer">
                <div className="composer-status" aria-live="polite">
                  {composerStatus}
                </div>
                <div className="composer-actions">
                  {isStreaming ? (
                    <button
                      type="button"
                      className="btn-send"
                      onClick={stopStreaming}
                      aria-label="Stop Response"
                    >
                      <IconStop />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-send"
                      onClick={handleSend}
                      disabled={!inputText.trim()}
                      aria-label="Send Message"
                    >
                      <IconSend />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
