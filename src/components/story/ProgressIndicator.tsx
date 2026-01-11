'use client';

import { motion } from 'framer-motion';
import type { StorySection } from '@/types';

interface ProgressIndicatorProps {
  sections: StorySection[];
  activeSection: string;
}

export function ProgressIndicator({ sections, activeSection }: ProgressIndicatorProps) {
  const activeIndex = sections.findIndex((s) => s.id === activeSection);

  return (
    <div className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-2">
      {sections.map((section, index) => {
        const isActive = section.id === activeSection;
        const isPast = index < activeIndex;

        return (
          <button
            key={section.id}
            onClick={() => {
              document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="group relative flex items-center"
            aria-label={`Go to ${section.title}`}
          >
            <motion.div
              animate={{
                scale: isActive ? 1.3 : 1,
                backgroundColor: isActive ? '#1f2937' : isPast ? '#6b7280' : '#d1d5db',
              }}
              className="w-2.5 h-2.5 rounded-full"
              transition={{ duration: 0.2 }}
            />
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              whileHover={{ opacity: 1, x: 0 }}
              className="absolute left-6 text-xs text-gray-600 whitespace-nowrap bg-white px-2 py-1 rounded shadow-sm border border-gray-100"
            >
              {section.title}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
