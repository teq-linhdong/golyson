import type { FerryRoute, LodgingArea, Place, Routes } from '@/lib/data/schema';
import { dayCount, formatDay } from '@/lib/date/date';
import { AFTER_ARRIVAL, buildContext } from '@/lib/planner/context';
import { toMinutes, toTime } from '@/lib/planner/time';
import { roadDistances, travelMinutes, withNearbyRoads } from '@/lib/planner/travel';
import type { PlanContext } from '@/lib/planner/types';
import type { Trip } from '@/lib/trip/params';
import { checkStart, decodeLeave, decodePoint, startProblemLabels } from '@/lib/trip/start';

const PORT_AREA = 'cang-ly-son';

type Data = {
  ferries: FerryRoute[];
  areas: LodgingArea[];
  places: Place[];
  routes?: Routes;
};

export type TripStart = { name: string; lat: number; lng: number };

export type TripSetup = {
  context: PlanContext;
  notices: string[];
  /** Nơi khách ở, để hiện trên lịch và bản đồ. */
  start: TripStart;
  /** Giờ cập đảo ở ngày đầu. */
  arrival: number;
};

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
  let area = areas.find((item) => item.id === trip.stay);
  if (trip.stay && !area) notices.push('Khu lưu trú trong link không còn, đang tính từ cảng.');
  area ??= port;

  const portPoint = { ...port, id: `stay:${port.id}` };
  let stay = { ...area, id: `stay:${area.id}` };
  let roads = roadDistances(routes);
  // Link cũ không có `at` thì giữ nguyên cách tính cũ.
  let dropOff: number | undefined;
  const at = trip.at ? decodePoint(trip.at) : null;
  const problem = at && checkStart(at);
  if (problem) notices.push(`${startProblemLabels[problem]} Đang tính từ cảng.`);
  if (at && !problem) {
    stay = { id: 'stay:start', name: trip.atn || 'Chỗ bạn ở', ...at };
    const known = [
      ...places.flatMap(({ id, island, lat, lng }) =>
        island === 'lon' && lat !== undefined && lng !== undefined ? { id, lat, lng } : [],
      ),
      ...areas.map((item) => ({ ...item, id: `stay:${item.id}` })),
    ];
    roads = withNearbyRoads(stay, known, roads);
    dropOff = travelMinutes(portPoint, stay, roads);
  }

  const leaves = decodeLeave(trip.leave);
  const ready = arrival + AFTER_ARRIVAL + (dropOff ?? 0);
  if (leaves[0] !== undefined && leaves[0] < ready) {
    notices.push(
      `Ngày đầu chưa thể xuất phát lúc ${toTime(leaves[0])} vì tàu cập đảo muộn, đang tính từ ${toTime(ready)}.`,
    );
  }

  const context = buildContext({
    dayCount: dayCount(trip.from, trip.to),
    pace: trip.pace,
    stay,
    port: portPoint,
    arrival,
    departure: back,
    roads,
    leaves,
    dropOff,
    boats: {
      port: portPoint,
      dock: places.find((place) => place.island === 'be') ?? port,
      duration: route('dao-lon-dao-be').durationMinutes,
      toBe: route('dao-lon-dao-be').trips.map((item) => toMinutes(item.time)),
      fromBe: route('dao-be-dao-lon').trips.map((item) => toMinutes(item.time)),
    },
  });
  const [first] = context.days;
  if (context.days.length === 1 && first && first.start >= first.end) {
    notices.push(
      'Với hai chuyến tàu này thì không còn giờ tham quan. Hãy chọn tàu ra sớm hơn, tàu về muộn hơn, xuất phát sớm hơn hoặc thêm ngày.',
    );
  }
  return {
    context,
    notices,
    start: { name: stay.name, lat: stay.lat, lng: stay.lng },
    arrival,
  };
}
