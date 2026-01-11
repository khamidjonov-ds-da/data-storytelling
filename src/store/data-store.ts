'use client';

import { create } from 'zustand';
import type { NormalizedDataset, ColumnSchema } from '@/types';

interface DataState {
  rawData: Record<string, unknown>[] | null;
  fileName: string | null;
  fileSize: number | null;
  normalizedData: NormalizedDataset | null;
  columnSchemas: ColumnSchema[];
  originalRowCount: number;
  isSampled: boolean;

  setRawData: (data: Record<string, unknown>[], fileName: string, fileSize: number) => void;
  setNormalizedData: (data: NormalizedDataset) => void;
  setColumnSchemas: (schemas: ColumnSchema[]) => void;
  reset: () => void;
}

export const useDataStore = create<DataState>((set) => ({
  rawData: null,
  fileName: null,
  fileSize: null,
  normalizedData: null,
  columnSchemas: [],
  originalRowCount: 0,
  isSampled: false,

  setRawData: (data, fileName, fileSize) =>
    set({
      rawData: data,
      fileName,
      fileSize,
      originalRowCount: data.length,
      isSampled: data.length > 50000,
    }),

  setNormalizedData: (data) => set({ normalizedData: data, isSampled: data.isSampled }),

  setColumnSchemas: (schemas) => set({ columnSchemas: schemas }),

  reset: () =>
    set({
      rawData: null,
      fileName: null,
      fileSize: null,
      normalizedData: null,
      columnSchemas: [],
      originalRowCount: 0,
      isSampled: false,
    }),
}));
