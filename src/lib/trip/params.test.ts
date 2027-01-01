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

test('điểm xuất phát và giờ đi làm link thành v=3 và đọc lại được', () => {
  const trip = { from: base.from, to: base.to, themes: [], pace: 'vua' as const };
  const query = tripQuery({ ...trip, at: '15.38,109.12', atn: 'Nhà, trọ', leave: ',07:30,' });
  expect(parseTrip(Object.fromEntries(new URLSearchParams(query)))).toMatchObject({
    v: '3',
    at: '15.38,109.12',
    atn: 'Nhà, trọ',
    leave: ',07:30,',
  });
});

test.each([
  ['điểm xuất phát ngoài Lý Sơn', { ...base, at: '21.02,105.85' }],
  ['điểm xuất phát sai dạng', { ...base, at: 'abc' }],
  ['giờ xuất phát ngoài khung', { ...base, leave: '23:00' }],
])('từ chối link có %s', (_, params) => {
  expect(parseTrip(params)).toBeNull();
});
