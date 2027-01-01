import { z } from 'zod';

import {
  coordinatesFromMapsUrl,
  isShortMapsUrl,
  parseCoordinates,
  toUrl,
  type LatLng,
} from '@/lib/geo/parse-location';
import { roundCoordinate, searchPlaces, type SearchResult } from '@/lib/geo/search-places';

const expanded = z.object({ point: z.object({ lat: z.number(), lng: z.number() }).nullable() });

export type Found =
  | { kind: 'point'; point: LatLng }
  | { kind: 'results'; results: SearchResult[] }
  /** Link không đọc được toạ độ. */
  | { kind: 'no-point' };

async function expandShortLink(url: URL): Promise<LatLng | null> {
  const result = await fetch('/api/mo-link', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: url.href }),
    signal: AbortSignal.timeout(12000),
  });
  if (!result.ok) throw new Error(`Mở link lỗi ${result.status}`);
  return expanded.parse(await result.json()).point;
}

const found = (point: LatLng | null): Found =>
  point
    ? { kind: 'point', point: { lat: roundCoordinate(point.lat), lng: roundCoordinate(point.lng) } }
    : { kind: 'no-point' };

/** Ô điểm xuất phát nhận tên chỗ ở, link Google Maps hoặc toạ độ. */
export async function findLocation(geocoderUrl: string, text: string): Promise<Found> {
  const coordinates = parseCoordinates(text);
  if (coordinates) return found(coordinates);
  const url = toUrl(text);
  if (url) {
    return found(isShortMapsUrl(url) ? await expandShortLink(url) : coordinatesFromMapsUrl(url));
  }
  return { kind: 'results', results: await searchPlaces(geocoderUrl, text.trim()) };
}
