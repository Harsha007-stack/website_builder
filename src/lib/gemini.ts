// ============================================================
// Gemini API Client
// ============================================================
import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
];

function isRetryableGeminiError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  if ('status' in error && typeof error.status === 'number') {
    return [429, 500, 502, 503, 504].includes(error.status);
  }

  return error.message.includes('Failed to parse stream');
}

export async function generateWithGemini(
  systemPrompt: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  userPrompt: string
): Promise<ReadableStream<Uint8Array>> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const preferredModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const fallbackModels = [preferredModel, 'gemini-3.6-flash', 'gemini-3.5-flash-lite']
    .filter((modelName, index, models) => models.indexOf(modelName) === index);

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      let lastError: unknown;

      for (const [index, modelName] of fallbackModels.entries()) {
        let hasSentContent = false;

        try {
          const model = genAI.getGenerativeModel({
            model: modelName,
            systemInstruction: systemPrompt,
            safetySettings,
            generationConfig: {
              temperature: 0.7,
              topP: 0.95,
              maxOutputTokens: 16384,
            },
          });

          const chat = model.startChat({ history });
          const result = await chat.sendMessageStream(userPrompt);

          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(text));
              hasSentContent = true;
            }
          }

          controller.close();
          return;
        } catch (error) {
          lastError = error;
          const hasFallback = index < fallbackModels.length - 1;

          if (hasSentContent || !hasFallback || !isRetryableGeminiError(error)) {
            controller.error(error);
            return;
          }
        }
      }

      controller.error(lastError instanceof Error
        ? lastError
        : new Error('Gemini could not start a generation stream'));
    },
  });
}
