'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIStore } from '@/store/ai-store';
import { useAINarrative } from '@/hooks/useAINarrative';

export function RegenerateButton() {
  const [expanded, setExpanded] = useState(false);
  const [instruction, setInstruction] = useState('');
  const { isGeneratingNarrative, narrativeError, narrativeFallback } = useAIStore();
  const { generate } = useAINarrative();

  // Hide entirely if API key is absent (fallback mode)
  if (narrativeFallback) return null;

  const handleSubmit = async () => {
    await generate(instruction.trim() || undefined);
    setExpanded(false);
    setInstruction('');
  };

  return (
    <div style={{ position: 'relative' }}>
      <AnimatePresence mode="wait">
        {!expanded ? (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
          >
            <button
              className="btn-ghost"
              onClick={() => setExpanded(true)}
              disabled={isGeneratingNarrative}
              style={{
                padding: '4px 12px',
                fontSize: 'var(--text-xs)',
                gap: 6,
                opacity: isGeneratingNarrative ? 0.6 : 1,
              }}
            >
              {isGeneratingNarrative ? (
                <>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      border: '1.5px solid var(--border-strong)',
                      borderTopColor: 'var(--accent)',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                  Generating…
                </>
              ) : (
                <>
                  <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.5" />
                  </svg>
                  Regenerate story
                </>
              )}
            </button>

            {/* Inline error badge */}
            {narrativeError && (
              <span className="badge badge-warning" style={{ fontSize: 10 }}>
                AI unavailable · Using static analysis
              </span>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}
          >
            <input
              className="input"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="e.g. make it executive-friendly…"
              style={{
                padding: '4px 10px',
                fontSize: 'var(--text-xs)',
                width: 220,
                height: 28,
              }}
              autoFocus
            />
            <button
              className="btn-primary"
              onClick={handleSubmit}
              style={{ padding: '4px 12px', fontSize: 'var(--text-xs)' }}
            >
              Go
            </button>
            <button
              className="btn-ghost"
              onClick={() => { setExpanded(false); setInstruction(''); }}
              style={{ padding: '4px 10px', fontSize: 'var(--text-xs)' }}
            >
              Cancel
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
