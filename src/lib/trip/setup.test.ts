import { describe, expect, it } from 'vitest';

import type { FerryRoute, LodgingArea } from '@/lib/data/schema';
import type { Trip } from '@/lib/trip/params';
import { setupTrip } from '@/lib/trip/setup';

const ferry = (id: FerryRoute['id'], times: string[]): FerryRoute => ({
  id,
  name: id,
  durationMinutes: 40,
  validFrom: '2027-01-01',
  validTo: '2027-12-31',
  updatedAt: '2027-01-01',
  verified: false,
  trips: times.map((time) => ({ id: `${id}-${time.replace(':', '')}`, time })),
});
const ferries = [
  ferry('sa-ky-ly-son', ['08:00', '15:00']),
  ferry('ly-son-sa-ky', ['07:00', '16:00']),
  ferry('dao-lon-dao-be', ['08:00']),
  ferry('dao-be-dao-lon', ['14:00']),
];
const areas: LodgingArea[] = [{ id: 'cang-ly-son', name: 'Cảng', lat: 15.38, lng: 109.11 }];

function notices(to: string, out: string, back: string) {
  const trip: Trip = {
    v: '1',
    from: '2027-01-10',
    to,
    themes: [],
    pace: 'vua',
    out: `sa-ky-ly-son-${out}`,
    back: `ly-son-sa-ky-${back}`,
  };
  return setupTrip(trip, { ferries, areas, places: [] }).notices;
}

describe('đi về trong ngày', () => {
  it.each([
    ['tàu về sớm hơn lúc cập đảo', '1500', '0700'],
    ['tàu về ngay sau lúc cập đảo', '1500', '1600'],
  ])('%s thì báo không còn giờ tham quan', (_, out, back) => {
    expect(notices('2027-01-10', out, back)).toEqual([
      expect.stringContaining('không còn giờ tham quan'),
    ]);
  });

  it('còn giờ tham quan thì không báo gì', () => {
    expect(notices('2027-01-10', '0800', '1600')).toEqual([]);
  });

  it('đi nhiều ngày thì cùng hai chuyến đó không báo gì', () => {
    expect(notices('2027-01-11', '1500', '1600')).toEqual([]);
  });
});
