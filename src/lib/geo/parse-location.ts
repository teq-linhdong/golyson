/** Đọc toạ độ và link Google Maps khách dán vào. Hàm thuần, không gọi mạng. */
export type LatLng = { lat: number; lng: number };

const NUMBER = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
const PAIR = new RegExp(String.raw`^\s*\(?\s*${NUMBER}\s*[,; ]\s*\+?${NUMBER}\s*\)?\s*$`);
const DMS = String.raw`(\d{1,3})°\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]\s*`;
const DMS_PAIR = new RegExp(String.raw`^\s*${DMS}([NS])[\s,]+${DMS}([EW])\s*$`, 'i');

function point(lat: number, lng: number): LatLng | null {
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

function degrees(d: string, m: string, s: string, side: string) {
  const value = Number(d) + Number(m) / 60 + Number(s) / 3600;
  return /[SW]/i.test(side) ? -value : value;
}

/** "15.3793, 109.0953" hoặc 15°22'45.5"N 109°05'43.3"E. */
export function parseCoordinates(text: string): LatLng | null {
  const decimal = PAIR.exec(text);
  if (decimal) return point(Number(decimal[1]), Number(decimal[2]));
  const dms = DMS_PAIR.exec(text);
  if (!dms) return null;
  const [, d1, m1, s1, side1, d2, m2, s2, side2] = dms as unknown as string[];
  return point(degrees(d1!, m1!, s1!, side1!), degrees(d2!, m2!, s2!, side2!));
}

export function toUrl(text: string): URL | null {
  const value = text.trim();
  if (!/^(https?:\/\/|(www\.|maps\.)?google\.|maps\.app\.goo\.gl\/|goo\.gl\/maps\/)/i.test(value)) {
    return null;
  }
  try {
    return new URL(/^https?:/i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
}

export function isGoogleMapsUrl(url: URL): boolean {
  const host = url.hostname.replace(/^www\./, '');
  if (/^maps\.google\.(com|com\.vn)$/.test(host)) return true;
  return /^google\.(com|com\.vn)$/.test(host) && url.pathname.startsWith('/maps');
}

export function isShortMapsUrl(url: URL): boolean {
  if (url.hostname === 'maps.app.goo.gl') return true;
  return url.hostname === 'goo.gl' && url.pathname.startsWith('/maps/');
}

/**
 * Toạ độ trong link Google Maps đầy đủ. Ưu tiên vị trí của địa điểm (`!3d…!4d…`), rồi tham số
 * tìm kiếm, cuối cùng mới tới tâm khung nhìn (`@…`), vì tâm khung có thể lệch khỏi địa điểm.
 */
export function coordinatesFromMapsUrl(url: URL): LatLng | null {
  if (!isGoogleMapsUrl(url)) return null;
  let path: string;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }

  const pins = [...path.matchAll(new RegExp(`!3d${NUMBER}!4d${NUMBER}`, 'g'))];
  const pin = pins.at(-1);
  if (pin) return point(Number(pin[1]), Number(pin[2]));

  for (const key of ['q', 'query', 'll', 'destination']) {
    const found = parseCoordinates((url.searchParams.get(key) ?? '').replace(/^loc:/, ''));
    if (found) return found;
  }
  const searched = /\/(?:search|place|dir\/[^/]*)\/([^/]+)/.exec(path);
  const inPath = searched && parseCoordinates(searched[1]!.replaceAll('+', ' '));
  if (inPath) return inPath;

  const center = new RegExp(`@${NUMBER},${NUMBER}`).exec(path);
  return center ? point(Number(center[1]), Number(center[2])) : null;
}
