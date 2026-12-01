// ============================================================
// POST /api/generate — AI Code Generation Endpoint
// ============================================================
import { NextRequest, NextResponse } from 'next/server';
import { generateWithGemini } from '@/lib/gemini';
import { generateWithGrok } from '@/lib/grok';
import { getSystemPrompt, buildConversationHistory } from '@/lib/prompts';
import { GenerateRequest } from '@/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

function getErrorStatus(error: unknown): number {
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status <= 599
  ) {
    return error.status;
  }

  return 500;
}

export async function POST(req: NextRequest) {
  try {
    const body: GenerateRequest = await req.json();
    const { prompt, history, model, format } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'prompt is required' }, { status: 400 });
    }

    const systemPrompt = getSystemPrompt(format || 'html');
    let stream: ReadableStream<Uint8Array>;

    if (model === 'grok') {
      stream = await generateWithGrok(systemPrompt, history || [], prompt);
    } else {
      // Default to Gemini
      const geminiHistory = buildConversationHistory(history || []);
      stream = await generateWithGemini(systemPrompt, geminiHistory, prompt);
    }

    const reader = stream.getReader();
    let firstChunk: ReadableStreamReadResult<Uint8Array>;
    try {
      firstChunk = await reader.read();
    } catch (error) {
      reader.releaseLock();
      throw error;
    }

    const responseStream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          if (!firstChunk.done) controller.enqueue(firstChunk.value);

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(value);
          }

          controller.close();
        } catch (error) {
          controller.error(error);
        } finally {
          reader.releaseLock();
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: unknown) {
    console.error('[/api/generate] Error:', error);
    const status = getErrorStatus(error);
    const message = status === 503 || status === 429
      ? 'The AI provider is temporarily unavailable. Please try again shortly.'
      : error instanceof Error
        ? error.message
        : 'Internal server error';
    return NextResponse.json({ error: message }, { status });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
