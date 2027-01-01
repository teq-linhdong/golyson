import { describe, expect, it } from 'vitest';

import {
  coordinatesFromMapsUrl,
  isShortMapsUrl,
  parseCoordinates,
  toUrl,
} from '@/lib/geo/parse-location';

describe('toạ độ dán vào', () => {
  it.each([
    ['15.3793, 109.0953'],
    ['15.3793 109.0953'],
    [' (15.3793,109.0953) '],
    ['15°22\'45.48"N 109°05\'43.08"E'],
  ])('đọc được %s', (text) => {
    const point = parseCoordinates(text)!;
    expect(point.lat).toBeCloseTo(15.3793, 4);
    expect(point.lng).toBeCloseTo(109.0953, 4);
  });

  it.each([['Homestay Biển Xanh'], ['95, 109'], ['12 Lý Sơn 3']])('bỏ qua %s', (text) => {
    expect(parseCoordinates(text)).toBeNull();
  });
});

describe('link Google Maps', () => {
  const read = (text: string) => coordinatesFromMapsUrl(toUrl(text)!);
  const expected = { lat: 15.3793, lng: 109.0953 };

  it.each([
    'https://www.google.com/maps/place/A/@15.1,109.9,17z/data=!3m1!4b1!3d15.3793!4d109.0953',
    'https://maps.google.com/?q=15.3793,109.0953',
    'https://www.google.com/maps/search/?api=1&query=15.3793%2C109.0953',
    'https://www.google.com/maps/search/15.3793,+109.0953',
    'www.google.com.vn/maps/@15.3793,109.0953,15z',
  ])('lấy được toạ độ từ %s', (link) => {
    expect(read(link)).toEqual(expected);
  });

  it.each([
    'https://example.com/maps/@15.3793,109.0953',
    'https://www.google.com.evil.test/maps/@15.3793,109.0953',
    'https://maps.google.com/?q=Homestay&ftid=0x1:0x2',
  ])('không đọc %s', (link) => {
    expect(read(link)).toBeNull();
  });

  it('nhận ra link rút gọn', () => {
    expect(isShortMapsUrl(toUrl('maps.app.goo.gl/abc')!)).toBe(true);
    expect(isShortMapsUrl(toUrl('https://goo.gl/maps/abc')!)).toBe(true);
    expect(isShortMapsUrl(toUrl('https://goo.gl/abc')!)).toBe(false);
  });
});
