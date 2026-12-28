'use client';

import { useState } from 'react';

import type { FerryRoute } from '@/lib/data/schema';

const vnDate = (day: string) => day.split('-').reverse().join('/');

/** Điện thoại xem từng chiều, màn hình rộng xem hai chiều cạnh nhau. */
export function FerrySchedule({ routes }: { routes: FerryRoute[] }) {
  const [active, setActive] = useState(routes[0]?.id);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 md:hidden">
        {routes.map((route) => (
          <button
            key={route.id}
            type="button"
            aria-pressed={active === route.id}
            onClick={() => setActive(route.id)}
            className="min-h-12 rounded-xl border border-link font-semibold aria-pressed:bg-selected"
          >
            {route.name}
          </button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {routes.map((route) => (
          <section
            key={route.id}
            aria-label={route.name}
            className={`rounded-2xl bg-white p-5 md:block ${active === route.id ? '' : 'hidden'}`}
          >
            <h2 className="text-xl font-semibold">{route.name}</h2>
            <ul>
              {route.trips.map((trip) => (
                <li
                  key={trip.id}
                  className="flex min-h-14 items-center justify-between border-b border-line"
                >
                  <span className="text-xl font-bold">{trip.time}</span>
                  <span className="text-sm text-muted">khoảng {route.durationMinutes} phút</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold text-warning">
              {route.verified ? 'Lịch tham khảo' : 'Giờ mẫu, không dùng để đặt vé'}. Cập nhật{' '}
              {vnDate(route.updatedAt)}, áp dụng {vnDate(route.validFrom)}–{vnDate(route.validTo)}.
              Tàu có thể ngừng khi biển động.
            </p>
            <p className="text-sm">Liên hệ cảng: {route.contact ?? 'chưa có số đã xác minh'}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
