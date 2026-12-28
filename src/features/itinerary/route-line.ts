import type { Routes } from '@/lib/data/schema';

type Stop = { id: string; lat: number; lng: number };
type Line = [number, number][];

/**
 * Chia đường nối các điểm (theo thứ tự đi) thành đoạn có đường bộ và đoạn chỉ nối thẳng,
 * dùng khi chưa có dữ liệu đường (Đảo Bé, đi tàu, địa điểm mới).
 */
export function routeLines(stops: Stop[], routes: Routes): { road: Line[]; straight: Line[] } {
  const road: Line[] = [];
  const straight: Line[] = [];
  stops.slice(1).forEach((to, index) => {
    const from = stops[index]!;
    const ends: Line = [
      [from.lng, from.lat],
      [to.lng, to.lat],
    ];
    const found = routes[`${from.id}>${to.id}`];
    // Nối thêm hai đầu để đường chạm vào pin, vì địa điểm có thể nằm cách mặt đường một đoạn.
    if (found) road.push([ends[0]!, ...found, ends[1]!]);
    else straight.push(ends);
  });
  return { road, straight };
}

export type PathPoint = Stop & { isCustom?: boolean };

type Custom = { start: number; point?: { lat: number; lng: number } };

/**
 * Các điểm theo đúng thứ tự trong danh sách của ngày (theo giờ). Nơi tự thêm chưa ghim thì bỏ qua.
 * Id của nơi tự thêm lấy theo toạ độ, để dời pin là ra đoạn đường khác.
 * Chặng giữa hai đảo được vẽ qua cảng.
 */
export function dayPath(
  stops: (Stop & { start: number; island?: 'lon' | 'be' })[],
  custom: Custom[],
  port?: Stop,
): PathPoint[] {
  const points = [
    ...stops.map(({ id, lat, lng, start, island }) => ({
      at: start,
      island,
      point: { id, lat, lng },
    })),
    ...custom.flatMap(({ start, point }) =>
      point
        ? {
            at: start,
            island: undefined,
            point: { id: `mine:${point.lat},${point.lng}`, ...point, isCustom: true },
          }
        : [],
    ),
  ].sort((a, b) => a.at - b.at);

  return points.flatMap(({ island, point }, index) => {
    const before = points[index - 1]?.island;
    return port && island && before && island !== before ? [port, point] : [point];
  });
}
