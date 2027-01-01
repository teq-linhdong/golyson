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

describe('điểm xuất phát của khách', () => {
  const trip: Trip = {
    v: '3',
    from: '2027-01-10',
    to: '2027-01-12',
    themes: [],
    pace: 'vua',
    out: 'sa-ky-ly-son-0800',
    at: '15.38,109.12',
    atn: 'Nhà trọ',
  };
  const setup = (extra: Partial<Trip> = {}) =>
    setupTrip({ ...trip, ...extra }, { ferries, areas, places: [] });

  it('ngày đến thì ghé chỗ ở trước, các ngày đều kết thúc hoặc bắt đầu ở đó', () => {
    const { context, start } = setup();
    const [first, second] = context.days;
    expect(start.name).toBe('Nhà trọ');
    expect(first!.from).toMatchObject({ lat: 15.38, lng: 109.12 });
    // Cập đảo 08:40, chờ 30 phút, rồi đi từ cảng về chỗ ở.
    expect(first!.start).toBeGreaterThan(9 * 60 + 10);
    expect(second!.start).toBe(5 * 60);
  });

  it('áp giờ xuất phát riêng từng ngày', () => {
    const { context, notices } = setup({ leave: '10:00,,07:30' });
    expect(context.days.map((day) => day.start)).toEqual([600, 300, 450]);
    expect(notices).toEqual([]);
  });

  it('giờ xuất phát ngày đầu sớm hơn lúc tàu cập thì tính lại và báo', () => {
    const { context, notices } = setup({ leave: '06:00' });
    expect(context.days[0]!.start).toBeGreaterThan(9 * 60 + 10);
    expect(notices).toEqual([expect.stringContaining('chưa thể xuất phát lúc 06:00')]);
  });

  it('ở Đảo Bé thì báo và tính từ cảng', () => {
    const { start, notices } = setup({ at: '15.43,109.08' });
    expect(start.name).toBe('Cảng');
    expect(notices).toEqual([expect.stringContaining('Đảo Bé')]);
  });

  it('link cũ không có điểm xuất phát thì ngày đầu vẫn đi từ cảng', () => {
    const { context } = setup({ at: undefined });
    expect(context.days[0]!.start).toBe(9 * 60 + 10);
  });
});
