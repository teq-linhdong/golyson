import type { FerryRoute, LodgingArea, Place, Routes } from '@/lib/data/schema';
import { dayCount, formatDay } from '@/lib/date/date';
import { buildContext } from '@/lib/planner/context';
import { toMinutes } from '@/lib/planner/time';
import { roadDistances } from '@/lib/planner/travel';
import type { PlanContext } from '@/lib/planner/types';
import type { Trip } from '@/lib/trip/params';

const PORT_AREA = 'cang-ly-son';

type Data = {
  ferries: FerryRoute[];
  areas: LodgingArea[];
  places: Place[];
  routes?: Routes;
};

export type TripSetup = { context: PlanContext; notices: string[] };

/** Ghép lựa chọn của khách với dữ liệu tàu và khu ở thành đầu vào cho bộ xếp lịch. */
export function setupTrip(trip: Trip, { ferries, areas, places, routes = {} }: Data): TripSetup {
  const notices: string[] = [];
  const route = (id: FerryRoute['id']) => {
    const found = ferries.find((item) => item.id === id);
    if (!found) throw new Error(`Thiếu lịch tàu ${id}`);
    return found;
  };

  function pick(id: FerryRoute['id'], wanted: string | undefined, fallback: 'first' | 'last') {
    const { trips, name, validFrom, validTo } = route(id);
    const day = id === 'sa-ky-ly-son' ? trip.from : trip.to;
    if (day < validFrom || day > validTo) {
      notices.push(`Chưa có lịch tàu ${name} cho ${formatDay(day)}, đang dùng lịch gần nhất.`);
    }
    const chosen = trips.find((item) => item.id === wanted);
    const used = chosen ?? (fallback === 'first' ? trips[0] : trips.at(-1));
    if (!used) throw new Error(`Lịch tàu ${id} không có chuyến`);
    if (wanted && !chosen) {
      notices.push(`Chuyến ${name} trong link không còn, đang tính theo chuyến ${used.time}.`);
    }
    return toMinutes(used.time);
  }

  const out = pick('sa-ky-ly-son', trip.out, 'first');
  const back = pick('ly-son-sa-ky', trip.back, 'last');
  const arrival = out + route('sa-ky-ly-son').durationMinutes;

  const port = areas.find((area) => area.id === PORT_AREA) ?? areas[0];
  if (!port) throw new Error('Thiếu khu lưu trú');
  let stay = areas.find((area) => area.id === trip.stay);
  if (trip.stay && !stay) notices.push('Khu lưu trú trong link không còn, đang tính từ cảng.');
  stay ??= port;

  const context = buildContext({
    dayCount: dayCount(trip.from, trip.to),
    pace: trip.pace,
    stay: { ...stay, id: `stay:${stay.id}` },
    port: { ...port, id: `stay:${port.id}` },
    arrival,
    departure: back,
    roads: roadDistances(routes),
    boats: {
      port: { ...port, id: `stay:${port.id}` },
      dock: places.find((place) => place.island === 'be') ?? port,
      duration: route('dao-lon-dao-be').durationMinutes,
      toBe: route('dao-lon-dao-be').trips.map((item) => toMinutes(item.time)),
      fromBe: route('dao-be-dao-lon').trips.map((item) => toMinutes(item.time)),
    },
  });
  const [first] = context.days;
  if (context.days.length === 1 && first && first.start >= first.end) {
    notices.push(
      'Với hai chuyến tàu này thì không còn giờ tham quan. Hãy chọn tàu ra sớm hơn, tàu về muộn hơn, hoặc thêm ngày.',
    );
  }
  return { context, notices };
}
