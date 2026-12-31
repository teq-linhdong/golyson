/** Xếp nhãn quanh các điểm trên màn hình sao cho không đè nhau. Đơn vị: điểm ảnh CSS. */

export type LabelItem = { x: number; y: number; width: number; height: number };
export type LabelBox = { left: number; top: number; slot: number };

type Rect = { left: number; top: number; width: number; height: number };

// Khoảng cách từ điểm tới mép nhãn, thử từ gần ra xa.
const GAPS = [6, 20, 34, 48, 62];
const SPACE = 1;

/** Các chỗ có thể đặt nhãn, chỗ ưa thích đứng trước: trên, dưới, phải, trái, rồi bốn góc. */
function slots({ x, y, width, height }: LabelItem) {
  return GAPS.flatMap((gap) =>
    [
      [x - width / 2, y - gap - height],
      [x - width / 2, y + gap],
      [x + gap, y - height / 2],
      [x - gap - width, y - height / 2],
      [x + gap, y - gap - height],
      [x - gap - width, y - gap - height],
      [x + gap, y + gap],
      [x - gap - width, y + gap],
    ].map(([left, top]) => ({ left: left!, top: top! })),
  );
}

function overlapArea(a: Rect, b: Rect) {
  const width = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
  const height = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
  return width > -SPACE && height > -SPACE ? (width + SPACE) * (height + SPACE) : 0;
}

/**
 * `previous` là chỗ (`slot`) của từng nhãn ở khung hình trước: còn trống thì giữ nguyên. Không còn
 * chỗ trống nào thì lấy chỗ đè ít nhất.
 */
export function layoutLabels(
  items: (LabelItem | null)[],
  frame: { width: number; height: number },
  previous: (number | undefined)[] = [],
): (LabelBox | null)[] {
  // Chấm đánh dấu của mọi điểm cũng là chỗ không được che.
  const taken: Rect[] = items.flatMap((item) =>
    item ? [{ left: item.x - 3, top: item.y - 3, width: 6, height: 6 }] : [],
  );
  const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));

  return items.map((item, index) => {
    if (!item) return null;
    const { width, height } = item;
    const candidates = slots(item).map((spot, slot) => ({
      slot,
      width,
      height,
      left: clamp(spot.left, frame.width - width),
      top: clamp(spot.top, frame.height - height),
    }));
    const covered = (rect: Rect) => taken.reduce((sum, other) => sum + overlapArea(rect, other), 0);
    const kept = candidates[previous[index] ?? 0]!;
    const best =
      [kept, ...candidates].find((candidate) => covered(candidate) === 0) ??
      candidates.reduce((a, b) => (covered(b) < covered(a) ? b : a));
    taken.push(best);
    return { left: best.left, top: best.top, slot: best.slot };
  });
}
