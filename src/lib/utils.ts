// ============================================================
// Code Parsing Utilities
// ============================================================
import { ParsedCode } from '@/types';

/**
 * Extract code from markdown code blocks
 */
export function extractCode(text: string): string {
  // Accept an unfinished fence too; models may hit their output limit before closing it.
  const codeBlock = text.match(
    /```(?:html|jsx|javascript|css)?[ \t]*\r?\n?([\s\S]*?)(?:```|$)/i
  );
  if (codeBlock) return codeBlock[1].trim();

  // If no code block found, check if it looks like HTML/code directly
  if (text.includes('<!DOCTYPE html') || text.includes('<html')) {
    return text.trim();
  }

  return text.trim();
}

export function isCompleteHtmlDocument(html: string): boolean {
  const count = (pattern: RegExp) => (html.match(pattern) || []).length;

  return (
    /<html\b/i.test(html) &&
    /<body\b/i.test(html) &&
    /<\/body\s*>/i.test(html) &&
    /<\/html\s*>/i.test(html) &&
    count(/<style\b/gi) === count(/<\/style\s*>/gi) &&
    count(/<script\b/gi) === count(/<\/script\s*>/gi)
  );
}

/**
 * Parse a full HTML file into HTML, CSS, and JS parts
 */
export function parseHtmlCode(fullHtml: string): ParsedCode {
  let css = '';
  let js = '';
  let html = fullHtml;

  // Extract CSS from <style> tags
  const styleMatch = fullHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
  if (styleMatch) {
    css = styleMatch.map((s) => s.replace(/<style[^>]*>|<\/style>/gi, '')).join('\n\n').trim();
  }

  // Extract JS from <script> tags (but not type="application/json")
  const scriptMatch = fullHtml.match(/<script(?![^>]*type=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/gi);
  if (scriptMatch) {
    js = scriptMatch
      .map((s) => s.replace(/<script[^>]*>|<\/script>/gi, ''))
      .join('\n\n')
      .trim();
  }

  // Strip style and script from body HTML for the "HTML" tab (structural view)
  html = fullHtml
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .trim();

  return { html, css, js, fullHtml };
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

/**
 * Extract the explanation text (non-code part) from AI response
 */
export function extractExplanation(text: string): string {
  return text
    .replace(/```[\w]*\n?[\s\S]*?```/g, '')
    .trim();
}
