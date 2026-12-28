import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { PlaceDetails } from '@/features/places/components/place-details';
import type { Place } from '@/lib/data/schema';

afterEach(cleanup);

const place: Place = {
  id: 'thu',
  name: 'Địa điểm thử',
  island: 'lon',
  lat: 15.38,
  lng: 109.1,
  themes: ['bien'],
  popularity: 3,
  openHours: [{ from: '06:00', to: '18:00' }],
  durationMinutes: 30,
  summary: 'Tóm tắt',
  description: 'Mô tả chi tiết',
  services: [],
  thingsToTry: ['Ngắm biển'],
  images: [{ src: '/a.svg', alt: 'Ảnh thử', source: 'test' }],
  verified: false,
};

test('hiện thông tin và cảnh báo khi địa điểm chưa xác minh', () => {
  render(<PlaceDetails place={place} />);
  expect(screen.getByRole('heading', { name: 'Địa điểm thử' })).toBeDefined();
  expect(screen.getByText('Ngắm biển')).toBeDefined();
  expect(screen.getByText(/chưa xác minh/)).toBeDefined();
});

test('ẩn mục dịch vụ khi không có dịch vụ', () => {
  render(<PlaceDetails place={place} />);
  expect(screen.queryByText('Dịch vụ tại đây')).toBeNull();
});
