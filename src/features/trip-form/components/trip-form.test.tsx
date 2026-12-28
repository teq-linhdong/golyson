import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { TripForm } from '@/features/trip-form/components/trip-form';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
afterEach(cleanup);

test('đổi ngày đi sau ngày về thì ngày về đi theo, rồi gửi đúng link', () => {
  render(<TripForm today="2027-01-10" ferries={[]} areas={[]} />);
  fireEvent.click(screen.getByRole('button', { name: /Ngày đi/ }));
  fireEvent.click(screen.getByRole('button', { name: /ngày 20 tháng 01 năm 2027/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Biển, lặn ngắm' }));
  fireEvent.click(screen.getByRole('button', { name: 'Tạo lịch trình' }));

  const url = new URL(push.mock.calls[0]?.[0] as string, 'http://x');
  expect(url.searchParams.get('from')).toBe('2027-01-20');
  expect(url.searchParams.get('to')).toBe('2027-01-20');
  expect(url.searchParams.get('themes')).toBe('bien');
});

const initial = {
  v: '1' as const,
  from: '2027-01-20',
  to: '2027-01-22',
  themes: ['bien' as const],
  pace: 'kin' as const,
};

function submitted() {
  fireEvent.click(screen.getByRole('button', { name: 'Tạo lịch trình' }));
  return new URL(push.mock.calls.at(-1)?.[0] as string, 'http://x').searchParams;
}

test('mở lại từ lịch đã tạo thì giữ ngày, chủ đề và nhịp đi', () => {
  render(<TripForm today="2027-01-10" ferries={[]} areas={[]} initial={initial} />);
  const query = submitted();
  expect(query.get('from')).toBe('2027-01-20');
  expect(query.get('to')).toBe('2027-01-22');
  expect(query.get('themes')).toBe('bien');
  expect(query.get('pace')).toBe('kin');
});

test('ngày đi trong lịch cũ đã qua thì dùng ngày mặc định', () => {
  render(<TripForm today="2027-02-01" ferries={[]} areas={[]} initial={initial} />);
  const query = submitted();
  expect(query.get('from')).toBe('2027-02-02');
  expect(query.get('to')).toBe('2027-02-04');
});

test('mở lịch thì tô các ngày từ ngày đi đến ngày về', () => {
  render(<TripForm today="2027-01-10" ferries={[]} areas={[]} initial={initial} />);
  fireEvent.click(screen.getByRole('button', { name: /Ngày về/ }));
  const marked = (day: number) =>
    screen.getByRole('button', { name: new RegExp(`ngày ${day} tháng 01 năm 2027`) }).closest('td')!
      .className;
  for (const day of [20, 21, 22]) expect(marked(day)).toContain('bg-selected');
  expect(marked(23)).not.toContain('bg-selected');
});
