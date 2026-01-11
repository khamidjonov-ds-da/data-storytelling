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

  const currentSection = useMemo(() => {
    return narrative.sections.find((s) => s.id === activeSection);
  }, [narrative.sections, activeSection]);

  return (
    <div className="sticky top-0 h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {currentSection && (
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02, y: -20 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                {currentSection.chartConfig.title}
              </h3>
              <DynamicChart config={currentSection.chartConfig} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
