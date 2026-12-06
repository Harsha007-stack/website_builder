// ============================================================
// Shared TypeScript Types
// ============================================================

export type AIModel = 'gemini' | 'grok';
export type OutputFormat = 'html' | 'react';
export type SaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';
export type SaveAction = () => Promise<void>;

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  generatedCode?: string;
  model?: AIModel;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  generatedHtml?: string;
  generatedCss?: string;
  generatedJs?: string;
  modelUsed: AIModel;
  outputFormat: OutputFormat;
  createdAt: Date;
  updatedAt: Date;
}

export interface GenerateRequest {
  prompt: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  model: AIModel;
  format: OutputFormat;
  projectId?: string;
  conversationId?: string;
}

export interface GenerateResponse {
  code: string;
  explanation?: string;
  model: AIModel;
}

export interface ParsedCode {
  html: string;
  css: string;
  js: string;
  fullHtml: string;
}

export interface TabType {
  id: 'preview' | 'html' | 'css' | 'js';
  label: string;
}

export interface ApiUsage {
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}
