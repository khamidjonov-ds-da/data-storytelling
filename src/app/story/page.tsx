'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ScrollytellingContainer } from '@/components/story/ScrollytellingContainer';
import { Navbar } from '@/components/ui/Navbar';
import { ExportToolbar } from '@/components/ui/ExportToolbar';
import { RegenerateButton } from '@/components/ai/RegenerateButton';
import { useDataStore } from '@/store/data-store';
import { useStoryStore } from '@/store/story-store';

export default function StoryPage() {
  const router = useRouter();
  const { normalizedData, fileName } = useDataStore();
  const { narrative } = useStoryStore();

  useEffect(() => {
    if (!normalizedData || narrative.sections.length === 0) {
      router.push('/');
    }
  }, [normalizedData, narrative, router]);

  if (!normalizedData || narrative.sections.length === 0) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-base)',
        }}
      >
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div
            style={{
              width: 40,
              height: 40,
              border: '3px solid var(--border)',
              borderTopColor: 'var(--accent)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Loading story…</p>
        </div>
      </div>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <Navbar variant="story" />

      {/* Dataset info bar + export toolbar — below navbar */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="no-print"
        style={{
          position: 'fixed',
          top: 56,
          left: 0,
          right: 0,
          zIndex: 44,
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border)',
          padding: 'var(--space-2) var(--space-6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          flexWrap: 'wrap',
        }}
      >
        {/* Dataset meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--text-secondary)' }}>
            {fileName}
          </span>
          <span style={{ color: 'var(--border-strong)', fontSize: 'var(--text-xs)' }}>·</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            {normalizedData.rows.length.toLocaleString()} rows
          </span>
          <span style={{ color: 'var(--border-strong)', fontSize: 'var(--text-xs)' }}>·</span>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            {normalizedData.columns.length} columns
          </span>
        </div>

        {/* Regenerate story (AI) */}
        <RegenerateButton />

        {/* Export toolbar */}
        <ExportToolbar storyTitle={narrative.sections[0]?.title ?? 'Data Story'} />
      </motion.div>

      {/* Story content — push below navbar (56px) + info bar (~40px) */}
      <div style={{ paddingTop: 96 }}>
        <ScrollytellingContainer />
      </div>

    </main>
  );
}
