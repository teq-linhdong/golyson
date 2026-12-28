'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { addDays, dayCount, formatDay } from '@/lib/date/date';
import { parseTrip, tripQuery } from '@/lib/trip/params';
import { addStop, decodePlan, encodePlan } from '@/lib/trip/plan';
import { loadTrip, saveTrip } from '@/lib/trip/storage';

const subscribe = () => () => {};
const button =
  'flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 font-bold text-primary-ink';

export function AddToTrip({ placeId, knownIds }: { placeId: string; knownIds: string[] }) {
  const router = useRouter();
  const saved = useSyncExternalStore(subscribe, loadTrip, () => undefined);
  if (saved === undefined) return null;

  const trip = saved ? parseTrip(Object.fromEntries(new URLSearchParams(saved))) : null;
  const length = trip ? dayCount(trip.from, trip.to) : 0;
  const plan = trip?.plan === undefined ? null : decodePlan(trip.plan, length, knownIds);

  if (!trip || !plan) {
    return (
      <Link href="/" className={button}>
        Tạo lịch trình để thêm nơi này
      </Link>
    );
  }
  if (plan.days.some((day) => day.includes(placeId))) return null;

  function add(day: number) {
    if (!trip || !plan) return;
    const query = tripQuery({ ...trip, plan: encodePlan(addStop(plan.days, day, placeId)) });
    saveTrip(query);
    router.push(`/lich-trinh?${query}`);
  }

  return (
    <div className="flex flex-col gap-1">
      <Select value="" onValueChange={(day) => add(Number(day))}>
        <SelectTrigger aria-label="Thêm vào lịch trình" className="border-link">
          <SelectValue placeholder="+ Thêm vào lịch trình" />
        </SelectTrigger>
        <SelectContent>
          {plan.days.map((_, day) => (
            <SelectItem key={day} value={String(day)}>
              {formatDay(addDays(trip.from, day))}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
