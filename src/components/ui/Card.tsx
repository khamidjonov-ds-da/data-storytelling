'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  className?: string;
  children: ReactNode;
  hover?: boolean;
}

export function Card({ className = '', hover = false, children }: CardProps) {
  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -2, boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }}
        transition={{ duration: 0.2 }}
        className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}>
      {children}
    </div>
  );
}
