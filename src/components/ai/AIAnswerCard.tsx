'use client';

import { motion } from 'framer-motion';
import type { AIQueryAnswerResponse } from '@/types/ai';

interface AIAnswerCardProps {
  response: AIQueryAnswerResponse;
  query: string;
}

export function AIAnswerCard({ response, query }: AIAnswerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.3 }}
      className="glass"
      style={{
        borderLeft: '4px solid var(--accent)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-4) var(--space-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span className="badge badge-accent">AI Answer</span>
          <span
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--text-muted)',
              maxWidth: 280,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            "{query}"
          </span>
        </div>
      </div>

      {/* Answer text */}
      <p
        style={{
          fontSize: 'var(--text-base)',
          fontWeight: 300,
          color: 'var(--text-secondary)',
          lineHeight: 1.85,
          margin: 0,
        }}
      >
        {response.answer}
      </p>

      {/* Related columns */}
      {response.relatedColumns && response.relatedColumns.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          {response.relatedColumns.map((col) => (
            <span key={col} className="badge badge-info">
              {col}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
