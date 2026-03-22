'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { NarrativePanel } from './NarrativePanel';
import { VisualizationPanel } from './VisualizationPanel';
import { ProgressIndicator } from './ProgressIndicator';
import { AIInsightsCard } from '@/components/ai/AIInsightsCard';
import { QueryBar } from '@/components/ai/QueryBar';
import { useStoryStore } from '@/store/story-store';
import { useDataStore } from '@/store/data-store';

export function ScrollytellingContainer() {
  const { narrative, activeSection, setActiveSection } = useStoryStore();
  const { isSampled, originalRowCount, normalizedData } = useDataStore();

  const handleSectionChange = useCallback(
    (sectionId: string) => setActiveSection(sectionId),
    [setActiveSection]
  );

  if (narrative.sections.length === 0) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-base)',
        }}
      >
        <p style={{ color: 'var(--text-muted)' }}>No narrative available</p>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', background: 'var(--bg-base)' }}>
      {/* Sampling notice */}
      {isSampled && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="no-print"
          style={{
            position: 'fixed',
            top: 56,
            left: 0,
            right: 0,
            zIndex: 45,
            background: 'rgba(245, 166, 35, 0.10)',
            borderBottom: '1px solid rgba(245, 166, 35, 0.25)',
            padding: 'var(--space-2) var(--space-6)',
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--warning)', fontWeight: 500 }}>
            Large dataset — showing analysis on {normalizedData?.rows.length.toLocaleString()} rows
            (of {originalRowCount.toLocaleString()} total)
          </p>
        </motion.div>
      )}

      {/* Key Findings card — appears when AI insights are ready */}
      <AIInsightsCard />

      {/* Persistent NL query bar */}
      <QueryBar />

      {/* Split layout: narrative left, viz sticky right */}
      {/* On mobile (< 768px) this stacks vertically — see globals.css @media */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
        }}
        className="story-grid"
      >
        <div>
          <NarrativePanel
            sections={narrative.sections}
            onSectionChange={handleSectionChange}
            activeSection={activeSection}
          />
        </div>

        <div className="story-viz-col">
          <VisualizationPanel activeSection={activeSection} />
        </div>
      </div>

      {/* Progress indicator — desktop only */}
      <div className="hidden lg:block">
        <ProgressIndicator sections={narrative.sections} activeSection={activeSection} />
      </div>
    </div>
  );
}
