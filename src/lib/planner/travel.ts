import type { Point, RoadDistances } from '@/lib/planner/types';

function straightKm(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const x = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.hypot(x, y) * 6371;
}

/** Đổi đường vẽ (các điểm [kinh độ, vĩ độ]) thành số km của từng tuyến. */
export function roadDistances(routes: Record<string, [number, number][]>): RoadDistances {
  return Object.fromEntries(
    Object.entries(routes).map(([key, line]) => {
      const points = line.map(([lng, lat]) => ({ lat, lng }));
      const km = points.slice(1).reduce((sum, to, i) => sum + straightKm(points[i]!, to), 0);
      return [key, km];
    }),
  );
}

/**
 * Ước tính theo mục 6 của design doc: quãng đường bộ ở 20 km/h, cộng 5 phút gửi xe.
 * Cặp chưa có đường thì lấy chim bay × 1,4.
 */
export function travelMinutes(a: Point, b: Point, roads?: RoadDistances): number {
  const km = roads?.[`${a.id}>${b.id}`] ?? straightKm(a, b) * 1.4;
  return Math.round((km / 20) * 60 + 5);
}

export function nearbyPlaces<T extends Point & { id: string; island: string }>(
  origin: T,
  places: T[],
  limit = 3,
  roads?: RoadDistances,
): T[] {
  return places
    .filter((place) => place.id !== origin.id && place.island === origin.island)
    .sort((a, b) => travelMinutes(origin, a, roads) - travelMinutes(origin, b, roads))
    .slice(0, limit);
}
