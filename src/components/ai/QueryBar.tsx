'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIStore } from '@/store/ai-store';
import { useAIQuery } from '@/hooks/useAIQuery';
import { AIAnswerCard } from './AIAnswerCard';
import type { AIQueryAnswerResponse } from '@/types/ai';

/* ── Send icon ───────────────────────────────────────────────── */
const SendIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

/* ── Query history panel ─────────────────────────────────────── */
function QueryHistoryPanel({
  onRerun,
  onClose,
}: {
  onRerun: (q: string) => void;
  onClose: () => void;
}) {
  const { queryHistory } = useAIStore();
  if (queryHistory.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
      className="glass"
      style={{
        position: 'absolute',
        top: 'calc(100% + 4px)',
        left: 0,
        right: 0,
        zIndex: 50,
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-2)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <div style={{ padding: 'var(--space-2) var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Recent queries
        </span>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', lineHeight: 1 }}
        >
          ×
        </button>
      </div>

      {queryHistory.map((entry) => (
        <div
          key={entry.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 'var(--space-2) var(--space-3)',
            borderRadius: 'var(--radius-sm)',
            gap: 'var(--space-3)',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'var(--glass-hover)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'transparent')}
        >
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
            {entry.query}
          </span>
          <button
            onClick={() => { onRerun(entry.query); onClose(); }}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--accent)',
              fontSize: 'var(--text-xs)',
              fontWeight: 500,
              flexShrink: 0,
            }}
          >
            Re-run
          </button>
        </div>
      ))}
    </motion.div>
  );
}

/* ── Main QueryBar component ──────────────────────────────────── */
export function QueryBar() {
  const [input, setInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { isQuerying, queryError, lastQueryResponse, queryHistory } = useAIStore();
  const { query } = useAIQuery();

  const handleSubmit = async () => {
    const q = input.trim();
    if (!q || isQuerying) return;
    setInput('');
    setShowHistory(false);
    await query(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') { setShowHistory(false); inputRef.current?.blur(); }
  };

  // Close history panel when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Auto-dismiss query error after 4 seconds
  useEffect(() => {
    if (!queryError) return;
    const t = setTimeout(() => useAIStore.getState().setQueryError(null), 4000);
    return () => clearTimeout(t);
  }, [queryError]);

  return (
    <div
      style={{
        padding: 'var(--space-3) var(--space-6)',
        background: 'var(--bg-base)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
    >
      {/* Input row */}
      <div ref={containerRef} style={{ position: 'relative', maxWidth: 'var(--container-md)', margin: '0 auto', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 8px 6px 12px',
            transition: 'border-color var(--transition-base), box-shadow var(--transition-base)',
          }}
          onFocus={() => {}}
        >
          {/* Spark icon */}
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>

          <input
            ref={inputRef}
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => queryHistory.length > 0 && setShowHistory(true)}
            placeholder="Ask anything about your data…"
            disabled={isQuerying}
            style={{
              border: 'none',
              background: 'transparent',
              padding: 0,
              flex: 1,
              fontSize: 'var(--text-sm)',
              boxShadow: 'none',
              outline: 'none',
            }}
          />

          {/* History toggle */}
          {queryHistory.length > 0 && (
            <button
              className="btn-icon"
              onClick={() => setShowHistory((v) => !v)}
              style={{ width: 28, height: 28, border: 'none', flexShrink: 0 }}
              title="Query history"
            >
              <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <polyline points="12 8 12 12 14 14" /><path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
              </svg>
            </button>
          )}

          {/* Send button */}
          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={isQuerying || !input.trim()}
            style={{
              padding: '5px 12px',
              fontSize: 'var(--text-xs)',
              height: 28,
              gap: 5,
              opacity: isQuerying || !input.trim() ? 0.5 : 1,
            }}
          >
            {isQuerying ? (
              <span
                style={{
                  width: 10,
                  height: 10,
                  border: '1.5px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff',
                  borderRadius: '50%',
                  display: 'inline-block',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
            ) : (
              <SendIcon />
            )}
            Ask
          </button>
        </div>

        {/* History dropdown */}
        <AnimatePresence>
          {showHistory && <QueryHistoryPanel onRerun={(q) => { setInput(q); handleSubmit(); }} onClose={() => setShowHistory(false)} />}
        </AnimatePresence>
      </div>

      {/* Query error toast */}
      <AnimatePresence>
        {queryError && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              maxWidth: 'var(--container-md)',
              margin: '0 auto',
              width: '100%',
            }}
          >
            <span className="badge badge-warning" style={{ fontSize: 11 }}>
              {queryError}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Answer card — rendered below the bar */}
      <AnimatePresence>
        {lastQueryResponse?.type === 'answer' && (
          <div style={{ maxWidth: 'var(--container-md)', margin: '0 auto', width: '100%' }}>
            <AIAnswerCard
              response={lastQueryResponse as AIQueryAnswerResponse}
              query={useAIStore.getState().queryHistory[0]?.query ?? ''}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
