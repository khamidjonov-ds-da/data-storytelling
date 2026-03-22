'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useAIStore } from '@/store/ai-store';

/* ── Shimmer skeleton row ────────────────────────────────────── */
function SkeletonRow({ width = '100%' }: { width?: string }) {
  return (
    <div
      className="skeleton"
      style={{ height: 14, width, borderRadius: 'var(--radius-sm)' }}
    />
  );
}

/* ── Badge component (reuses globals.css .badge classes) ─────── */
function FindingBadge({ type }: { type: string }) {
  const label =
    type === 'success' ? 'All Good' :
    type === 'warning' ? 'Attention' :
    type === 'danger'  ? 'Critical' :
    'Notable';

  return (
    <span className={`badge badge-${type}`} style={{ flexShrink: 0 }}>
      {label}
    </span>
  );
}

/* ── Main card ───────────────────────────────────────────────── */
export function AIInsightsCard() {
  const { aiInsights, isGeneratingInsights } = useAIStore();

  // Don't render if neither loading nor data
  if (!isGeneratingInsights && !aiInsights) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{
          maxWidth: 'var(--container-lg)',
          margin: '0 auto',
          padding: 'var(--space-6) var(--space-6) 0',
        }}
      >
        <div
          className="glass-featured"
          style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)' }}
        >
          {isGeneratingInsights ? (
            /* Loading state */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <SkeletonRow width="55%" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                    <SkeletonRow width="60px" />
                    <SkeletonRow width={`${65 + i * 8}%`} />
                  </div>
                ))}
              </div>
            </div>
          ) : aiInsights ? (
            /* Loaded state */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              {/* Headline */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <svg
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flexShrink: 0 }}
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <h3
                  style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {aiInsights.headline}
                </h3>
              </div>

              {/* Findings list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {aiInsights.findings.map((finding, i) => (
                  <motion.div
                    key={finding.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.07, duration: 0.35 }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 'var(--space-3)',
                      padding: 'var(--space-3) var(--space-4)',
                      background: 'var(--bg-elevated)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <FindingBadge type={finding.badge} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <span
                        style={{
                          fontSize: 'var(--text-sm)',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {finding.stat}
                      </span>
                      <span
                        style={{
                          fontSize: 'var(--text-sm)',
                          fontWeight: 300,
                          color: 'var(--text-secondary)',
                          lineHeight: 1.65,
                        }}
                      >
                        {finding.sentence}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Footer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  paddingTop: 'var(--space-2)',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  ✦ Key findings generated by Claude
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
