'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DynamicChart } from '@/components/charts/DynamicChart';
import { useStoryStore } from '@/store/story-store';

interface VisualizationPanelProps {
  activeSection: string;
}

export function VisualizationPanel({ activeSection }: VisualizationPanelProps) {
  const { narrative } = useStoryStore();

  const currentSection = useMemo(
    () => narrative.sections.find((s) => s.id === activeSection),
    [narrative.sections, activeSection]
  );

  // Featured sections get the accent glow card treatment
  const isFeatured =
    currentSection?.type === 'insights' || currentSection?.type === 'overview';

  return (
    <div
      style={{
        position: 'sticky',
        top: 56, // below navbar
        height: 'calc(100vh - 56px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-8)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 560 }}>
        <AnimatePresence mode="wait">
          {currentSection && (
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02, y: -20 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className={isFeatured ? 'glass-featured' : 'card'}
              style={{
                padding: 'var(--space-6)',
                ...(isFeatured ? { borderRadius: 'var(--radius-lg)' } : {}),
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  marginBottom: 'var(--space-4)',
                  letterSpacing: '-0.01em',
                }}
              >
                {currentSection.chartConfig.title}
              </h3>

              <DynamicChart config={currentSection.chartConfig} />

              {/* Caption from first paragraph — shows under chart */}
              {currentSection.paragraphs[0] && (
                <p
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--text-muted)',
                    marginTop: 'var(--space-4)',
                    lineHeight: 1.6,
                    borderTop: '1px solid var(--border)',
                    paddingTop: 'var(--space-3)',
                  }}
                >
                  {currentSection.paragraphs[0].length > 120
                    ? currentSection.paragraphs[0].slice(0, 120) + '…'
                    : currentSection.paragraphs[0]}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
