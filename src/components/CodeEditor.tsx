'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ParsedCode } from '@/types';
import { parseHtmlCode } from '@/lib/utils';

// Monaco must be loaded client-side only
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

interface CodeEditorProps {
  code: ParsedCode;
  isDark: boolean;
  onChange: (code: ParsedCode) => void;
}

type TabId = 'full' | 'html' | 'css' | 'js';

const tabs: { id: TabId; label: string; language: string }[] = [
  { id: 'full', label: 'Full HTML', language: 'html' },
  { id: 'html', label: 'Structure', language: 'html' },
  { id: 'css', label: 'Styles', language: 'css' },
  { id: 'js', label: 'JavaScript', language: 'javascript' },
];

export default function CodeEditor({ code, isDark, onChange }: CodeEditorProps) {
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

  const handleChange = (value: string | undefined) => {
    if (value === undefined) return;
    if (activeTab === 'full') {
      onChange(parseHtmlCode(value));
      return;
    }

    const updated = { ...code, [activeTab]: value };
    const styleTag = updated.css ? `<style>\n${updated.css}\n</style>` : '';
    const scriptTag = updated.js ? `<script>\n${updated.js}\n</script>` : '';
    let fullHtml = updated.html;

    if (styleTag) {
      fullHtml = /<\/head>/i.test(fullHtml)
        ? fullHtml.replace(/<\/head>/i, `${styleTag}\n</head>`)
        : fullHtml.replace(/<body\b[^>]*>/i, (openingBody) => `${styleTag}\n${openingBody}`);
    }
    if (scriptTag) {
      fullHtml = /<\/body>/i.test(fullHtml)
        ? fullHtml.replace(/<\/body>/i, `${scriptTag}\n</body>`)
        : `${fullHtml}\n${scriptTag}`;
    }

    onChange({ ...updated, fullHtml });
  };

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
          onChange={handleChange}
          theme={isDark ? 'vs-dark' : 'light'}
          options={{
            readOnly: false,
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
