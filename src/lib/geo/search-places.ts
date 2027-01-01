import { z } from 'zod';

/** Khung bao đảo Lớn và đảo Bé: tây, nam, đông, bắc. */
const BBOX = '109.05,15.35,109.16,15.45';

const response = z.object({
  features: z.array(
    z.object({
      geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
      properties: z.object({
        name: z.string().optional(),
        street: z.string().optional(),
        district: z.string().optional(),
      }),
    }),
  ),
});

export type SearchResult = { name: string; area: string; lat: number; lng: number };

export const roundCoordinate = (value: number) => Math.round(value * 1e5) / 1e5;

export function searchUrl(base: string, query: string): string {
  const url = new URL(base);
  url.search = new URLSearchParams({ q: query, bbox: BBOX, limit: '5' }).toString();
  return url.toString();
}

export function toResults(data: unknown): SearchResult[] {
  return response.parse(data).features.flatMap(({ geometry, properties }) => {
    const [lng, lat] = geometry.coordinates;
    if (!properties.name) return [];
    return {
      name: properties.name,
      area: [properties.street, properties.district].filter(Boolean).join(', '),
      lat: roundCoordinate(lat),
      lng: roundCoordinate(lng),
    };
  });
}

export async function searchPlaces(base: string, query: string): Promise<SearchResult[]> {
  const result = await fetch(searchUrl(base, query), { signal: AbortSignal.timeout(8000) });
  if (!result.ok) throw new Error(`Tìm địa điểm lỗi ${result.status}`);
  return toResults(await result.json());
}
