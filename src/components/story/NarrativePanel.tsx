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
    <div>
      {sections.map((section, index) => (
        <NarrativeSection
          key={section.id}
          section={section}
          onInView={onSectionChange}
          isActive={activeSection === section.id}
          index={index}
        />
      ))}
      {/* Extra scroll space so the last section can reach the midpoint */}
      <div style={{ height: '50vh', background: 'var(--bg-base)' }} />
    </div>
  );
}
