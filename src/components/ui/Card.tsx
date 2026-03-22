'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
  hover?: boolean;
  glass?: boolean;
  featured?: boolean;
}

export function Card({
  className = '',
  style,
  hover = false,
  glass = false,
  featured = false,
  children,
}: CardProps) {
  const cssClass = featured ? 'glass-featured' : glass ? 'glass' : 'card';

  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -2, boxShadow: 'var(--shadow-md)' }}
        transition={{ duration: 0.2 }}
        className={`${cssClass} ${className}`}
        style={style}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${cssClass} ${className}`} style={style}>
      {children}
    </div>
  );
}
