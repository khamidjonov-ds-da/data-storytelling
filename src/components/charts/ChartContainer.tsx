'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ChartContainerProps {
  title?: string;
  children: ReactNode;
  className?: string;
  featured?: boolean;
}

export function ChartContainer({ title, children, className = '', featured = false }: ChartContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={featured ? 'glass-featured' : 'card'}
      style={{ padding: 'var(--space-6)' }}
    >
      {title && (
        <h3
          style={{
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
            color: 'var(--text-secondary)',
            marginBottom: 'var(--space-4)',
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h3>
      )}
      <div className={className} style={{ width: '100%', minHeight: 280 }}>
        {children}
      </div>
    </motion.div>
  );
}
