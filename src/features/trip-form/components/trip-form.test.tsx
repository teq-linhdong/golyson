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
