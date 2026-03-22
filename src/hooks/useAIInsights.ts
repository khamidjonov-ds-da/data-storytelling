'use client';

import { useCallback } from 'react';
import { useAIStore } from '@/store/ai-store';
import { useAnalysisStore } from '@/store/analysis-store';
import { serializeEDAForInsights } from '@/lib/ai/eda-serializer';
import { generateAIInsights, AIError } from '@/lib/ai/claude-client';

export function useAIInsights() {
  const { setAIInsights, setIsGeneratingInsights, setInsightsError } = useAIStore();
  const { edaResults } = useAnalysisStore();

  const generate = useCallback(
    async (fileName: string) => {
      if (!edaResults) return;

      const { isGeneratingInsights } = useAIStore.getState();
      if (isGeneratingInsights) return; // idempotent guard

      setIsGeneratingInsights(true);
      setInsightsError(null);

      try {
        const body = serializeEDAForInsights(edaResults, fileName);
        const result = await generateAIInsights(body);
        setAIInsights(result);
      } catch (err) {
        const msg = err instanceof AIError ? err.message : 'Insights generation failed';
        const isFallback = err instanceof AIError && err.fallback;
        // Only surface the error if it's not a silent fallback (e.g. missing key)
        if (!isFallback) setInsightsError(msg);
        // On fallback the card simply won't render — no user-visible error
      } finally {
        setIsGeneratingInsights(false);
      }
    },
    [edaResults, setAIInsights, setIsGeneratingInsights, setInsightsError]
  );

  return { generate };
}
