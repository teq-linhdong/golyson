import 'server-only';

import { coordinatesFromMapsUrl, isShortMapsUrl, type LatLng } from '@/lib/geo/parse-location';

const MAX_HOPS = 4;

/** Trang đồng ý cookie của Google bọc link thật trong `continue`. */
function unwrap(url: URL): URL {
  const next = url.hostname === 'consent.google.com' && url.searchParams.get('continue');
  return next ? new URL(next) : url;
}

/**
 * Mở link rút gọn của Google Maps bằng cách đọc địa chỉ chuyển hướng, không tải trang đích.
 * Chỉ gửi yêu cầu tới tên miền rút gọn của Google, để không bị lợi dụng gọi địa chỉ khác.
 */
export async function expandMapsLink(link: URL): Promise<LatLng | null> {
  let url = link;
  for (let hop = 0; hop < MAX_HOPS && isShortMapsUrl(url); hop++) {
    const target = new URL(url);
    target.protocol = 'https:';
    target.port = '';
    const response = await fetch(target, {
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    const location = response.headers.get('location');
    if (!location) return null;
    url = unwrap(new URL(location, target));
  }
  return coordinatesFromMapsUrl(url);
}
