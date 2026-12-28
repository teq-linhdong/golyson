import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AddToTrip } from '@/features/itinerary/components/add-to-trip';
import { PlacePage } from '@/features/places/components/place-page';
import { getRoutes } from '@/lib/data/content';
import { getPlace, getPlaces } from '@/lib/data/places';
import { nearbyPlaces, roadDistances } from '@/lib/planner/travel';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPlaces().map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<'/dia-diem/[id]'>): Promise<Metadata> {
  const place = getPlace((await params).id);
  return { title: place?.name, description: place?.summary };
}

export default async function Page({ params }: PageProps<'/dia-diem/[id]'>) {
  const place = getPlace((await params).id);
  if (!place) notFound();
  return (
    <div className="mx-auto max-w-6xl p-4 md:px-16 md:py-6">
      <Link href="/lich-trinh" className="inline-block py-3 text-link">
        ← Về lịch trình
      </Link>
      <PlacePage
        place={place}
        nearby={nearbyPlaces(place, getPlaces(), 3, roadDistances(getRoutes()))}
        action={<AddToTrip placeId={place.id} knownIds={getPlaces().map((item) => item.id)} />}
      />
    </div>
  );
}
