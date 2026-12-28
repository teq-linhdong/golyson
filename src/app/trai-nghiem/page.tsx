import type { Metadata } from 'next';

import { ExperienceList } from '@/features/experiences/components/experience-list';
import { getExperiences } from '@/lib/data/content';

export const metadata: Metadata = { title: 'Trải nghiệm must try' };

export default function ExperiencesPage() {
  return (
    <div className="flex flex-col gap-5 p-4 md:px-16 md:py-9">
      <h1 className="text-3xl font-bold md:text-4xl">Nhất định phải thử</h1>
      <ExperienceList items={getExperiences()} />
      <p className="text-xs text-muted">Nội dung mẫu, chưa xác minh.</p>
    </div>
  );
}
