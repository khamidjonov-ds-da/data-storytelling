'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ScrollytellingContainer } from '@/components/story/ScrollytellingContainer';
import { PromptInput } from '@/components/prompt/PromptInput';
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading story...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </motion.div>
            <span className="font-semibold text-gray-900 group-hover:text-gray-600 transition-colors">
              Data Story
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              <span className="font-medium text-gray-700">{fileName}</span>
              <span className="mx-2">·</span>
              <span>{normalizedData.rows.length.toLocaleString()} rows</span>
            </div>

            <Link
              href="/"
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              New Dataset
            </Link>
          </div>
        </div>
      </header>

      <div className="pt-16">
        <ScrollytellingContainer />
      </div>

      <PromptInput />
    </main>
  );
}
