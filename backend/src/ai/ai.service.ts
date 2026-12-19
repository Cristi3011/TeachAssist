import { Injectable, InternalServerErrorException, ServiceUnavailableException } from '@nestjs/common';

type ChatHistoryItem = {
  role: 'user' | 'assistant';
  content: string;
};

@Injectable()
export class AiService {
  async chat(message: string, history: ChatHistoryItem[] = []) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY is not configured',
      );
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent` +
      `?key=${encodeURIComponent(apiKey)}`;

    const contents = history.slice(-10).map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    }));
    contents.push({ role: 'user', parts: [{ text: message }] });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  'You are the TeachAssist academic assistant. Help students understand course topics clearly, ' +
                  'use educational examples, ask guiding questions when appropriate, and do not claim to use sources ' +
                  'unless course material has been explicitly provided.',
              },
            ],
          },
          contents,
          generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 512,
          },
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new InternalServerErrorException(
          `Gemini request failed (${response.status}): ${errorBody}`,
        );
      }

      const data = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const reply =
        data.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || '')
          .join('')
          .trim() || '';

      if (!reply) {
        throw new InternalServerErrorException(
          'Gemini returned an empty response',
        );
      }

      return { reply };
    } catch (error) {
      if (error instanceof InternalServerErrorException) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ServiceUnavailableException(
          'Gemini did not respond within 30 seconds',
        );
      }
      throw new InternalServerErrorException(
        'Could not connect to Gemini',
      );
    } finally {
      clearTimeout(timeout);
    }
  }
}
