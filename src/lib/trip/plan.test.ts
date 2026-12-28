import { expect, test } from 'vitest';

import { addStop, decodePlan, encodePlan, moveStop, removeStop } from '@/lib/trip/plan';
import { parseTrip, tripQuery } from '@/lib/trip/params';

const known = ['a', 'b', 'c'];

test('đọc lại đúng lịch đã ghi, kể cả ngày trống', () => {
  const days = [['b', 'a'], [], ['c']];
  expect(decodePlan(encodePlan(days), 3, known)).toEqual({ days, dropped: 0 });
});

test('id lạ hoặc lặp thì bỏ và đếm; sai số ngày thì không nhận', () => {
  expect(decodePlan('a,x;a,b', 2, known)).toEqual({ days: [['a'], ['b']], dropped: 2 });
  expect(decodePlan('a', 2, known)).toBeNull();
});

test('sửa lịch', () => {
  const days = [['a', 'b'], ['c']];
  expect(moveStop(days, 0, 0, 1)).toEqual([['b', 'a'], ['c']]);
  expect(moveStop(days, 0, 0, -1)).toEqual(days);
  expect(removeStop(days, 'b')).toEqual([['a'], ['c']]);
  expect(addStop(days, 1, 'a')).toEqual([['b'], ['c', 'a']]);
});

test('link một ngày trống vẫn giữ plan', () => {
  const query = tripQuery({
    from: '2027-01-10',
    to: '2027-01-10',
    themes: [],
    pace: 'vua',
    plan: '',
  });
  expect(parseTrip(Object.fromEntries(new URLSearchParams(query)))?.plan).toBe('');
});
