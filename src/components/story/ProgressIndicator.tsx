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
    <div
      className="no-print"
      style={{
        position: 'fixed',
        left: 'var(--space-4)',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-2)',
      }}
    >
      {sections.map((section, index) => {
        const isActive = section.id === activeSection;
        const isPast = index < activeIndex;

        return (
          <button
            key={section.id}
            onClick={() =>
              document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' })
            }
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 4,
            }}
            aria-label={`Go to ${section.title}`}
          >
            <motion.div
              animate={{
                width: isActive ? 20 : 6,
                height: 6,
                backgroundColor: isActive
                  ? 'var(--accent)'
                  : isPast
                  ? 'var(--text-muted)'
                  : 'var(--border-strong)',
                borderRadius: 9999,
              }}
              transition={{ duration: 0.2 }}
            />

            {/* Tooltip on hover */}
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              whileHover={{ opacity: 1, x: 0 }}
              style={{
                position: 'absolute',
                left: 32,
                fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: '3px 8px',
                pointerEvents: 'none',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {section.title}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
