'use client';

import { NarrativeSection } from './NarrativeSection';
import type { StorySection } from '@/types';

interface NarrativePanelProps {
  sections: StorySection[];
  onSectionChange: (sectionId: string) => void;
  activeSection: string;
}

export function NarrativePanel({ sections, onSectionChange, activeSection }: NarrativePanelProps) {
  return (
    <div className="min-h-screen">
      {sections.map((section) => (
        <NarrativeSection
          key={section.id}
          section={section}
          onInView={onSectionChange}
          isActive={activeSection === section.id}
        />
      ))}
      <div className="h-[50vh]" />
    </div>
  );
}
