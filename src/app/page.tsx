import { connection } from 'next/server';

import { geocoderUrl } from '@/config/geocoder';
import { mapStyleUrl } from '@/config/map';
import { TripForm } from '@/features/trip-form/components/trip-form';
import { VoyageScene } from '@/features/voyage/components/voyage-scene';
import { getFerries, getLodgingAreas } from '@/lib/data/content';
import { todayInVietnam } from '@/lib/date/date';
import { parseTrip, tripQuery } from '@/lib/trip/params';

export default async function HomePage({ searchParams }: PageProps<'/'>) {
  await connection(); // "Hôm nay" phải tính lúc có yêu cầu, không phải lúc build.
  // Nút "Đổi" ở trang lịch trình gửi lựa chọn cũ sang đây; tham số sai thì bỏ qua.
  const initial = parseTrip(await searchParams) ?? undefined;
  return (
    <div className="grid gap-6 px-4 py-6 md:grid-cols-[1fr_minmax(0,30rem)] md:gap-10 md:px-16 md:py-10">
      <div className="flex flex-col gap-4 text-header-ink">
        <h1 className="text-3xl leading-tight font-bold md:text-5xl">
          Đi Lý Sơn, chưa biết bắt đầu từ đâu?
        </h1>
        <p className="leading-relaxed">
          Chọn ngày và điều bạn thích, nhận lộ trình tham quan trên bản đồ.
        </p>
        <VoyageScene />
      </div>
      {/* Màn hình rộng: form bám theo khi cuộn; màn hình thấp thì tự cuộn bên trong. */}
      <div className="md:sticky md:top-20 md:max-h-[calc(100dvh-6rem)] md:self-start md:overflow-y-auto md:rounded-3xl">
        <TripForm
          key={initial ? tripQuery(initial) : ''}
          initial={initial}
          today={todayInVietnam(new Date())}
          ferries={getFerries().filter((route) => !route.id.startsWith('dao-'))}
          areas={getLodgingAreas()}
          geocoderUrl={geocoderUrl}
          mapStyle={mapStyleUrl}
        />
      </div>
    </div>
  );
}
