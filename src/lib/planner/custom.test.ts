import { describe, expect, it } from 'vitest';

import { findConflict, freeSlots } from '@/lib/planner/custom';

const busy = [
  { label: 'Chùa Hang', start: 480, end: 540 },
  { label: 'Hang Câu', start: 600, end: 660 },
];

describe('findConflict', () => {
  it.each([
    ['nằm giữa hai điểm, chạm mép', 540, 600, undefined],
    ['đè lên đầu', 450, 481, 'Chùa Hang'],
    ['đè lên cuối', 539, 570, 'Chùa Hang'],
    ['nằm trọn bên trong', 610, 620, 'Hang Câu'],
    ['bao trùm cả hai', 400, 700, 'Chùa Hang'],
  ])('%s', (_, start, end, expected) => {
    expect(findConflict({ start, end }, busy)?.label).toBe(expected);
  });
});

describe('freeSlots', () => {
  it('trả về các khoảng trống, kể cả khi mục bận chồng nhau và không theo thứ tự', () => {
    const slots = freeSlots([busy[1]!, busy[0]!, { label: 'trong', start: 500, end: 520 }], {
      start: 420,
      end: 720,
    });
    expect(slots).toEqual([
      { start: 420, end: 480 },
      { start: 540, end: 600 },
      { start: 660, end: 720 },
    ]);
  });

  it('kín hết thì không còn khoảng nào', () => {
    expect(freeSlots([{ label: 'x', start: 0, end: 1440 }], { start: 300, end: 1140 })).toEqual([]);
  });
});
