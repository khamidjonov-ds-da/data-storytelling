import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import type { InsightsRequestBody, AIInsightSummary } from '@/types/ai';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SYSTEM = `You are a data quality analyst producing a "Key Findings" card for a business dashboard.
Write crisp findings: one bold stat + one plain-English sentence each.
Classify severity honestly. Respond only with valid JSON. No markdown, no code fences.`;

function buildPrompt(body: InsightsRequestBody): string {
  const { fileName, rowCount, topCorrelations, outlierColumns, highestVarianceColumn, missingPatterns } = body;

  return `Dataset: ${fileName} (${rowCount.toLocaleString()} rows)

Statistical findings to interpret:
${JSON.stringify({ topCorrelations, outlierColumns, highestVarianceColumn, missingPatterns }, null, 2)}

Generate 3-5 key findings ordered from most important to least important.

Respond with this exact JSON structure (no markdown, no code fences):
{
  "headline": "<10-15 word summary of the single most important characteristic of this dataset>",
  "findings": [
    {
      "id": "<lowercase-hyphen-slug>",
      "stat": "<the key number, e.g. 'r = 0.87' or '34% missing' or '2.3× std dev'>",
      "sentence": "<one plain-English sentence explaining what this means for the data user>",
      "badge": "<success|warning|danger|info>",
      "relatedColumns": ["<col1>"]
    }
  ]
}

Badge severity guide:
- danger: >20% missing data, or >15% of a column are outliers
- warning: 5-20% missing, high skewness (>2), dominant category (>75% of values)
- info: interesting correlation, trend, or distribution worth noting
- success: data completeness >99%, balanced distributions, stable trends`;
}

const TIMEOUT_MS = 25_000;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'AI features not configured', fallback: true }, { status: 503 });
  }

  try {
    const body: InsightsRequestBody = await req.json();
    const client = new Anthropic();

    const messagePromise = client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM,
      messages: [{ role: 'user', content: buildPrompt(body) }],
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)
    );

    const message = await Promise.race([messagePromise, timeoutPromise]);

    const raw = message.content[0].type === 'text' ? message.content[0].text.trim() : '';
    const parsed: AIInsightSummary = JSON.parse(raw);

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
