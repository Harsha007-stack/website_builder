'use client';

import { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  Eye,
  Code2,
  Sun,
  Moon,
  Bot,
  UsersRound,
  Save,
} from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { ParsedCode, AIModel, OutputFormat, SaveStatus } from '@/types';
import ModelSelector from './ModelSelector';

interface ToolbarProps {
  code: ParsedCode;
  model: AIModel;
  format: OutputFormat;
  isDark: boolean;
  activeView: 'preview' | 'code';
  onModelChange: (model: AIModel) => void;
  onFormatChange: (format: OutputFormat) => void;
  onToggleDark: () => void;
  onViewChange: (view: 'preview' | 'code') => void;
  onOpenCollaboration: () => void;
  onSave: () => void;
  saveStatus: SaveStatus;
  saveError: string;
}

export default function Toolbar({
  code,
  model,
  format,
  isDark,
  activeView,
  onModelChange,
  onFormatChange,
  onToggleDark,
  onViewChange,
  onOpenCollaboration,
  onSave,
  saveStatus,
  saveError,
}: ToolbarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!code.fullHtml) return;
    await navigator.clipboard.writeText(code.fullHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    if (!code.fullHtml) return;

    const zip = new JSZip();

    if (format === 'html') {
      zip.file('index.html', code.fullHtml);
      if (code.css) zip.file('styles.css', code.css);
      if (code.js) zip.file('script.js', code.js);
      zip.file('README.md', `# Generated Website\n\nBuilt with AI Code Generator using ${model === 'gemini' ? 'Google Gemini' : 'xAI Grok'}.\n\n## Files\n- \`index.html\` — Main HTML file (open this in a browser)\n- \`styles.css\` — Extracted CSS\n- \`script.js\` — Extracted JavaScript\n`);
    } else {
      zip.file('App.jsx', code.fullHtml);
      zip.file('README.md', `# Generated React Component\n\nBuilt with AI Code Generator using ${model === 'gemini' ? 'Google Gemini' : 'xAI Grok'}.\n`);
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, `ai-generated-${Date.now()}.zip`);
  };

  return (
    <header className="toolbar">
      {/* Logo */}
      <div className="toolbar-logo">
        <div className="logo-icon">
          <Bot size={20} />
        </div>
        <span className="logo-text">AI Builder</span>
        <span className="logo-badge">beta</span>
      </div>

      {/* Center controls */}
      <div className="toolbar-center">
        <ModelSelector
          model={model}
          format={format}
          onModelChange={onModelChange}
          onFormatChange={onFormatChange}
        />
      </div>

      {/* Right controls */}
      <div className="toolbar-right">
        <button className="btn-icon btn-icon-label" onClick={onOpenCollaboration} title="Collaborate">
          <UsersRound size={15} />
          <span>Collaborate</span>
        </button>

        <div className="toolbar-divider" />

        {/* View toggle */}
        <div className="selector-group">
          <button
            onClick={() => onViewChange('preview')}
            className={`selector-btn ${activeView === 'preview' ? 'selector-btn-active-blue' : ''}`}
            title="Live Preview"
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>
          <button
            onClick={() => onViewChange('code')}
            className={`selector-btn ${activeView === 'code' ? 'selector-btn-active-blue' : ''}`}
            title="Code Editor"
          >
            <Code2 size={14} />
            <span>Code</span>
          </button>
        </div>

        <div className="toolbar-divider" />

        <button
          className={`btn-icon btn-icon-label toolbar-save ${saveStatus === 'error' ? 'toolbar-save-error' : ''}`}
          onClick={onSave}
          disabled={saveStatus === 'saving'}
          title={saveError || 'Save changes to Supabase'}
        >
          <Save size={15} />
          <span>
            {saveStatus === 'saving'
              ? 'Saving…'
              : saveStatus === 'saved'
                ? 'Saved'
                : saveStatus === 'error'
                  ? 'Save failed'
                  : 'Save'}
          </span>
        </button>

        <div className="toolbar-divider" />

        {/* Copy */}
        <button
          className="btn-icon btn-icon-label"
          onClick={handleCopy}
          disabled={!code.fullHtml}
          title="Copy code"
        >
          {copied ? <Check size={15} className="text-green" /> : <Copy size={15} />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>

        {/* Download ZIP */}
        <button
          className="btn-icon btn-icon-label btn-primary-outline"
          onClick={handleDownloadZip}
          disabled={!code.fullHtml}
          title="Download as ZIP"
        >
          <Download size={15} />
          <span>Download</span>
        </button>

        <div className="toolbar-divider" />

        {/* Dark mode */}
        <button className="btn-icon" onClick={onToggleDark} title="Toggle dark/light mode">
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
