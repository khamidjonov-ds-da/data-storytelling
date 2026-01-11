'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ChartContainerProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function ChartContainer({ title, children, className = '' }: ChartContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`bg-white rounded-xl p-6 ${className}`}
    >
      {title && (
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      )}
      <div className="w-full h-full min-h-[300px]">{children}</div>
    </motion.div>
  );
}
