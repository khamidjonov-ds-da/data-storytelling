'use client';

import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { motion } from 'framer-motion';
import type { StorySection } from '@/types';

interface NarrativeSectionProps {
  section: StorySection;
  onInView: (sectionId: string) => void;
  isActive: boolean;
}

export function NarrativeSection({ section, onInView, isActive }: NarrativeSectionProps) {
  const { ref, inView } = useInView({
    threshold: 0.5,
    rootMargin: '-20% 0px -20% 0px',
  });

  useEffect(() => {
    if (inView) {
      onInView(section.id);
    }
  }, [inView, section.id, onInView]);

  return (
    <motion.section
      ref={ref}
      id={section.id}
      className="min-h-screen flex flex-col justify-center px-8 md:px-12 lg:px-16 py-24"
      initial={{ opacity: 0.4 }}
      animate={{ opacity: isActive ? 1 : 0.4 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        initial={{ y: 30 }}
        animate={{ y: isActive ? 0 : 30 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            {section.type}
          </span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6">{section.title}</h2>

        <div className="space-y-4">
          {section.paragraphs.map((paragraph, idx) => (
            <motion.p
              key={idx}
              className="text-base md:text-lg text-gray-600 leading-relaxed"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: isActive ? 0 : 20, opacity: isActive ? 1 : 0 }}
              transition={{ duration: 0.4, delay: 0.1 + idx * 0.1 }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>
      </motion.div>
    </motion.section>
  );
}
