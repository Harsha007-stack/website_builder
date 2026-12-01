'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, Maximize2, Minimize2, AlertCircle } from 'lucide-react';

interface PreviewPanelProps {
  htmlContent: string;
}

function addPreviewBaseUrl(htmlContent: string): string {
  const baseTag = '<base href="about:srcdoc">';

  if (/<head(?:\s[^>]*)?>/i.test(htmlContent)) {
    return htmlContent.replace(/<head(?:\s[^>]*)?>/i, (headTag) => `${headTag}${baseTag}`);
  }

  return `${baseTag}${htmlContent}`;
}

export default function PreviewPanel({ htmlContent }: PreviewPanelProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);

  useEffect(() => {
    if (!htmlContent) return;
    setHasError(false);
    setIsLoading(true);
  }, [htmlContent, previewVersion]);

  const handleRefresh = () => {
    if (!htmlContent) return;
    setPreviewVersion((version) => version + 1);
  };

  if (!htmlContent) {
    return (
      <div className="preview-empty">
        <div className="preview-empty-content">
          <div className="preview-empty-icon">🎨</div>
          <h3>Live Preview</h3>
          <p>Your generated website will appear here</p>
          <div className="preview-hint-cards">
            <div className="hint-card">
              <span>💬</span>
              <span>Type a prompt in the chat</span>
            </div>
            <div className="hint-card">
              <span>⚡</span>
              <span>AI generates the code</span>
            </div>
            <div className="hint-card">
              <span>👁️</span>
              <span>See it live instantly</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`preview-container ${isFullscreen ? 'preview-fullscreen' : ''}`}>
      {/* Preview toolbar */}
      <div className="preview-toolbar">
        <div className="preview-toolbar-left">
          <div className="browser-dots">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>
          <div className="preview-url-bar">
            <span>preview.local</span>
          </div>
        </div>
        <div className="preview-toolbar-right">
          {isLoading && <span className="preview-loading-text">Loading…</span>}
          <button className="btn-icon" onClick={handleRefresh} title="Refresh preview">
            <RefreshCw size={14} />
          </button>
          <button
            className="btn-icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* iframe */}
      {hasError ? (
        <div className="preview-error">
          <AlertCircle size={32} />
          <p>Failed to render preview</p>
          <button className="btn-primary" onClick={handleRefresh}>
            Try Again
          </button>
        </div>
      ) : (
        <iframe
          key={previewVersion}
          className="preview-iframe"
          srcDoc={addPreviewBaseUrl(htmlContent)}
          sandbox="allow-scripts allow-forms allow-modals"
          title="Live Preview"
          onLoad={() => setIsLoading(false)}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
