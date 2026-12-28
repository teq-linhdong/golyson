import { describe, expect, it } from 'vitest';

import { toLine } from '@/features/itinerary/fetch-route';
import { dayPath } from '@/features/itinerary/route-line';

const coordinates = [
  [109.1, 15.38],
  [109.11, 15.39],
];
const reply = (distance: number) => ({
  code: 'Ok',
  routes: [{ geometry: { coordinates } }],
  waypoints: [{ distance: 5 }, { distance }],
});

describe('đường tới nơi tự thêm', () => {
  it('có đường sát hai điểm thì lấy đường đó', () => {
    expect(toLine(reply(20))).toEqual(coordinates);
  });

  it('điểm quá xa đường (Đảo Bé, giữa biển) thì không lấy', () => {
    expect(toLine(reply(900))).toBeNull();
  });

  it('dịch vụ trả lỗi thì báo lỗi', () => {
    expect(() => toLine({ code: 'NoRoute' })).toThrow();
  });

  it('nối theo thứ tự giờ trong danh sách, bỏ nơi chưa ghim', () => {
    const stops = [
      { id: 'a', lat: 1, lng: 1, start: 500 },
      { id: 'b', lat: 2, lng: 2, start: 800 },
    ];
    const path = dayPath(stops, [
      { start: 900, point: { lat: 4, lng: 4 } },
      { start: 600, point: { lat: 3, lng: 3 } },
      { start: 700 },
    ]);
    expect(path.map((p) => p.id)).toEqual(['a', 'mine:3,3', 'b', 'mine:4,4']);
  });
});
