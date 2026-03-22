'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STORAGE_KEY = 'data-story-onboarded';

interface OnboardingModalProps {
  onSelectSample: () => void;
  onSelectUpload: () => void;
}

const STEPS = [
  {
    icon: (
      <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'Welcome to Data Story',
    body: 'Data Story turns your spreadsheets and CSV files into interactive, scroll-driven narratives. Upload your data and get charts, statistics, and plain-English insights — instantly, with no code.',
  },
  {
    icon: (
      <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
    ),
    title: 'How do you want to start?',
    body: 'You can explore our built-in e-commerce sample dataset right now, or upload your own CSV, Excel, or JSON file.',
  },
  {
    icon: (
      <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" />
      </svg>
    ),
    title: 'Quick tips',
    body: 'Scroll down through the story panels to explore your data. Use the query bar to ask questions in plain English. Click any chart to see more detail. Export as PDF or image any time.',
  },
];

export function OnboardingModal({ onSelectSample, onSelectUpload }: OnboardingModalProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        // Small delay so the page can paint first
        const t = setTimeout(() => setOpen(true), 600);
        return () => clearTimeout(t);
      }
    } catch { /* localStorage unavailable */ }
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* noop */ }
    setOpen(false);
    setStep(0);
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else dismiss();
  };

  const handleSample = () => {
    dismiss();
    onSelectSample();
  };

  const handleUpload = () => {
    dismiss();
    onSelectUpload();
  };

  return (
    <>
      {/* Persistent help button */}
      <button
        className="btn-icon no-print"
        onClick={() => { setStep(0); setOpen(true); }}
        aria-label="Open help / onboarding"
        title="Help"
        style={{
          position: 'fixed',
          bottom: 'var(--space-6)',
          right: 'var(--space-6)',
          zIndex: 60,
          width: 40,
          height: 40,
          background: 'var(--bg-elevated)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={dismiss}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 70,
                background: 'rgba(0, 0, 0, 0.6)',
                backdropFilter: 'blur(4px)',
              }}
            />

            {/* Modal */}
            <motion.div
              key="modal"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', damping: 24, stiffness: 280 }}
              className="glass-featured"
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 71,
                width: '90%',
                maxWidth: 480,
                padding: 'var(--space-8)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-6)',
              }}
            >
              {/* Step content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
                >
                  {/* Icon */}
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      background: 'var(--accent-glow)',
                      borderRadius: 'var(--radius-lg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent)',
                    }}
                  >
                    {STEPS[step].icon}
                  </div>

                  <h2
                    style={{
                      fontSize: 'var(--text-lg)',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {STEPS[step].title}
                  </h2>

                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                    {STEPS[step].body}
                  </p>

                  {/* Step 2 — choose path */}
                  {step === 1 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
                      <button
                        className="btn-primary"
                        onClick={handleSample}
                        style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
                      >
                        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
                        </svg>
                        Explore the sample dataset
                      </button>
                      <button
                        className="btn-ghost"
                        onClick={handleUpload}
                        style={{ justifyContent: 'flex-start', padding: '12px 16px' }}
                      >
                        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Upload my own file
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Footer */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
                {/* Step dots */}
                <div style={{ display: 'flex', gap: 6 }}>
                  {STEPS.map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: i === step ? 20 : 6,
                        height: 6,
                        borderRadius: 'var(--radius-full)',
                        background: i === step ? 'var(--accent)' : 'var(--border-strong)',
                        transition: 'width 0.25s ease, background 0.25s ease',
                      }}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <button
                    className="btn-ghost"
                    onClick={dismiss}
                    style={{ padding: '8px 16px', fontSize: 'var(--text-sm)' }}
                  >
                    Skip
                  </button>
                  {step !== 1 && (
                    <button
                      className="btn-primary"
                      onClick={next}
                      style={{ padding: '8px 16px', fontSize: 'var(--text-sm)' }}
                    >
                      {step === STEPS.length - 1 ? "Let's go" : 'Next'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
