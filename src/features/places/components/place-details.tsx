import Image from 'next/image';

import type { Place } from '@/lib/data/schema';

export function PlaceDetails({ place }: { place: Place }) {
  const [cover] = place.images;
  return (
    <article className="flex flex-col gap-4">
      {cover && (
        <Image
          src={cover.src}
          alt={cover.alt}
          width={800}
          height={500}
          unoptimized={cover.src.endsWith('.svg')}
          className="h-auto w-full rounded-2xl"
        />
      )}
      <h2 className="text-2xl font-bold">{place.name}</h2>
      {place.bestHours && (
        <p className="w-fit rounded-full bg-selected px-3 py-1 text-sm text-selected-ink">
          Giờ đẹp: {place.bestHours.map((r) => `${r.from}–${r.to}`).join(', ')}
        </p>
      )}
      <p className="leading-relaxed">{place.description}</p>
      <List title="Trải nghiệm nên thử" items={place.thingsToTry} />
      <List title="Dịch vụ tại đây" items={place.services} />
      {!place.verified && <p className="text-xs text-muted">Nội dung mẫu, chưa xác minh.</p>}
    </article>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      <ul className="list-disc pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
