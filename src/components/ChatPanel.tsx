'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { Message, AIModel, OutputFormat } from '@/types';
import MessageBubble from './Message';

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  onSend: (prompt: string) => void;
  onClear: () => void;
  model: AIModel;
  format: OutputFormat;
}

export default function ChatPanel({
  messages,
  isLoading,
  onSend,
  onClear,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [input]);

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput('');
  }, [input, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestions = [
    '🛒 E-commerce product page',
    '🎵 Music streaming app UI',
    '📊 Analytics dashboard',
    '🌐 Portfolio website',
    '🎮 Browser-based game',
    '☁️ SaaS landing page',
  ];

  return (
    <div className="chat-panel">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <Sparkles size={18} className="chat-header-icon" />
          <span className="chat-header-title">Conversation</span>
          {messages.length > 0 && (
            <span className="chat-count">{messages.filter((m) => m.role === 'user').length} prompts</span>
          )}
        </div>
        {messages.length > 0 && (
          <button className="btn-icon" onClick={onClear} title="Clear conversation">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="messages-list">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Sparkles size={40} />
            </div>
            <h3 className="empty-title">What will you build today?</h3>
            <p className="empty-desc">
              Describe the website or app you want. I'll generate it instantly with live preview.
            </p>
            <div className="suggestions-grid">
              {suggestions.map((s) => (
                <button
                  key={s}
                  className="suggestion-pill"
                  onClick={() => setInput(s.replace(/^[^\s]+ /, ''))}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}

        {/* Typing indicator */}
        {isLoading && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span />
              <span />
              <span />
            </div>
            <span className="typing-label">Generating...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you want to build... (Enter to send, Shift+Enter for new line)"
            className="chat-textarea"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="send-btn"
            title="Send message"
          >
            {isLoading ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
          </button>
        </div>
        <p className="input-hint">
          AI can make mistakes. Review generated code before deploying.
        </p>
      </div>
    </div>
  );
}
