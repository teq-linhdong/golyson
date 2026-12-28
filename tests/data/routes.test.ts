import areasJson from '@data/lodging-areas.json';
import placesJson from '@data/places.json';
import routesJson from '@data/routes.json';
import { expect, test } from 'vitest';

import { isLocated, lodgingAreasSchema, placesSchema, routesSchema } from '@/lib/data/schema';

const places = [
  ...placesSchema.parse(placesJson).filter(isLocated),
  ...lodgingAreasSchema
    .parse(areasJson)
    .map((area) => ({ ...area, id: `stay:${area.id}`, island: 'lon' as const })),
];
const routes = routesSchema.parse(routesJson);
const byId = new Map(places.map((place) => [place.id, place]));

test('mọi cặp địa điểm và khu lưu trú trên Đảo Lớn đều có đường (thiếu thì chạy pnpm build:routes)', () => {
  const big = places.filter((place) => place.island === 'lon');
  const missing = big.flatMap((from) =>
    big.filter((to) => to !== from && !routes[`${from.id}>${to.id}`]).map((to) => to.id),
  );
  expect(missing).toEqual([]);
});

test('mỗi tuyến bắt đầu và kết thúc gần đúng địa điểm (lệch thì chạy pnpm build:routes)', () => {
  const stale = Object.entries(routes).filter(([key, line]) =>
    key.split('>').some((id, end) => {
      const place = byId.get(id);
      const [lng, lat] = line.at(end === 0 ? 0 : -1)!;
      // 0,003 độ khoảng 300 m, bằng ngưỡng của script.
      return !place || Math.hypot(lng - place.lng, lat - place.lat) > 0.003;
    }),
  );
  expect(stale.map(([key]) => key)).toEqual([]);
});
