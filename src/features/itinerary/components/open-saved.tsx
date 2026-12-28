'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { loadTrip } from '@/lib/trip/storage';

const subscribe = () => () => {};

/** Vào /lich-trinh không kèm link thì mở lại lịch gần nhất. */
export function OpenSaved() {
  const router = useRouter();
  // undefined: đang ở server hoặc chưa đọc được; null: chưa có lịch nào.
  const saved = useSyncExternalStore(subscribe, loadTrip, () => undefined);

  useEffect(() => {
    if (saved) router.replace(`/lich-trinh?${saved}`);
  }, [saved, router]);

  if (saved !== null) return <p className="p-6">Đang mở lịch trình…</p>;
  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Bạn chưa có lịch trình</h1>
      <Link href="/" className="mt-3 inline-block py-3 text-link underline">
        Chọn ngày để tạo lịch
      </Link>
    </div>
  );
}
