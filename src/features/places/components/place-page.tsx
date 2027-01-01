import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

import type { Place } from '@/lib/data/schema';

const tints = ['bg-selected', 'bg-line'];

type Props = { place: Place; nearby: Place[]; action?: ReactNode };

export function PlacePage({ place, nearby, action }: Props) {
  const [cover] = place.images;
  return (
    <article className="flex flex-col gap-5">
      <div className="grid gap-3 md:grid-cols-3">
        {cover && (
          <Image
            src={cover.src}
            alt={cover.alt}
            width={800}
            height={500}
            unoptimized={cover.src.endsWith('.svg')}
            preload
            className="h-64 w-full rounded-2xl object-cover md:col-span-2 md:row-span-2 md:h-96"
          />
        )}
        {tints.map((tint) => (
          <div key={tint} aria-hidden="true" className={`hidden rounded-2xl md:block ${tint}`} />
        ))}
      </div>
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="flex flex-2 flex-col gap-4">
          <h1 className="text-3xl font-bold md:text-4xl">{place.name}</h1>
          <ul className="flex flex-wrap gap-2 text-sm">
            {place.bestHours && (
              <li className="rounded-full bg-highlight px-3 py-1">
                Giờ đẹp: {place.bestHours.map((r) => `${r.from}–${r.to}`).join(', ')}
              </li>
            )}
            <li className="rounded-full bg-header px-3 py-1">
              Khoảng {place.durationMinutes} phút
            </li>
            <li className="rounded-full bg-header px-3 py-1">
              {place.island === 'be' ? 'Đảo Bé' : 'Đảo Lớn'}
            </li>
          </ul>
          <p className="leading-relaxed">{place.description}</p>
          <h2 className="text-xl font-semibold">Trải nghiệm nên thử</h2>
          <ul className="list-disc pl-5 leading-loose">
            {place.thingsToTry.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <aside className="flex flex-1 flex-col gap-3 rounded-2xl bg-card p-5">
          {action}
          {place.services.length > 0 && (
            <>
              <h2 className="font-semibold">Dịch vụ tại đây</h2>
              <ul className="flex flex-wrap gap-2 text-sm">
                {place.services.map((service) => (
                  <li key={service} className="rounded-xl bg-page px-3 py-2">
                    {service}
                  </li>
                ))}
              </ul>
            </>
          )}
          {nearby.length > 0 && (
            <>
              <h2 className="font-semibold">Gần đây</h2>
              <ul>
                {nearby.map((other) => (
                  <li key={other.id}>
                    <Link href={`/dia-diem/${other.id}`} className="block py-2 text-link underline">
                      {other.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {!place.verified && <p className="text-xs text-muted">Nội dung mẫu, chưa xác minh.</p>}
        </aside>
      </div>
    </article>
  );
}
