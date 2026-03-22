'use client';

import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { motion } from 'framer-motion';
import type { StorySection } from '@/types';
import { useAIStore } from '@/store/ai-store';
import { AINarrativeSection } from '@/components/ai/AINarrativeSection';

interface NarrativeSectionProps {
  section: StorySection;
  onInView: (sectionId: string) => void;
  isActive: boolean;
  index: number;
}

const TYPE_LABELS: Record<string, string> = {
  overview:    'Overview',
  numeric:     'Distribution',
  categorical: 'Breakdown',
  timeseries:  'Trend',
  correlation: 'Correlation',
  insights:    'Key Insights',
};

/* ── Shimmer skeleton row ─────────────────────────────────────── */
function SkeletonRow({ width = '100%' }: { width?: string }) {
  return (
    <div className="skeleton" style={{ height: 13, width, borderRadius: 'var(--radius-sm)' }} />
  );
}

export function NarrativeSection({ section, onInView, isActive, index }: NarrativeSectionProps) {
  const { ref, inView } = useInView({
    threshold: 0.5,
    rootMargin: '-20% 0px -20% 0px',
  });

  const { aiNarrative, isGeneratingNarrative } = useAIStore();

  // Find matching AI narrative for this section
  const aiSection = aiNarrative?.sectionNarratives.find((s) => s.sectionId === section.id);

  useEffect(() => {
    if (inView) onInView(section.id);
  }, [inView, section.id, onInView]);

  // Alternate panel backgrounds for visual rhythm
  const panelBg = index % 2 === 0 ? 'var(--bg-base)' : 'var(--bg-surface)';

  return (
    <motion.section
      ref={ref}
      id={section.id}
      className="story-panel"
      style={{
        background: panelBg,
        padding: 'var(--space-16) var(--space-8) var(--space-16) var(--space-12)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
      initial={{ opacity: 0.3 }}
      animate={{ opacity: isActive ? 1 : 0.3 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        initial={{ y: 28 }}
        animate={{ y: isActive ? 0 : 28 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{ maxWidth: 520 }}
      >
        {/* Section type label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          <span
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 500,
              color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              transition: 'color 0.3s ease',
            }}
          >
            {TYPE_LABELS[section.type] ?? section.type}
          </span>
          <div style={{ height: 1, flex: 1, background: 'var(--border)' }} />
        </div>

        {/* Section title */}
        <h2
          style={{
            fontSize: 'clamp(20px, 2.5vw, 28px)',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            lineHeight: 1.3,
            color: 'var(--text-primary)',
            marginBottom: 'var(--space-6)',
          }}
        >
          {section.title}
        </h2>

        {/* Paragraphs — three states */}
        {isGeneratingNarrative ? (
          /* Loading: shimmer skeleton */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <SkeletonRow width="95%" />
              <SkeletonRow width="88%" />
              <SkeletonRow width="72%" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <SkeletonRow width="90%" />
              <SkeletonRow width="80%" />
            </div>
          </div>
        ) : aiSection ? (
          /* AI text available */
          <AINarrativeSection paragraphs={aiSection.paragraphs} isActive={isActive} />
        ) : (
          /* Static fallback */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {section.paragraphs.map((paragraph, idx) => (
              <motion.p
                key={idx}
                style={{
                  fontSize: 'var(--text-base)',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.8,
                  margin: 0,
                }}
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: isActive ? 0 : 16, opacity: isActive ? 1 : 0 }}
                transition={{ duration: 0.4, delay: 0.08 + idx * 0.08 }}
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        )}
      </motion.div>
    </motion.section>
  );
}
