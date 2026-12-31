import { describe, expect, it } from 'vitest';

import { layoutLabels, type LabelBox } from './label-layout';

const frame = { width: 300, height: 200 };
const size = { width: 50, height: 16 };

function overlaps(a: LabelBox, b: LabelBox) {
  return (
    a.left < b.left + size.width &&
    b.left < a.left + size.width &&
    a.top < b.top + size.height &&
    b.top < a.top + size.height
  );
}

describe('layoutLabels', () => {
  it('đủ chỗ thì nhãn nằm ngay trên điểm', () => {
    const [box] = layoutLabels([{ x: 150, y: 100, ...size }], frame);

    expect(box).toMatchObject({ left: 125, top: 78 });
  });

  it('nhiều điểm sát nhau thì không nhãn nào đè nhãn hay che điểm khác', () => {
    const points = [
      [140, 100],
      [150, 102],
      [160, 98],
      [148, 110],
      [170, 105],
      [135, 92],
    ].map(([x, y]) => ({ x: x!, y: y!, ...size }));

    const boxes = layoutLabels(points, frame).map((box) => box!);

    boxes.forEach((box, index) => {
      boxes.slice(index + 1).forEach((other) => expect(overlaps(box, other)).toBe(false));
      points.forEach(({ x, y }) => {
        const covers =
          x > box.left && x < box.left + size.width && y > box.top && y < box.top + size.height;
        expect(covers).toBe(false);
      });
    });
  });

  it('điểm ở mép khung thì nhãn vẫn nằm trong khung', () => {
    const [box] = layoutLabels([{ x: 2, y: 3, ...size }], frame);

    expect(box!.left).toBeGreaterThanOrEqual(0);
    expect(box!.top).toBeGreaterThanOrEqual(0);
  });

  it('giữ chỗ đã chọn ở khung hình trước nếu còn trống, để nhãn không nhảy qua lại', () => {
    const item = { x: 150, y: 100, ...size };

    const [box] = layoutLabels([item], frame, [1]);

    expect(box!.slot).toBe(1);
  });

  it('điểm ngoài khung hình thì không có nhãn', () => {
    expect(layoutLabels([null], frame)).toEqual([null]);
  });
});
