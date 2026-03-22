import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import type { NarrativeRequestBody, AIStoryNarrative } from '@/types/ai';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SYSTEM = `You are a data analyst writing a scroll-driven data story for a general business audience.
Your prose is clear, warm, and insightful — light font-weight style, generous sentences.
Always ground observations in the exact numbers provided. Never fabricate statistics.
Respond only with valid JSON. No markdown, no code fences, no commentary outside the JSON object.`;

function buildPrompt(body: NarrativeRequestBody): string {
  const { edaSummary, sectionIds, customInstruction } = body;

  return `Generate narrative text for a scrollytelling analytics story.

Dataset: ${edaSummary.fileName} — ${edaSummary.rowCount.toLocaleString()} rows × ${edaSummary.columnCount} columns
${customInstruction ? `Tone instruction: ${customInstruction}` : ''}

EDA Summary:
${JSON.stringify(edaSummary, null, 2)}

Required JSON structure (no markdown, no code fences):
{
  "title": "<compelling 6-10 word story title — no colons>",
  "intro": "<2-3 sentence context-setting introduction that hooks the reader>",
  "sectionNarratives": [
    {
      "sectionId": "<must be exactly one of: ${sectionIds.join(', ')}>",
      "paragraphs": ["<paragraph 1>", "<paragraph 2>"]
    }
  ],
  "conclusion": "<2-3 sentence so-what conclusion. Must start: 'The key takeaway:'>"
}

Rules:
- sectionNarratives must contain exactly one entry per sectionId, in the given order: ${sectionIds.join(', ')}
- Each paragraph: 2-4 conversational sentences citing specific numbers and column names
- Title: no colons, max 10 words
- Conclusion must begin with exactly "The key takeaway:"`;
}

const TIMEOUT_MS = 25_000;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'AI features not configured', fallback: true }, { status: 503 });
  }

  try {
    const body: NarrativeRequestBody = await req.json();
    const client = new Anthropic();

    const messagePromise = client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: SYSTEM,
      messages: [{ role: 'user', content: buildPrompt(body) }],
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)
    );

    const message = await Promise.race([messagePromise, timeoutPromise]);

    const raw = message.content[0].type === 'text' ? message.content[0].text.trim() : '';

    // Strip any accidental markdown fences
    const cleaned = raw.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '');
    const parsed: AIStoryNarrative = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err) {
    const isTimeout = (err as Error).message === 'timeout';
    const isJson    = err instanceof SyntaxError;
    const status    = isTimeout ? 504 : 500;
    return NextResponse.json(
      { error: isTimeout ? 'AI request timed out' : isJson ? 'Malformed AI response' : 'AI generation failed', fallback: true },
      { status }
    );
  }
}
