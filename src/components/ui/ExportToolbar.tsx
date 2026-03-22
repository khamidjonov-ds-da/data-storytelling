'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ExportToolbarProps {
  storyTitle: string;
}

type ExportState = 'idle' | 'loading' | 'done' | 'error';

/* ── Icon helpers ─────────────────────────────────────────────── */
const PdfIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
  </svg>
);
const ImageIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const LinkIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
  </svg>
);
const CheckIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* ── Utility: generate shareable URL from current story state ─── */
function buildShareUrl(): string {
  try {
    const state = {
      title: document.title,
      url: window.location.pathname,
      ts: Date.now(),
    };
    const hash = btoa(JSON.stringify(state));
    const url = new URL(window.location.href);
    url.hash = hash;
    return url.toString();
  } catch {
    return window.location.href;
  }
}

/* ── PDF via window.print ────────────────────────────────────── */
async function exportPdf() {
  window.print();
}

/* ── PNG via html2canvas (dynamic import) ───────────────────── */
async function exportPng(storyTitle: string) {
  const { default: html2canvas } = await import('html2canvas');

  const el = document.querySelector('main') as HTMLElement | null;
  if (!el) return;

  const canvas = await html2canvas(el, {
    backgroundColor: getComputedStyle(document.documentElement)
      .getPropertyValue('--bg-base')
      .trim() || '#0a0a0f',
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const link = document.createElement('a');
  link.download = `${storyTitle.replace(/\s+/g, '-').toLowerCase()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/* ── Main toolbar component ────────────────────────────────────── */
export function ExportToolbar({ storyTitle }: ExportToolbarProps) {
  const [pdfState, setPdfState]   = useState<ExportState>('idle');
  const [pngState, setPngState]   = useState<ExportState>('idle');
  const [linkState, setLinkState] = useState<ExportState>('idle');
  const [tooltip, setTooltip]     = useState<string | null>(null);

  const handlePdf = async () => {
    if (pdfState !== 'idle') return;
    setPdfState('loading');
    try {
      await exportPdf();
      setPdfState('done');
      setTimeout(() => setPdfState('idle'), 2000);
    } catch {
      setPdfState('error');
      setTimeout(() => setPdfState('idle'), 2500);
    }
  };

  const handlePng = async () => {
    if (pngState !== 'idle') return;
    setPngState('loading');
    try {
      await exportPng(storyTitle);
      setPngState('done');
      setTimeout(() => setPngState('idle'), 2000);
    } catch {
      setPngState('error');
      setTimeout(() => setPngState('idle'), 2500);
    }
  };

  const handleLink = async () => {
    if (linkState !== 'idle') return;
    setLinkState('loading');
    try {
      const url = buildShareUrl();
      await navigator.clipboard.writeText(url);
      setLinkState('done');
      setTooltip('Link copied!');
      setTimeout(() => { setLinkState('idle'); setTooltip(null); }, 2500);
    } catch {
      setLinkState('error');
      setTimeout(() => setLinkState('idle'), 2500);
    }
  };

  const buttons: Array<{
    label: string;
    icon: React.ReactNode;
    state: ExportState;
    onClick: () => void;
  }> = [
    { label: 'PDF',   icon: <PdfIcon />,   state: pdfState,  onClick: handlePdf },
    { label: 'PNG',   icon: <ImageIcon />, state: pngState,  onClick: handlePng },
    { label: 'Share', icon: <LinkIcon />,  state: linkState, onClick: handleLink },
  ];

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
      {buttons.map(({ label, icon, state, onClick }) => (
        <button
          key={label}
          onClick={onClick}
          disabled={state === 'loading'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            background: state === 'done' ? 'rgba(62, 207, 142, 0.12)' : 'var(--bg-elevated)',
            color: state === 'done' ? 'var(--success)' : state === 'error' ? 'var(--danger)' : 'var(--text-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '4px 10px',
            fontSize: 'var(--text-xs)',
            fontWeight: 500,
            cursor: state === 'loading' ? 'default' : 'pointer',
            opacity: state === 'loading' ? 0.7 : 1,
            transition: 'background var(--transition-fast), color var(--transition-fast)',
            letterSpacing: '0.02em',
          }}
          onMouseEnter={(e) => {
            if (state === 'idle') (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-strong)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
          }}
        >
          {state === 'loading' ? (
            <span
              style={{
                width: 10,
                height: 10,
                border: '1.5px solid var(--border-strong)',
                borderTopColor: 'var(--accent)',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.8s linear infinite',
              }}
            />
          ) : state === 'done' ? (
            <CheckIcon />
          ) : (
            icon
          )}
          {label}
        </button>
      ))}

      {/* Copy-link tooltip */}
      <AnimatePresence>
        {tooltip && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="glass"
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 8px)',
              right: 0,
              padding: '4px 10px',
              fontSize: 'var(--text-xs)',
              color: 'var(--success)',
              whiteSpace: 'nowrap',
              borderRadius: 'var(--radius-sm)',
              pointerEvents: 'none',
            }}
          >
            {tooltip}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
