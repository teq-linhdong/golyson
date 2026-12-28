import { describe, expect, it } from 'vitest';

import { searchUrl, toResults } from '@/features/itinerary/search-places';

describe('tìm địa điểm', () => {
  it('chỉ tìm trong vùng Lý Sơn', () => {
    const url = new URL(searchUrl('https://photon.example/api/', 'chùa hang'));
    expect(url.searchParams.get('q')).toBe('chùa hang');
    expect(url.searchParams.get('bbox')).toBe('109.05,15.35,109.16,15.45');
  });

  it('lấy tên và toạ độ, bỏ kết quả không có tên', () => {
    const geometry = { coordinates: [109.111111111, 15.383333333] };
    expect(
      toResults({
        features: [
          { geometry, properties: { name: 'Chùa Hang', district: 'An Hải' } },
          { geometry, properties: {} },
        ],
      }),
    ).toEqual([{ name: 'Chùa Hang', area: 'An Hải', lat: 15.38333, lng: 109.11111 }]);
  });

  it('dữ liệu trả về sai dạng thì báo lỗi', () => {
    expect(() => toResults({ error: 'x' })).toThrow();
  });
});
