'use client';

import { Message } from '@/types';
import { Bot, User } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  // Strip code blocks from display text for assistant messages
  const displayContent = message.role === 'assistant'
    ? message.content.replace(/```[\w]*\n?[\s\S]*?```/g, '').trim()
    : message.content;

  return (
    <div className={`message ${isUser ? 'message-user' : 'message-assistant'}`}>
      <div className={`message-avatar ${isUser ? 'avatar-user' : 'avatar-ai'}`}>
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>
      <div className="message-body">
        <div className="message-meta">
          <span className="message-role">{isUser ? 'You' : 'AI Builder'}</span>
          {message.model && (
            <span className={`message-model-tag model-${message.model}`}>
              {message.model === 'gemini' ? '✦ Gemini' : '⚡ Grok'}
            </span>
          )}
        </div>
        <div className={`message-content ${isUser ? 'content-user' : 'content-ai'}`}>
          {displayContent || (
            <span className="code-generated-notice">
              ✅ Code generated — see preview →
            </span>
          )}
        </div>
        {message.role === 'assistant' && message.generatedCode && (
          <div className="code-generated-badge">
            <span>✅ Website generated</span>
          </div>
        )}
      </div>
    </div>
  );
}
