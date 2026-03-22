'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import type { TargetAndTransition, Transition } from 'framer-motion';
import { FileDropzone } from '@/components/upload/FileDropzone';
import { SampleDataButton } from '@/components/upload/SampleDataButton';
import { Navbar } from '@/components/ui/Navbar';
import { OnboardingModal } from '@/components/ui/OnboardingModal';

/* ── Fade-up entrance helper ─────────────────────────────────── */
const fadeUp = (delay = 0): { initial: TargetAndTransition; animate: TargetAndTransition; transition: Transition } => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: 'easeOut' as const },
});

/* ── Feature card data ───────────────────────────────────────── */
const FEATURES = [
  {
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0119 9.414V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'Instant EDA',
    description: 'Automatic exploratory analysis — stats, distributions, correlations, and outlier detection with zero setup.',
  },
  {
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 6h16M4 10h16M4 14h16M4 18h7" />
      </svg>
    ),
    title: 'Scrollytelling',
    description: 'A narrative layout that reveals insights section-by-section as you scroll — like a story, not a dashboard.',
  },
  {
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    title: 'Ask in Plain English',
    description: 'Type any question about your data. The app interprets intent and renders the right chart instantly.',
  },
  {
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
      </svg>
    ),
    title: 'Privacy First',
    description: 'Everything runs in your browser. Your data never leaves your device — no server, no storage, no sign-up.',
  },
];

/* ── Static mini-demo preview ─────────────────────────────────── */
function MiniDemo() {
  const previewSections = [
    { label: 'OVERVIEW', title: '1,000 Orders · 12 Columns', stat: '1,000', sub: 'total transactions' },
    { label: 'REVENUE', title: 'Avg order value $74.20', stat: '$74.20', sub: 'average order' },
    { label: 'TOP CATEGORY', title: 'Electronics leads with 31%', stat: '31%', sub: 'Electronics share' },
  ];

  const barData = [
    { label: 'Electronics', pct: 100, val: 31 },
    { label: 'Clothing', pct: 77, val: 24 },
    { label: 'Home & Garden', pct: 61, val: 19 },
    { label: 'Sports', pct: 45, val: 14 },
    { label: 'Books', pct: 29, val: 9 },
    { label: 'Beauty', pct: 13, val: 4 },
  ];

  return (
    <div
      style={{
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        background: 'var(--bg-surface)',
        boxShadow: 'var(--shadow-md), var(--shadow-glow)',
      }}
    >
      {/* Fake browser chrome */}
      <div
        style={{
          background: 'var(--bg-elevated)',
          borderBottom: '1px solid var(--border)',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--danger)', opacity: 0.7 }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--warning)', opacity: 0.7 }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--success)', opacity: 0.7 }} />
        <div
          style={{
            flex: 1,
            marginLeft: 8,
            background: 'var(--bg-base)',
            borderRadius: 'var(--radius-sm)',
            padding: '3px 10px',
            fontSize: 11,
            color: 'var(--text-muted)',
            fontFamily: 'monospace',
          }}
        >
          datastory.app/story
        </div>
      </div>

      {/* Split preview */}
      <div style={{ display: 'flex', minHeight: 320 }}>
        {/* Left: narrative */}
        <div
          style={{
            flex: 1,
            padding: 'var(--space-8)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 'var(--space-6)',
          }}
        >
          {previewSections.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: i === 0 ? 1 : 0.35, x: 0 }}
              transition={{ delay: 0.3 + i * 0.15, duration: 0.5 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
            >
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 500, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {s.label}
              </span>
              <span style={{ fontSize: 'var(--text-base)', fontWeight: 500, color: i === 0 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                {s.title}
              </span>
            </motion.div>
          ))}

          {/* Progress dots */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 'var(--space-2)' }}>
            {previewSections.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === 0 ? 10 : 6,
                  height: i === 0 ? 10 : 6,
                  borderRadius: '50%',
                  background: i === 0 ? 'var(--accent)' : 'var(--border-strong)',
                  transition: 'all 0.2s',
                }}
              />
            ))}
          </div>
        </div>

        {/* Right: chart preview */}
        <div
          style={{
            flex: 1.2,
            padding: 'var(--space-6)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div
            className="glass-featured"
            style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-md)' }}
          >
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
              Sales by Category
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {barData.map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', width: 88, flexShrink: 0 }}>{b.label}</span>
                  <div style={{ flex: 1, height: 8, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${b.pct}%` }}
                      transition={{ delay: 0.5 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
                      style={{
                        height: '100%',
                        background: i === 0 ? 'var(--accent)' : 'var(--border-strong)',
                        borderRadius: 'var(--radius-full)',
                        opacity: 1 - i * 0.12,
                      }}
                    />
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', width: 28, textAlign: 'right' }}>{b.val}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────── */
export default function Home() {
  const router = useRouter();
  const handleComplete = () => router.push('/story');

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <Navbar variant="landing" />
      <OnboardingModal onSelectSample={() => {}} onSelectUpload={() => {
        document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' });
      }} />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section
        style={{
          position: 'relative',
          paddingTop: 'calc(56px + var(--space-24))',
          paddingBottom: 'var(--space-24)',
          paddingLeft: 'var(--space-6)',
          paddingRight: 'var(--space-6)',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Radial accent glow behind headline */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: '30%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 600,
            height: 400,
            background: 'radial-gradient(ellipse at center, rgba(124,111,255,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: 'var(--container-md)', margin: '0 auto', position: 'relative' }}>
          <motion.div {...fadeUp(0)}>
            <span className="badge badge-accent" style={{ marginBottom: 'var(--space-6)', display: 'inline-flex' }}>
              ✦ Scrollytelling Analytics
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.05)}
            style={{
              fontSize: 'clamp(36px, 6vw, 52px)',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              marginBottom: 'var(--space-6)',
            }}
          >
            Turn your data into
            <br />
            <span style={{ color: 'var(--accent)' }}>a story worth telling</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.1)}
            style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--text-secondary)',
              maxWidth: 560,
              margin: '0 auto',
              lineHeight: 1.75,
              marginBottom: 'var(--space-8)',
            }}
          >
            Upload any CSV or Excel file and get an interactive, scroll-driven narrative with
            charts, insights, and natural language querying — in seconds, no code required.
          </motion.p>

          <motion.div {...fadeUp(0.15)} style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#upload" className="btn-primary" style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}>
              Try it free — upload your data
            </a>
            <a href="#demo" className="btn-ghost" style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}>
              See a live demo
            </a>
          </motion.div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────── */}
      <section
        id="features"
        style={{
          padding: 'var(--space-16) var(--space-6)',
          maxWidth: 'var(--container-lg)',
          margin: '0 auto',
        }}
      >
        <motion.div {...fadeUp(0)} style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
            Everything you need to understand your data
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)', maxWidth: 480, margin: '0 auto' }}>
            No dashboards. No configuration. Just upload and scroll.
          </p>
        </motion.div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              {...fadeUp(0.05 * i)}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  background: 'var(--accent-glow)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent)',
                }}
              >
                {feature.icon}
              </div>
              <div>
                <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
                  {feature.title}
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Live mini-demo ────────────────────────────────────── */}
      <section
        id="demo"
        style={{
          padding: 'var(--space-16) var(--space-6)',
          maxWidth: 'var(--container-lg)',
          margin: '0 auto',
        }}
      >
        <motion.div {...fadeUp(0)} style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
            See it in action
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)', maxWidth: 440, margin: '0 auto' }}>
            A preview of the scrollytelling view — using the built-in e-commerce sample dataset.
          </p>
        </motion.div>

        <motion.div {...fadeUp(0.1)}>
          <MiniDemo />
        </motion.div>

        <motion.div {...fadeUp(0.2)} style={{ textAlign: 'center', marginTop: 'var(--space-8)' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
            This is the real app — load the full sample and start exploring
          </p>
        </motion.div>
      </section>

      {/* ── Upload CTA ────────────────────────────────────────── */}
      <section
        id="upload"
        style={{
          padding: 'var(--space-16) var(--space-6)',
          maxWidth: 'var(--container-sm)',
          margin: '0 auto',
        }}
      >
        <motion.div {...fadeUp(0)} style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
            Ready to explore your data?
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)' }}>
            Drop a file below or try the sample dataset. No account needed.
          </p>
        </motion.div>

        <motion.div {...fadeUp(0.1)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <FileDropzone onComplete={handleComplete} />
          <SampleDataButton onComplete={handleComplete} />
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: 'var(--space-8) var(--space-6)',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: 'var(--text-sm)',
        }}
      >
        <p>Client-side only — your data never leaves your browser.</p>
      </footer>
    </main>
  );
}
