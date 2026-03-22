'use client';

import { useCallback } from 'react';
import { useAIStore } from '@/store/ai-store';
import { useAnalysisStore } from '@/store/analysis-store';
import { useStoryStore } from '@/store/story-store';
import { useDataStore } from '@/store/data-store';
import { serializeEDAForNarrative } from '@/lib/ai/eda-serializer';
import { generateAINarrative, AIError } from '@/lib/ai/claude-client';

export function useAINarrative() {
  const {
    setAINarrative,
    setIsGeneratingNarrative,
    setNarrativeError,
    setNarrativeFallback,
  } = useAIStore();
  const { edaResults } = useAnalysisStore();
  const { narrative } = useStoryStore();
  const { fileName } = useDataStore();

  const generate = useCallback(
    async (customInstruction?: string) => {
      if (!edaResults || narrative.sections.length === 0) return;

      const { isGeneratingNarrative } = useAIStore.getState();
      // Allow re-generation (e.g. with custom instruction) even if one exists,
      // but block if a generation is already in flight
      if (isGeneratingNarrative) return;

      setIsGeneratingNarrative(true);
      setNarrativeError(null);
      setNarrativeFallback(false);

      try {
        const sectionIds = narrative.sections.map((s) => s.id);
        const body = serializeEDAForNarrative(
          edaResults,
          fileName ?? 'dataset',
          sectionIds,
          customInstruction
        );
        const result = await generateAINarrative(body);
        setAINarrative(result);
      } catch (err) {
        const isFallback = err instanceof AIError && err.fallback;
        const msg = err instanceof AIError ? err.message : 'Narrative generation failed';

        if (isFallback) {
          // API key absent — silently fall back, hide regenerate button
          setNarrativeFallback(true);
        } else {
          // Network / timeout / malformed — show inline error badge
          setNarrativeError(msg);
        }
      } finally {
        setIsGeneratingNarrative(false);
      }
    },
    [edaResults, narrative, fileName, setAINarrative, setIsGeneratingNarrative, setNarrativeError, setNarrativeFallback]
  );

  return { generate };
}
