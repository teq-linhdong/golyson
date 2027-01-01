import { afterEach, expect, it, vi } from 'vitest';

import { expandMapsLink } from '@/lib/geo/expand-link';

vi.mock('server-only', () => ({}));
afterEach(() => vi.unstubAllGlobals());

const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });

it('đọc toạ độ từ địa chỉ chuyển hướng, không tải trang đích', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue(redirect('https://www.google.com/maps/place/A/data=!3d15.38!4d109.11'));
  vi.stubGlobal('fetch', fetch);
  await expect(expandMapsLink(new URL('https://maps.app.goo.gl/abc'))).resolves.toEqual({
    lat: 15.38,
    lng: 109.11,
  });
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('chuyển hướng ra ngoài Google thì không gọi tiếp và không lấy toạ độ', async () => {
  const fetch = vi.fn().mockResolvedValue(redirect('http://127.0.0.1/maps/@15,109'));
  vi.stubGlobal('fetch', fetch);
  await expect(expandMapsLink(new URL('https://maps.app.goo.gl/abc'))).resolves.toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
});
