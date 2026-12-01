// ============================================================
// GET /api/health — Health check endpoint
// ============================================================
import { NextResponse } from 'next/server';

export async function GET() {
  const grokApiKey = process.env.GROK_API_KEY?.trim();
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();

  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    models: {
      gemini: !!geminiApiKey,
      grok: !!grokApiKey && grokApiKey !== geminiApiKey && !grokApiKey.startsWith('AIza'),
    },
    supabase: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
  });
}
