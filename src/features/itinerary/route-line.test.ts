import { expect, test } from 'vitest';

import { dayPath, routeLines } from './route-line';

const stop = (id: string, lng: number) => ({ id, lng, lat: 15 });
const routes = {
  'a>b': [
    [1.1, 15.1],
    [1.9, 15.1],
  ] as [number, number][],
};

test('dùng đường bộ khi có, kéo tới đúng hai pin', () => {
  expect(routeLines([stop('a', 1), stop('b', 2)], routes)).toEqual({
    road: [
      [
        [1, 15],
        [1.1, 15.1],
        [1.9, 15.1],
        [2, 15],
      ],
    ],
    straight: [],
  });
});

test('cặp chưa có đường (kể cả chiều ngược) thì nối thẳng', () => {
  expect(routeLines([stop('b', 2), stop('a', 1)], routes)).toEqual({
    road: [],
    straight: [
      [
        [2, 15],
        [1, 15],
      ],
    ],
  });
});

test('ít hơn hai điểm thì không vẽ gì', () => {
  expect(routeLines([stop('a', 1)], routes)).toEqual({ road: [], straight: [] });
});

test('chặng giữa hai đảo đi qua cảng', () => {
  const at = (id: string, island: 'lon' | 'be', start: number) => ({
    ...stop(id, 1),
    island,
    start,
  });
  const path = dayPath([at('a', 'lon', 1), at('be', 'be', 2), at('b', 'lon', 3)], [], {
    ...stop('cang', 3),
  });
  expect(path.map((point) => point.id)).toEqual(['a', 'cang', 'be', 'cang', 'b']);
});
