/** Khoảng giờ trong ngày, tính bằng phút; đầu tính, cuối không tính. */
export type Slot = { start: number; end: number };

export type BusySlot = Slot & { label: string };

/** Mục đầu tiên (theo giờ) bị trùng với khoảng muốn đặt. */
export function findConflict(slot: Slot, busy: BusySlot[]): BusySlot | undefined {
  return [...busy]
    .sort((a, b) => a.start - b.start)
    .find((item) => slot.start < item.end && item.start < slot.end);
}

export function freeSlots(busy: (Slot | BusySlot)[], within: Slot): Slot[] {
  const free: Slot[] = [];
  let from = within.start;
  for (const item of [...busy].sort((a, b) => a.start - b.start)) {
    const to = Math.min(item.start, within.end);
    if (to > from) free.push({ start: from, end: to });
    from = Math.max(from, item.end);
  }
  if (within.end > from) free.push({ start: from, end: within.end });
  return free;
}
