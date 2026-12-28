import type { Metadata } from 'next';

import { FerrySchedule } from '@/features/transport/components/ferry-schedule';
import { getFerries } from '@/lib/data/content';

export const metadata: Metadata = { title: 'Di chuyển' };

const notes = [
  [
    'Sang Đảo Bé',
    'Đi tàu nhỏ từ cảng ở Đảo Lớn, giờ chạy ở trên. Nên đi buổi sáng và hỏi giờ về ngay khi đến.',
  ],
  ['Đi lại trên đảo', 'Thuê xe máy là cách linh hoạt nhất. Ngoài ra có xe điện theo nhóm.'],
];

export default function TransportPage() {
  const ferries = getFerries();
  const mainland = ferries.filter((route) => !route.id.startsWith('dao-'));
  const island = ferries.filter((route) => route.id.startsWith('dao-'));
  return (
    <div className="flex flex-col gap-5 p-4 md:px-16 md:py-9">
      <h1 className="text-3xl font-bold md:text-4xl">Di chuyển</h1>
      <FerrySchedule routes={mainland} />
      <h2 className="text-2xl font-semibold">Đảo Lớn ↔ Đảo Bé</h2>
      <FerrySchedule routes={island} />
      <div className="grid gap-5 md:grid-cols-2">
        {notes.map(([title, text]) => (
          <section key={title} className="rounded-2xl bg-header p-5">
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
      <p className="text-xs text-muted">Nội dung mẫu, chưa xác minh.</p>
    </div>
  );
}
