'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { NarrativePanel } from './NarrativePanel';
import { VisualizationPanel } from './VisualizationPanel';
import { ProgressIndicator } from './ProgressIndicator';
import { useStoryStore } from '@/store/story-store';
import { useDataStore } from '@/store/data-store';

export function ScrollytellingContainer() {
  const { narrative, activeSection, setActiveSection } = useStoryStore();
  const { isSampled, originalRowCount, normalizedData } = useDataStore();

  const handleSectionChange = useCallback(
    (sectionId: string) => {
      setActiveSection(sectionId);
    },
    [setActiveSection]
  );

  if (narrative.sections.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">No narrative available</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gray-50">
      {isSampled && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-0 left-0 right-0 z-50 bg-amber-50 border-b border-amber-200 px-4 py-2 text-center"
        >
          <p className="text-amber-800 text-sm">
            Large dataset detected ({originalRowCount.toLocaleString()} rows). Showing analysis on a
            sample of {normalizedData?.rows.length.toLocaleString()} rows.
          </p>
        </motion.div>
      )}

      <div className={`flex ${isSampled ? 'pt-10' : ''}`}>
        <div className="w-1/2 relative">
          <NarrativePanel
            sections={narrative.sections}
            onSectionChange={handleSectionChange}
            activeSection={activeSection}
          />
        </div>

        <div className="w-1/2 relative">
          <VisualizationPanel activeSection={activeSection} />
        </div>
      </div>

      <ProgressIndicator sections={narrative.sections} activeSection={activeSection} />
    </div>
  );
}
