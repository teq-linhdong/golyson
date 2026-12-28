import { connection } from 'next/server';

import { TripForm } from '@/features/trip-form/components/trip-form';
import { getFerries, getLodgingAreas } from '@/lib/data/content';
import { todayInVietnam } from '@/lib/date/date';
import { parseTrip, tripQuery } from '@/lib/trip/params';

export default async function HomePage({ searchParams }: PageProps<'/'>) {
  await connection(); // "Hôm nay" phải tính lúc có yêu cầu, không phải lúc build.
  // Nút "Đổi" ở trang lịch trình gửi lựa chọn cũ sang đây; tham số sai thì bỏ qua.
  const initial = parseTrip(await searchParams) ?? undefined;
  return (
    <div className="grid gap-6 bg-header px-4 py-6 md:grid-cols-[1fr_minmax(0,30rem)] md:gap-10 md:px-16 md:py-10">
      <div className="flex flex-col gap-4 text-header-ink">
        <h1 className="text-3xl leading-tight font-bold md:text-5xl">
          Đi Lý Sơn, chưa biết bắt đầu từ đâu?
        </h1>
        <p className="leading-relaxed">
          Chọn ngày và điều bạn thích, nhận lộ trình tham quan trên bản đồ.
        </p>
        <svg viewBox="0 0 350 110" className="w-full" aria-hidden="true">
          <path
            d="M10 100 70 58l30 8 44-44 18 14 20-10 52 48 46-10 62 36Z"
            className="fill-link/70"
          />
          <circle cx="290" cy="30" r="18" className="fill-sun" />
          <rect y="98" width="350" height="12" className="fill-selected" />
        </svg>
      </div>
      <TripForm
        key={initial ? tripQuery(initial) : ''}
        initial={initial}
        today={todayInVietnam(new Date())}
        ferries={getFerries().filter((route) => !route.id.startsWith('dao-'))}
        areas={getLodgingAreas()}
      />
    </div>
  );
}
