import { expect, test } from 'vitest';

import { nearbyPlaces, roadDistances, travelMinutes } from '@/lib/planner/travel';

const at = (id: string, lng: number, island = 'lon') => ({ id, island, lat: 15.38, lng });

test('cùng một điểm chỉ mất thời gian gửi xe', () => {
  expect(travelMinutes(at('a', 109.1), at('a', 109.1))).toBe(5);
});

test('gợi ý gần nhất trước, bỏ chính nó và đảo khác', () => {
  const origin = at('a', 109.1);
  const places = [origin, at('xa', 109.14), at('gan', 109.11), at('dao-be', 109.1, 'be')];
  expect(nearbyPlaces(origin, places).map((p) => p.id)).toEqual(['gan', 'xa']);
});

test('có đường bộ thì tính theo quãng đường thật, không theo chim bay', () => {
  // Hai điểm sát nhau nhưng đường phải vòng: 0,05 độ vĩ, khoảng 5,56 km.
  const roads = roadDistances({
    'a>b': [
      [109.1, 15.38],
      [109.1, 15.405],
      [109.1, 15.38],
    ],
  });
  const a = at('a', 109.1);
  const b = at('b', 109.1);
  expect(travelMinutes(a, b, roads)).toBe(22);
  expect(travelMinutes(b, a, roads)).toBe(5);
});
