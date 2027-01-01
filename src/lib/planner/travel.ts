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

/** Xa hơn mức này thì coi như không dựa được vào đường đã tính sẵn. */
const NEAR_KM = 1;

/**
 * Điểm khách tự chọn không có đường tính sẵn: mượn đường của điểm quen gần nhất, cộng đoạn đi
 * từ điểm khách chọn tới đó. Ước lượng thẳng chim bay lệch nhiều hơn.
 */
export function withNearbyRoads(
  origin: Point & { id: string },
  known: (Point & { id: string })[],
  roads: RoadDistances,
): RoadDistances {
  const [near] = [...known].sort((a, b) => straightKm(origin, a) - straightKm(origin, b));
  if (!near || straightKm(origin, near) > NEAR_KM) return roads;
  const access = straightKm(origin, near) * 1.4;
  const added: RoadDistances = {};
  for (const other of known) {
    const there = roads[`${near.id}>${other.id}`];
    const back = roads[`${other.id}>${near.id}`];
    if (there !== undefined) added[`${origin.id}>${other.id}`] = access + there;
    if (back !== undefined) added[`${other.id}>${origin.id}`] = back + access;
  }
  return { ...roads, ...added };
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
