/** `plan=a,b;c` trong link: mỗi nhóm là một ngày, theo đúng thứ tự đi. */
export function encodePlan(days: string[][]): string {
  return days.map((ids) => ids.join(',')).join(';');
}

export type DecodedPlan = { days: string[][]; dropped: number };

/** Sai số ngày thì trả null. Id lạ hoặc lặp thì bỏ và đếm lại để báo cho người xem. */
export function decodePlan(plan: string, dayCount: number, known: string[]): DecodedPlan | null {
  const parts = plan.split(';');
  if (parts.length !== dayCount) return null;
  const valid = new Set(known);
  let dropped = 0;
  const days = parts.map((part) =>
    part
      .split(',')
      .filter(Boolean)
      .filter((id) => {
        if (!valid.delete(id)) {
          dropped += 1;
          return false;
        }
        return true;
      }),
  );
  return { days, dropped };
}

/** Đổi chỗ một địa điểm với điểm liền trước (-1) hoặc liền sau (+1). */
export function moveStop(days: string[][], day: number, index: number, delta: -1 | 1): string[][] {
  return days.map((ids, i) => {
    const next = [...ids];
    const [a, b] = [next[index], next[index + delta]];
    if (i !== day || a === undefined || b === undefined) return next;
    next[index] = b;
    next[index + delta] = a;
    return next;
  });
}

export function removeStop(days: string[][], id: string): string[][] {
  return days.map((ids) => ids.filter((item) => item !== id));
}

/** Đưa vào cuối ngày; đang ở ngày khác thì chuyển sang. */
export function addStop(days: string[][], day: number, id: string): string[][] {
  return removeStop(days, id).map((ids, i) => (i === day ? [...ids, id] : ids));
}
