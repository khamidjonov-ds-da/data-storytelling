'use client';

import { create } from 'zustand';
import type { EDAResults } from '@/types';

interface AnalysisState {
  edaResults: EDAResults | null;
  isAnalyzing: boolean;
  analysisProgress: number;
  analysisStage: string;

  setEdaResults: (results: EDAResults) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setProgress: (progress: number, stage: string) => void;
  reset: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  edaResults: null,
  isAnalyzing: false,
  analysisProgress: 0,
  analysisStage: '',

  setEdaResults: (results) => set({ edaResults: results, isAnalyzing: false }),

  setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),

  setProgress: (progress, stage) =>
    set({
      analysisProgress: progress,
      analysisStage: stage,
    }),

  reset: () =>
    set({
      edaResults: null,
      isAnalyzing: false,
      analysisProgress: 0,
      analysisStage: '',
    }),
}));
