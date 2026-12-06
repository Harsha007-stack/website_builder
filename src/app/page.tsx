'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Message, AIModel, OutputFormat, ParsedCode, SaveAction, SaveStatus } from '@/types';
import { generateId, extractCode, isCompleteHtmlDocument, parseHtmlCode } from '@/lib/utils';
import Toolbar from '@/components/Toolbar';
import ChatPanel from '@/components/ChatPanel';
import PreviewPanel from '@/components/PreviewPanel';
import CodeEditor from '@/components/CodeEditor';
import CollaborationPanel from '@/components/CollaborationPanel';

const EMPTY_CODE: ParsedCode = { html: '', css: '', js: '', fullHtml: '' };

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState<AIModel>('gemini');
  const [format, setFormat] = useState<OutputFormat>('html');
  const [isDark, setIsDark] = useState(true);
  const [activeView, setActiveView] = useState<'preview' | 'code'>('preview');
  const [currentCode, setCurrentCode] = useState<ParsedCode>(EMPTY_CODE);
  const [isCollaborationOpen, setIsCollaborationOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState('');
  const saveActionRef = useRef<SaveAction | null>(null);

  const streamingMsgIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('invite')) {
      setIsCollaborationOpen(true);
    }
  }, []);

  const registerSaveAction = useCallback((action: SaveAction | null) => {
    saveActionRef.current = action;
  }, []);

  const handleSaveStatusChange = useCallback((status: SaveStatus, errorMessage = '') => {
    setSaveStatus(status);
    setSaveError(errorMessage);
    if (status === 'error') setIsCollaborationOpen(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!saveActionRef.current) {
      setIsCollaborationOpen(true);
      return;
    }
    void saveActionRef.current();
  }, []);

  const handleSend = useCallback(
    async (prompt: string) => {
      if (isLoading) return;

      // Add user message
      const userMsg: Message = {
        id: generateId(),
        role: 'user',
        content: prompt,
        timestamp: new Date(),
      };

      // Add placeholder assistant message for streaming
      const assistantMsgId = generateId();
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        model,
        timestamp: new Date(),
        isStreaming: true,
      };

      streamingMsgIdRef.current = assistantMsgId;

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsLoading(true);

      // Build history for context
      const history = messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, history, model, format }),
        });

        if (!response.ok) {
          const responseText = await response.text();
          let message = `Generation failed (HTTP ${response.status}).`;

          try {
            const responseData: unknown = JSON.parse(responseText);
            if (typeof responseData === 'object' && responseData !== null) {
              const errorValue = (responseData as { error?: unknown; message?: unknown }).error
                ?? (responseData as { message?: unknown }).message;
              if (typeof errorValue === 'string' && errorValue.trim()) {
                message = errorValue;
              }
            }
          } catch {
            const plainText = responseText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
            if (plainText && plainText.length <= 300) message = plainText;
          }

          throw new Error(message);
        }

        if (!response.body) throw new Error('No response body');

        // Stream the response
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;

          // Update streaming message
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: fullText, isStreaming: true }
                : m
            )
          );
        }

        // Parse the final code
        const rawCode = extractCode(fullText);
        if (format === 'html' && !isCompleteHtmlDocument(rawCode)) {
          throw new Error(
            'The AI response stopped before the website was complete. Your previous preview is unchanged; please retry or shorten the prompt.'
          );
        }

        const parsed = parseHtmlCode(rawCode);
        setCurrentCode(parsed);

        // Finalize message
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: fullText,
                  generatedCode: rawCode,
                  isStreaming: false,
                }
              : m
          )
        );

        // Auto-switch to preview when code is generated
        if (parsed.fullHtml) {
          setActiveView('preview');
        }
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : 'Something went wrong';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: `❌ Error: ${errMsg}\n\nPlease try again.`,
                  isStreaming: false,
                }
              : m
          )
        );
      } finally {
        setIsLoading(false);
        streamingMsgIdRef.current = null;
      }
    },
    [isLoading, messages, model, format]
  );

  const handleClear = useCallback(() => {
    setMessages([]);
    setCurrentCode(EMPTY_CODE);
  }, []);

  return (
    <div className={`app-root ${isDark ? 'dark' : 'light'}`}>
      {/* Top toolbar */}
      <Toolbar
        code={currentCode}
        model={model}
        format={format}
        isDark={isDark}
        activeView={activeView}
        onModelChange={setModel}
        onFormatChange={setFormat}
        onToggleDark={() => setIsDark((d) => !d)}
        onViewChange={setActiveView}
        onOpenCollaboration={() => setIsCollaborationOpen(true)}
        onSave={handleSave}
        saveStatus={saveStatus}
        saveError={saveError}
      />

      {/* Main layout */}
      <main className="app-main">
        {/* Left: Chat panel */}
        <aside className="chat-sidebar">
          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSend={handleSend}
            onClear={handleClear}
            model={model}
            format={format}
          />
        </aside>

        {/* Right: Preview / Code editor */}
        <section className="preview-section">
          {activeView === 'preview' ? (
            <PreviewPanel htmlContent={currentCode.fullHtml} />
          ) : (
            <CodeEditor code={currentCode} isDark={isDark} onChange={setCurrentCode} />
          )}
        </section>
      </main>
      <CollaborationPanel
        code={currentCode}
        messages={messages}
        onCodeChange={setCurrentCode}
        onMessagesChange={setMessages}
        registerSaveAction={registerSaveAction}
        onSaveStatusChange={handleSaveStatusChange}
        isOpen={isCollaborationOpen}
        onClose={() => setIsCollaborationOpen(false)}
      />
    </div>
  );
}
