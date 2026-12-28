import { expect, test } from 'vitest';

import { routeLines } from './route-line';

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
