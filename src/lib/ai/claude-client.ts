import type {
  NarrativeRequestBody,
  InsightsRequestBody,
  QueryContextBody,
  AIStoryNarrative,
  AIInsightSummary,
  AIQueryResponse,
} from '@/types/ai';

const TIMEOUT_MS = 30_000;

/* ── Typed error ─────────────────────────────────────────────── */
export class AIError extends Error {
  constructor(
    message: string,
    /** true = silently fall back; false = show user-visible error */
    public readonly fallback: boolean = false
  ) {
    super(message);
    this.name = 'AIError';
  }
}

/* ── Fetch helper with timeout ───────────────────────────────── */
async function fetchAI<T>(path: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const json = await res.json();

    if (!res.ok) {
      // The route sets fallback:true when the API key is absent or Claude errored
      throw new AIError(
        json.error ?? `HTTP ${res.status}`,
        json.fallback === true
      );
    }

    return json as T;
  } catch (err) {
    if (err instanceof AIError) throw err;

    if ((err as Error).name === 'AbortError') {
      throw new AIError('Request timed out', false);
    }

    throw new AIError((err as Error).message ?? 'Network error', false);
  } finally {
    clearTimeout(timer);
  }
}

/* ── Public API ──────────────────────────────────────────────── */
export async function generateAINarrative(
  body: NarrativeRequestBody
): Promise<AIStoryNarrative> {
  return fetchAI<AIStoryNarrative>('/api/ai/narrative', body);
}

export async function generateAIInsights(
  body: InsightsRequestBody
): Promise<AIInsightSummary> {
  return fetchAI<AIInsightSummary>('/api/ai/insights', body);
}

export async function queryWithAI(
  body: QueryContextBody
): Promise<AIQueryResponse> {
  return fetchAI<AIQueryResponse>('/api/ai/query', body);
}
