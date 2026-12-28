const KEY = 'golyson:lich-gan-nhat';

/** Chỉ để mở lại lịch gần nhất; trình duyệt chặn lưu thì trang vẫn chạy. */
export function saveTrip(query: string): void {
  try {
    window.localStorage.setItem(KEY, query);
  } catch {
    // Bỏ qua: không lưu được cũng không sao.
  }
}

export function loadTrip(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
