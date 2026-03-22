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
import { useAIStore } from '@/store/ai-store';
import { useAIInsights } from '@/hooks/useAIInsights';
import { useAINarrative } from '@/hooks/useAINarrative';

interface FileDropzoneProps {
  onComplete: () => void;
}

const ACCEPTED = '.csv,.xlsx,.xls,.json';

export function FileDropzone({ onComplete }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { setRawData, setNormalizedData, setColumnSchemas } = useDataStore();
  const { setEdaResults, setAnalyzing } = useAnalysisStore();
  const { setNarrative } = useStoryStore();
  const { reset: resetAI } = useAIStore();
  const { generate: generateInsights } = useAIInsights();
  const { generate: generateNarrative } = useAINarrative();

  const processFile = useCallback(
    async (file: File) => {
      setIsProcessing(true);
      setError(null);
      setProgress(0);
      resetAI(); // Clear any prior AI state before new upload

      try {
        setStage('Parsing file…');
        setProgress(10);
        const { data, columns } = await parseFile(file);

        if (data.length === 0) throw new Error('File contains no data');

        setRawData(data, file.name, file.size);
        setProgress(25);

        setStage('Normalizing data…');
        const normalized = normalizeData(data, columns);
        setNormalizedData(normalized);
        setProgress(40);

        setStage('Analysing column types…');
        const schemas = analyzeAllColumns(normalized.rows, normalized.columns);
        setColumnSchemas(schemas);
        setProgress(55);

        setStage('Running exploratory analysis…');
        setAnalyzing(true);
        const edaResults = runEDA(normalized.rows, schemas);
        setEdaResults(edaResults);
        setProgress(80);

        setStage('Building narrative…');
        const narrative = buildNarrative(edaResults);
        setNarrative(narrative);
        setProgress(100);

        setStage('Complete!');
        // Fire AI generation in the background — do not await, navigation happens immediately
        generateInsights(file.name);
        generateNarrative();
        await new Promise((r) => setTimeout(r, 400));
        onComplete();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to process file');
      } finally {
        setIsProcessing(false);
      }
    },
    [setRawData, setNormalizedData, setColumnSchemas, setEdaResults, setAnalyzing, setNarrative, resetAI, generateInsights, generateNarrative, onComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (!file) return;
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['csv', 'xlsx', 'xls', 'json'].includes(ext || '')) {
        setError('Please upload a CSV, Excel, or JSON file');
        return;
      }
      processFile(file);
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <div style={{ width: '100%' }}>
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        animate={{ scale: isDragging ? 1.02 : 1 }}
        style={{
          position: 'relative',
          border: `2px dashed ${isDragging ? 'var(--accent)' : 'var(--border-strong)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-12)',
          textAlign: 'center',
          background: isDragging ? 'var(--accent-glow)' : 'var(--bg-elevated)',
          transition: 'border-color var(--transition-fast), background var(--transition-fast)',
          cursor: 'pointer',
        }}
      >
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}
            >
              {/* Spinner */}
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  border: '3px solid var(--border)',
                  borderTopColor: 'var(--accent)',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

              <p style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: 'var(--text-sm)' }}>
                {stage}
              </p>

              {/* Progress bar */}
              <div
                style={{
                  width: '100%',
                  maxWidth: 280,
                  height: 4,
                  background: 'var(--border)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden',
                }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                  style={{
                    height: '100%',
                    background: 'var(--accent)',
                    borderRadius: 'var(--radius-full)',
                  }}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  background: 'var(--accent-glow)',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent)',
                }}
              >
                <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>

              <div>
                <p style={{ fontSize: 'var(--text-base)', fontWeight: 500, color: 'var(--text-primary)' }}>
                  Drop your file here, or{' '}
                  <label style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}>
                    browse
                    <input type="file" accept={ACCEPTED} onChange={handleFileChange} style={{ display: 'none' }} />
                  </label>
                </p>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>
                  CSV, Excel (.xlsx / .xls), or JSON
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error state */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            style={{
              marginTop: 'var(--space-3)',
              padding: 'var(--space-3) var(--space-4)',
              background: 'rgba(240, 96, 96, 0.1)',
              border: '1px solid rgba(240, 96, 96, 0.25)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--danger)',
              fontSize: 'var(--text-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
            }}
          >
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
