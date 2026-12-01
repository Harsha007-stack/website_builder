'use client';

import { AIModel, OutputFormat } from '@/types';
import { Sparkles, Zap, Code2, FileCode } from 'lucide-react';

interface ModelSelectorProps {
  model: AIModel;
  format: OutputFormat;
  onModelChange: (model: AIModel) => void;
  onFormatChange: (format: OutputFormat) => void;
}

export default function ModelSelector({
  model,
  format,
  onModelChange,
  onFormatChange,
}: ModelSelectorProps) {
  return (
    <div className="model-selector">
      {/* Model switcher */}
      <div className="selector-group">
        <button
          onClick={() => onModelChange('gemini')}
          className={`selector-btn ${model === 'gemini' ? 'selector-btn-active-gemini' : ''}`}
          title="Google Gemini"
        >
          <Sparkles size={14} />
          <span>Gemini</span>
        </button>
        <button
          onClick={() => onModelChange('grok')}
          className={`selector-btn ${model === 'grok' ? 'selector-btn-active-grok' : ''}`}
          title="xAI Grok"
        >
          <Zap size={14} />
          <span>Grok</span>
        </button>
      </div>

      {/* Format switcher */}
      <div className="selector-group">
        <button
          onClick={() => onFormatChange('html')}
          className={`selector-btn ${format === 'html' ? 'selector-btn-active-blue' : ''}`}
          title="HTML + CSS + JS"
        >
          <FileCode size={14} />
          <span>HTML</span>
        </button>
        <button
          onClick={() => onFormatChange('react')}
          className={`selector-btn ${format === 'react' ? 'selector-btn-active-blue' : ''}`}
          title="React JSX"
        >
          <Code2 size={14} />
          <span>React</span>
        </button>
      </div>
    </div>
  );
}
