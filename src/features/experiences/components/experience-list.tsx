'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { Experience } from '@/lib/data/schema';

const tints: Record<Experience['tag'], string> = {
  'Bình minh': 'bg-[#e3f9c0]',
  'Hoàng hôn': 'bg-[#c3f4e6]',
  Biển: 'bg-[#c4eefb]',
  'Ẩm thực': 'bg-[#d2f6cf]',
};

export function ExperienceList({ items }: { items: Experience[] }) {
  const [tag, setTag] = useState<Experience['tag'] | null>(null);
  const tags = [...new Set(items.map((item) => item.tag))];
  const shown = items.filter((item) => !tag || item.tag === tag);

  return (
    <div className="flex flex-col gap-5">
      {/* Theo thiết kế, bộ lọc chỉ có trên màn hình rộng. */}
      <div className="hidden flex-wrap gap-2 md:flex">
        {[null, ...tags].map((value) => (
          <button
            key={value ?? 'all'}
            type="button"
            aria-pressed={tag === value}
            onClick={() => setTag(value)}
            className="min-h-11 rounded-full border border-link px-4 aria-pressed:bg-selected"
          >
            {value ?? 'Tất cả'}
          </button>
        ))}
      </div>
      <ul className="grid gap-4 md:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
        {shown.map((item) => (
          <li key={item.id}>
            <Link
              href={`/dia-diem/${item.placeIds[0]}`}
              className="block h-full overflow-hidden rounded-2xl bg-white"
            >
              <span
                className={`flex h-24 items-end p-3 text-xs font-semibold md:h-48 ${tints[item.tag]}`}
              >
                {item.tag}
              </span>
              <span className="block p-4">
                <span className="block font-semibold">{item.name}</span>
                <span className="text-sm text-muted">{item.note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
