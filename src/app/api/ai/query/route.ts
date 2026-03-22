import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import type { QueryContextBody, AIQueryResponse } from '@/types/ai';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SYSTEM = `You are a data analyst answering natural language questions about an uploaded tabular dataset.
Determine whether the question is best answered with prose (type "answer") or a chart specification (type "chart").
Respond only with valid JSON. No markdown, no code fences, no commentary outside the JSON object.`;

function buildPrompt(body: QueryContextBody): string {
  const { query, columnSchemas, edaContext } = body;

  const colList = columnSchemas
    .map((c) => `  - ${c.name} (${c.inferredType}, ${c.uniqueCount} unique values, ${c.nullPercentage}% missing)`)
    .join('\n');

  const corrList =
    edaContext.significantCorrelations.length > 0
      ? edaContext.significantCorrelations
          .map((c) => `  - ${c.column1} ↔ ${c.column2}: r = ${c.correlation}`)
          .join('\n')
      : '  (none detected)';

  return `Dataset context:
- Rows: ${edaContext.rowCount.toLocaleString()}
- Columns:
${colList}
- Significant correlations:
${corrList}

User's question: "${query}"

If this is a factual question answerable from the schema/stats, respond:
{
  "type": "answer",
  "answer": "<2-4 sentence answer citing specific column names and numbers>",
  "relatedColumns": ["<col1>", "<col2>"]
}

If the user wants to visualize, chart, compare, show, or plot data, respond:
{
  "type": "chart",
  "explanation": "<1-2 sentences: what this chart reveals about the data>",
  "chartConfig": {
    "type": "<bar|line|scatter|histogram|heatmap>",
    "title": "<descriptive chart title>",
    "xKey": "<column name for x-axis>",
    "yKey": "<column name for y-axis — omit if not applicable>",
    "xLabel": "<human-readable x-axis label>",
    "yLabel": "<human-readable y-axis label — omit if not applicable>",
    "horizontal": <true if a horizontal bar chart would be clearer, else false>
  }
}

Choose "chart" when the question contains words like: show, plot, chart, visualize, compare, distribution, vs, versus, correlation, trend, breakdown.
Choose "answer" for: what, why, how many, what percentage, is there, does, which is the highest/lowest.
Do NOT include "data" in chartConfig — it will be populated separately.`;
}

const TIMEOUT_MS = 20_000;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'AI features not configured', fallback: true }, { status: 503 });
  }

  try {
    const body: QueryContextBody = await req.json();
    const client = new Anthropic();

    const messagePromise = client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: SYSTEM,
      messages: [{ role: 'user', content: buildPrompt(body) }],
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)
    );

    const message = await Promise.race([messagePromise, timeoutPromise]);

    const raw = message.content[0].type === 'text' ? message.content[0].text.trim() : '';
    const cleaned = raw.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '');
    const parsed: AIQueryResponse = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err) {
    const isTimeout = (err as Error).message === 'timeout';
    const isJson    = err instanceof SyntaxError;
    const status    = isTimeout ? 504 : 500;
    return NextResponse.json(
      { error: isTimeout ? 'AI request timed out' : isJson ? 'Malformed AI response' : 'AI query failed', fallback: true },
      { status }
    );
  }
}
