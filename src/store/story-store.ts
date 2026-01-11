'use client';

import { create } from 'zustand';
import type { StoryNarrative, ChartConfig } from '@/types';

interface StoryState {
  narrative: StoryNarrative;
  activeSection: string;
  scrollProgress: number;
  promptChartConfig: ChartConfig | null;

  setNarrative: (narrative: StoryNarrative) => void;
  setActiveSection: (sectionId: string) => void;
  setScrollProgress: (progress: number) => void;
  setPromptChartConfig: (config: ChartConfig | null) => void;
  reset: () => void;
}

export const useStoryStore = create<StoryState>((set) => ({
  narrative: { sections: [] },
  activeSection: '',
  scrollProgress: 0,
  promptChartConfig: null,

  setNarrative: (narrative) =>
    set({
      narrative,
      activeSection: narrative.sections[0]?.id || '',
    }),

  setActiveSection: (sectionId) => set({ activeSection: sectionId }),

  setScrollProgress: (progress) => set({ scrollProgress: progress }),

  setPromptChartConfig: (config) => set({ promptChartConfig: config }),

  reset: () =>
    set({
      narrative: { sections: [] },
      activeSection: '',
      scrollProgress: 0,
      promptChartConfig: null,
    }),
}));
