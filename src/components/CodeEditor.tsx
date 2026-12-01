'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ParsedCode } from '@/types';

// Monaco must be loaded client-side only
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface CodeEditorProps {
  code: ParsedCode;
  isDark: boolean;
}

type TabId = 'full' | 'html' | 'css' | 'js';

const tabs: { id: TabId; label: string; language: string }[] = [
  { id: 'full', label: 'Full HTML', language: 'html' },
  { id: 'html', label: 'Structure', language: 'html' },
  { id: 'css', label: 'Styles', language: 'css' },
  { id: 'js', label: 'JavaScript', language: 'javascript' },
];

export default function CodeEditor({ code, isDark }: CodeEditorProps) {
  const [activeTab, setActiveTab] = useState<TabId>('full');

  const getContent = (): string => {
    switch (activeTab) {
      case 'full': return code.fullHtml || '';
      case 'html': return code.html || '';
      case 'css': return code.css || '';
      case 'js': return code.js || '';
      default: return '';
    }
  };

  const getLanguage = (): string => {
    return tabs.find((t) => t.id === activeTab)?.language || 'html';
  };

  if (!code.fullHtml) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-content">
          <div style={{ fontSize: '2.5rem' }}>💻</div>
          <p>Generated code will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="code-editor-container">
      {/* Tab bar */}
      <div className="editor-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`editor-tab ${activeTab === tab.id ? 'editor-tab-active' : ''}`}
          >
            {tab.label}
            {tab.id !== 'full' && (
              <span className="tab-size">
                {tab.id === 'html' && code.html ? `${Math.round(code.html.length / 1024 * 10) / 10}kb` : ''}
                {tab.id === 'css' && code.css ? `${Math.round(code.css.length / 1024 * 10) / 10}kb` : ''}
                {tab.id === 'js' && code.js ? `${Math.round(code.js.length / 1024 * 10) / 10}kb` : ''}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Monaco editor */}
      <div className="monaco-wrapper">
        <MonacoEditor
          height="100%"
          language={getLanguage()}
          value={getContent()}
          theme={isDark ? 'vs-dark' : 'light'}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            wordWrap: 'on',
            padding: { top: 16 },
            renderWhitespace: 'none',
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: true,
            renderLineHighlight: 'line',
            smoothScrolling: true,
            cursorBlinking: 'smooth',
          }}
        />
      </div>
    </div>
  );
}
