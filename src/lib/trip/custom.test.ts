import { describe, expect, it } from 'vitest';

import { MAX_CUSTOM, decodeCustom, encodeCustom, type CustomPlace } from '@/lib/trip/custom';
import { parseTrip, tripQuery } from '@/lib/trip/params';

const cafe: CustomPlace = {
  day: 0,
  start: '14:00',
  end: '15:00',
  name: 'Cà phê "Biển"; a,b & c',
  note: 'bàn ngoài',
  point: { lat: 15.38, lng: 109.11 },
};
const dinner: CustomPlace = { day: 1, start: '19:00', end: '20:00', name: 'Ăn tối', note: '' };

describe('địa điểm khách tự thêm trên link', () => {
  it('ghi rồi đọc lại đúng, kể cả ký tự đặc biệt và mục không có vị trí', () => {
    expect(decodeCustom(encodeCustom([cafe, dinner]), 2)).toEqual({
      items: [cafe, dinner],
      dropped: 0,
    });
  });

  it('không có mục nào thì link vẫn là v=1', () => {
    const trip = { from: '2027-01-10', to: '2027-01-11', themes: [], pace: 'vua' as const };
    expect(encodeCustom([])).toBe('');
    expect(tripQuery({ ...trip, mine: '' })).toContain('v=1');
  });

  it('link có mục tự thêm là v=2 và đọc lại được', () => {
    const trip = { from: '2027-01-10', to: '2027-01-11', themes: [], pace: 'vua' as const };
    const query = tripQuery({ ...trip, mine: encodeCustom([cafe]) });
    const parsed = parseTrip(Object.fromEntries(new URLSearchParams(query)));
    expect(parsed?.v).toBe('2');
    expect(decodeCustom(parsed?.mine ?? '', 2).items).toEqual([cafe]);
  });

  it.each([
    ['ngày ngoài chuyến đi', [[2, '14:00', '15:00', 'A', '']]],
    ['giờ sai', [[0, '25:00', '26:00', 'A', '']]],
    ['giờ kết thúc trước giờ bắt đầu', [[0, '15:00', '14:00', 'A', '']]],
    ['tên trống', [[0, '14:00', '15:00', ' ', '']]],
    ['toạ độ sai', [[0, '14:00', '15:00', 'A', '', 200, 0]]],
  ])('%s thì bỏ mục đó và đếm lại', (_, value) => {
    expect(decodeCustom(JSON.stringify(value), 2)).toEqual({ items: [], dropped: 1 });
  });

  it('chuỗi hỏng thì coi là một mục bị bỏ', () => {
    expect(decodeCustom('[abc', 2)).toEqual({ items: [], dropped: 1 });
  });

  it('quá số mục cho phép thì bỏ phần thừa', () => {
    const many = Array.from({ length: MAX_CUSTOM + 2 }, () => dinner);
    const result = decodeCustom(encodeCustom(many), 2);
    expect(result.items).toHaveLength(MAX_CUSTOM);
    expect(result.dropped).toBe(2);
  });
});
