'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseFile } from '@/lib/parsers';
import { normalizeData } from '@/lib/data/normalizer';
import { analyzeAllColumns } from '@/lib/data/type-inference';
import { runEDA } from '@/lib/eda/eda-engine';
import { buildNarrative } from '@/lib/eda/narrative-builder';
import { useDataStore } from '@/store/data-store';
import { useAnalysisStore } from '@/store/analysis-store';
import { useStoryStore } from '@/store/story-store';

interface FileDropzoneProps {
  onComplete: () => void;
}

export function FileDropzone({ onComplete }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { setRawData, setNormalizedData, setColumnSchemas } = useDataStore();
  const { setEdaResults, setAnalyzing } = useAnalysisStore();
  const { setNarrative } = useStoryStore();

  const processFile = useCallback(
    async (file: File) => {
      setIsProcessing(true);
      setError(null);
      setProgress(0);

      try {
        setStage('Parsing file...');
        setProgress(10);
        const { data, columns } = await parseFile(file);

        if (data.length === 0) {
          throw new Error('File contains no data');
        }

        setRawData(data, file.name, file.size);
        setProgress(25);

        setStage('Normalizing data...');
        const normalized = normalizeData(data, columns);
        setNormalizedData(normalized);
        setProgress(40);

        setStage('Analyzing column types...');
        const schemas = analyzeAllColumns(normalized.rows, normalized.columns);
        setColumnSchemas(schemas);
        setProgress(55);

        setStage('Running exploratory analysis...');
        setAnalyzing(true);
        const edaResults = runEDA(normalized.rows, schemas);
        setEdaResults(edaResults);
        setProgress(80);

        setStage('Building narrative...');
        const narrative = buildNarrative(edaResults);
        setNarrative(narrative);
        setProgress(100);

        setStage('Complete!');
        await new Promise((r) => setTimeout(r, 500));
        onComplete();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to process file');
      } finally {
        setIsProcessing(false);
      }
    },
    [setRawData, setNormalizedData, setColumnSchemas, setEdaResults, setAnalyzing, setNarrative, onComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!['csv', 'xlsx', 'xls', 'json'].includes(ext || '')) {
          setError('Please upload a CSV, Excel, or JSON file');
          return;
        }
        processFile(file);
      }
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        processFile(file);
      }
    },
    [processFile]
  );

  return (
    <div className="w-full max-w-xl mx-auto">
      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        animate={{
          scale: isDragging ? 1.02 : 1,
          borderColor: isDragging ? '#3b82f6' : '#e5e7eb',
        }}
        className="relative border-2 border-dashed rounded-2xl p-12 text-center transition-colors bg-gray-50/50"
      >
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-full border-4 border-gray-200 border-t-gray-900 animate-spin" />
              <p className="text-gray-600 font-medium">{stage}</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <motion.div
                  className="bg-gray-900 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-700">
                  Drop your file here, or{' '}
                  <label className="text-blue-600 hover:text-blue-700 cursor-pointer underline">
                    browse
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls,.json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </p>
                <p className="text-sm text-gray-500 mt-2">Supports CSV, Excel, and JSON files</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
