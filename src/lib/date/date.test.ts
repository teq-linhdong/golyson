import { expect, test } from 'vitest';

import { addDays, dayCount, formatDay, isIsoDate, todayInVietnam } from '@/lib/date/date';

test('hôm nay tính theo giờ Việt Nam, không theo giờ máy', () => {
  expect(todayInVietnam(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
});

test('cộng ngày qua ranh giới năm và đếm số ngày', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(dayCount('2027-01-15', '2027-01-17')).toBe(3);
  expect(formatDay('2027-01-15')).toBe('T6 15/01');
});

test('từ chối ngày không tồn tại', () => {
  expect(isIsoDate('2027-02-30')).toBe(false);
  expect(isIsoDate('abc')).toBe(false);
});
