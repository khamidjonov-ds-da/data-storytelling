import { create } from 'zustand';
import type { AIState } from '@/types/ai';

const initialState = {
  aiNarrative: null,
  isGeneratingNarrative: false,
  narrativeError: null,
  narrativeFallback: false,
  aiInsights: null,
  isGeneratingInsights: false,
  insightsError: null,
  queryHistory: [],
  isQuerying: false,
  queryError: null,
  lastQueryResponse: null,
};

export const useAIStore = create<AIState>((set) => ({
  ...initialState,

  setAINarrative: (n) => set({ aiNarrative: n }),
  setIsGeneratingNarrative: (v) => set({ isGeneratingNarrative: v }),
  setNarrativeError: (e) => set({ narrativeError: e }),
  setNarrativeFallback: (v) => set({ narrativeFallback: v }),

  setAIInsights: (i) => set({ aiInsights: i }),
  setIsGeneratingInsights: (v) => set({ isGeneratingInsights: v }),
  setInsightsError: (e) => set({ insightsError: e }),

  addQueryHistoryEntry: (entry) =>
    set((s) => ({ queryHistory: [entry, ...s.queryHistory].slice(0, 5) })),
  setIsQuerying: (v) => set({ isQuerying: v }),
  setQueryError: (e) => set({ queryError: e }),
  setLastQueryResponse: (r) => set({ lastQueryResponse: r }),

  reset: () => set({ ...initialState }),
}));
