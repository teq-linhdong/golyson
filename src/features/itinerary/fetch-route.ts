import { z } from 'zod';

import type { Routes } from '@/lib/data/schema';

type Line = Routes[string];
type Point = { lat: number; lng: number };

/** Giống scripts/build-routes.mjs: điểm cách đường quá xa nghĩa là chưa có đường ở đó. */
const MAX_SNAP_METERS = 300;
/** Máy chủ OSRM công cộng chỉ cho khoảng 1 yêu cầu mỗi giây. */
const GAP_MS = 1100;

const response = z.object({
  code: z.literal('Ok'),
  routes: z
    .array(
      z.object({ geometry: z.object({ coordinates: z.array(z.tuple([z.number(), z.number()])) }) }),
    )
    .min(1),
  waypoints: z.array(z.object({ distance: z.number() })),
});

/** Trả null khi không có đường sát hai điểm. */
export function toLine(data: unknown): Line | null {
  const { routes, waypoints } = response.parse(data);
  if (waypoints.some((point) => point.distance > MAX_SNAP_METERS)) return null;
  return routes[0]!.geometry.coordinates;
}

const cache = new Map<string, Promise<Line | null>>();
let queue: Promise<unknown> = Promise.resolve();

/** Xếp hàng từng yêu cầu và nhớ kết quả trong phiên; lỗi thì lần sau thử lại. */
export function loadRoute(base: string, from: Point, to: Point): Promise<Line | null> {
  const url = `${base}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  const known = cache.get(url);
  if (known) return known;

  const request = queue.then(async () => {
    const result = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!result.ok) throw new Error(`Tải đường đi lỗi ${result.status}`);
    return toLine(await result.json());
  });
  queue = request
    .catch(() => null)
    .then(() => new Promise((resolve) => setTimeout(resolve, GAP_MS)));
  cache.set(url, request);
  request.catch(() => cache.delete(url));
  return request;
}
