import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { TripForm } from '@/features/trip-form/components/trip-form';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
afterEach(() => {
  cleanup();
  push.mockClear();
});

const areas = [{ id: 'cang-ly-son', name: 'Cảng', lat: 15.38, lng: 109.1 }];

test('đổi ngày đi sau ngày về thì ngày về đi theo, rồi gửi đúng link', async () => {
  render(
    <TripForm
      today="2027-01-10"
      ferries={[]}
      areas={areas}
      geocoderUrl="https://geo.test/api/"
      mapStyle=""
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: /Ngày đi/ }));
  fireEvent.click(screen.getByRole('button', { name: /ngày 20 tháng 01 năm 2027/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Biển, lặn ngắm' }));
  await enterStart('15.38, 109.12');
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
  at: '15.38,109.12',
  atn: 'Nhà trọ',
};

function submitted() {
  fireEvent.click(screen.getByRole('button', { name: 'Tạo lịch trình' }));
  return new URL(push.mock.calls.at(-1)?.[0] as string, 'http://x').searchParams;
}

test('mở lại từ lịch đã tạo thì giữ ngày, chủ đề và nhịp đi', () => {
  render(
    <TripForm
      today="2027-01-10"
      ferries={[]}
      areas={areas}
      geocoderUrl="https://geo.test/api/"
      mapStyle=""
      initial={initial}
    />,
  );
  const query = submitted();
  expect(query.get('from')).toBe('2027-01-20');
  expect(query.get('to')).toBe('2027-01-22');
  expect(query.get('themes')).toBe('bien');
  expect(query.get('pace')).toBe('kin');
});

test('ngày đi trong lịch cũ đã qua thì dùng ngày mặc định', () => {
  render(
    <TripForm
      today="2027-02-01"
      ferries={[]}
      areas={areas}
      geocoderUrl="https://geo.test/api/"
      mapStyle=""
      initial={initial}
    />,
  );
  const query = submitted();
  expect(query.get('from')).toBe('2027-02-02');
  expect(query.get('to')).toBe('2027-02-04');
});

test('mở lịch thì tô các ngày từ ngày đi đến ngày về', () => {
  render(
    <TripForm
      today="2027-01-10"
      ferries={[]}
      areas={areas}
      geocoderUrl="https://geo.test/api/"
      mapStyle=""
      initial={initial}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: /Ngày về/ }));
  const marked = (day: number) =>
    screen.getByRole('button', { name: new RegExp(`ngày ${day} tháng 01 năm 2027`) }).closest('td')!
      .className;
  for (const day of [20, 21, 22]) expect(marked(day)).toContain('bg-selected');
  expect(marked(23)).not.toContain('bg-selected');
});

async function enterStart(text: string) {
  fireEvent.change(screen.getByLabelText('Điểm xuất phát (nơi bạn lưu trú trên đảo)'), {
    target: { value: text },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Tìm' }));
  await screen.findByText(/Đã chọn:|không ở Lý Sơn/);
}

function renderForm() {
  render(
    <TripForm
      today="2027-01-10"
      ferries={[]}
      areas={areas}
      geocoderUrl="https://geo.test/api/"
      mapStyle=""
    />,
  );
}

test('chưa chọn điểm xuất phát thì không tạo lịch', () => {
  renderForm();
  fireEvent.click(screen.getByRole('button', { name: 'Tạo lịch trình' }));
  expect(screen.getByRole('alert').textContent).toContain('Hãy chọn điểm xuất phát');
  expect(push).not.toHaveBeenCalled();
});

test('vị trí ngoài Lý Sơn thì không nhận', async () => {
  renderForm();
  await enterStart('21.02, 105.85');
  expect(screen.getByRole('alert').textContent).toContain('không ở Lý Sơn');
});

test('gửi điểm xuất phát và giờ của từng ngày trong link', async () => {
  renderForm();
  await enterStart('https://www.google.com/maps/@15.38,109.12,17z');
  fireEvent.change(screen.getByLabelText('T3 12/01'), { target: { value: '07:30' } });
  const query = submitted();
  expect(query.get('v')).toBe('3');
  expect(query.get('at')).toBe('15.38,109.12');
  expect(query.get('leave')).toBe(',07:30,');
});
