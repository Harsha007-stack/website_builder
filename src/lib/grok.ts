// ============================================================
// Grok (xAI) API Client — uses OpenAI-compatible REST API
// ============================================================

const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';

class GrokApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'GrokApiError';
  }
}

interface GrokMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function generateWithGrok(
  systemPrompt: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  userPrompt: string
): Promise<ReadableStream<Uint8Array>> {
  const grokApiKey = process.env.GROK_API_KEY?.trim();
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();

  if (!grokApiKey) {
    throw new GrokApiError('GROK_API_KEY is not configured', 400);
  }
  if (grokApiKey === geminiApiKey || grokApiKey.startsWith('AIza')) {
    throw new GrokApiError(
      'Grok requires an xAI API key. A Gemini API key cannot be used with Grok; set GROK_API_KEY to an xAI API key.',
      400
    );
  }

  const messages: GrokMessage[] = [
    { role: 'system', content: systemPrompt },
    ...history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    { role: 'user', content: userPrompt },
  ];

  const response = await fetch(GROK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${grokApiKey}`,
    },
    body: JSON.stringify({
      model: 'grok-beta',
      messages,
      stream: true,
      max_tokens: 16384,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    const message = response.status === 401 || response.status === 403
      ? 'Grok rejected the API key. Set GROK_API_KEY to a valid xAI API key; a Gemini API key cannot be used with Grok.'
      : `Grok API error: ${response.status} ${error}`;
    throw new GrokApiError(message, response.status);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  return new ReadableStream({
    async start(controller) {
      const reader = response.body?.getReader();
      if (!reader) {
        controller.close();
        return;
      }

      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            buffer += decoder.decode();
          } else {
            buffer += decoder.decode(value, { stream: true });
          }

          const lines = buffer.split('\n');
          buffer = done ? '' : (lines.pop() || '');
          for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine === 'data: [DONE]') continue;
            if (!trimmedLine.startsWith('data: ')) continue;

            try {
              const data = JSON.parse(trimmedLine.slice(6));
              const text = data.choices?.[0]?.delta?.content || '';
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            } catch {
              // skip malformed lines
            }
          }
          if (done) break;
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      } finally {
        reader.releaseLock();
      }
    },
  });
}
