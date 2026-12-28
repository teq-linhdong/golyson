import { expect, test } from 'vitest';

import { parseTrip, tripQuery } from '@/lib/trip/params';

const base = { v: '1', from: '2027-01-15', to: '2027-01-17' };

test('đọc lại được đúng link đã tạo', () => {
  const query = tripQuery({
    from: base.from,
    to: base.to,
    themes: ['bien', 'am-thuc'],
    pace: 'kin',
    out: 'out-0800',
  });
  expect(parseTrip(Object.fromEntries(new URLSearchParams(query)))).toMatchObject({
    themes: ['bien', 'am-thuc'],
    pace: 'kin',
    out: 'out-0800',
  });
});

test.each([
  ['ngày về trước ngày đi', { ...base, to: '2027-01-14' }],
  ['quá 7 ngày', { ...base, to: '2027-01-22' }],
  ['ngày sai', { ...base, from: '2027-13-01' }],
  ['chủ đề lạ', { ...base, themes: 'xyz' }],
  ['tham số lặp', { ...base, from: ['2027-01-15', '2027-01-16'] }],
])('từ chối link có %s', (_, params) => {
  expect(parseTrip(params)).toBeNull();
});
