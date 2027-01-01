'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CustomPlaceForm,
  type CustomDraft,
} from '@/features/itinerary/components/custom-place-form';
import { ShareButton } from '@/features/itinerary/components/share-button';
import { StopList, warningLabels } from '@/features/itinerary/components/stop-list';
import { dayPath } from '@/features/itinerary/route-line';
import { roundCoordinate } from '@/lib/geo/search-places';
import { useCustomRoutes } from '@/features/itinerary/use-custom-routes';
import type { Routes } from '@/lib/data/schema';
import { findConflict, type BusySlot } from '@/lib/planner/custom';
import { generatePlan } from '@/lib/planner/generate';
import { scheduleDay } from '@/lib/planner/schedule';
import { toMinutes, toTime } from '@/lib/planner/time';
import type { PlanContext, PlanPlace } from '@/lib/planner/types';
import { MAX_CUSTOM, decodeCustom, encodeCustom, type CustomPlace } from '@/lib/trip/custom';
import { tripQuery, type Trip } from '@/lib/trip/params';
import type { TripStart } from '@/lib/trip/setup';
import { addStop, decodePlan, encodePlan, moveStop, removeStop } from '@/lib/trip/plan';
import { saveTrip } from '@/lib/trip/storage';

const ItineraryMap = dynamic(
  () => import('@/features/itinerary/components/itinerary-map').then((m) => m.ItineraryMap),
  {
    ssr: false,
    loading: () => <p className="p-4">Đang tải bản đồ…</p>,
  },
);

type Props = {
  trip: Trip;
  context: PlanContext;
  start: TripStart;
  /** Giờ cập đảo ở ngày đầu. */
  arrival: number;
  places: (PlanPlace & { image: string })[];
  labels: string[];
  weather: { short: string; detail: string }[];
  notices: string[];
  mapStyle: string;
  geocoderUrl: string;
  routerUrl: string;
  routes: Routes;
  summary: string;
  /** Nội dung chi tiết đã render sẵn ở server, theo id địa điểm. */
  details: Record<string, ReactNode>;
};

export function ItineraryView(props: Props) {
  const { trip, context, places, labels, weather, notices, mapStyle, summary, details, routes } =
    props;
  const [dayIndex, setDayIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  /** `index` là null khi đang thêm mới. */
  const [form, setForm] = useState<{ index: number | null; draft: CustomDraft } | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const mapBox = useRef<HTMLDivElement>(null);
  const formBox = useRef<HTMLDivElement>(null);

  // URL là nguồn duy nhất của lịch: sửa lịch là sửa URL, quay lại trang vẫn đúng.
  const searchParams = useSearchParams();
  const planParam = searchParams.get('plan') ?? trip.plan ?? '';
  // Xoá hết mục tự thêm thì URL không còn `mine`, nên không lấy lại từ `trip`.
  const mineParam = searchParams.get('mine') ?? '';
  const mine = useMemo(() => decodeCustom(mineParam, labels.length), [mineParam, labels.length]);
  const byId = useMemo(() => new Map(places.map((place) => [place.id, place])), [places]);
  const decoded = useMemo(
    () => decodePlan(planParam, labels.length, [...byId.keys()]),
    [planParam, labels.length, byId],
  );
  const days = useMemo(() => decoded?.days ?? labels.map(() => []), [decoded, labels]);

  const view = useMemo(() => {
    const hours = context.days[dayIndex];
    const list = (days[dayIndex] ?? []).flatMap((id) => byId.get(id) ?? []);
    const schedule = hours && scheduleDay(hours, list, context);
    return {
      // Giờ và cảnh báo lấy từ lịch, tên và toạ độ lấy từ địa điểm.
      stops: (schedule?.stops ?? []).map((stop, index) => ({ ...list[index]!, ...stop })),
      warnings: schedule?.warnings ?? [],
      returnBoat: schedule?.returnBoat,
    };
  }, [context, days, dayIndex, byId]);
  const mapStops = useMemo(
    () => view.stops.map(({ id, name, lat, lng, image }) => ({ id, name, lat, lng, image })),
    [view],
  );

  // Link có điểm xuất phát riêng: ngày đầu ghé đó trước, và hiện nó trên bản đồ.
  const hasOwnStart = context.days[0]?.from.id === 'stay:start';
  const leaveAt = toTime(context.days[dayIndex]?.start ?? 0);
  const departure =
    dayIndex > 0
      ? `Xuất phát từ ${props.start.name} lúc ${leaveAt}`
      : hasOwnStart
        ? `Tàu cập đảo ${toTime(props.arrival)}, về ${props.start.name} cất đồ. Đi tham quan từ ${leaveAt}`
        : `Xuất phát từ cảng lúc ${leaveAt}`;

  const dayItems = mine.items
    .map((item, index) => ({ ...item, index }))
    .filter((item) => item.day === dayIndex);

  /** Giờ đã có lịch trong ngày đang xem, trừ mục `skip`. */
  const busyExcept = (skip: number | null): BusySlot[] => [
    ...view.stops.map(({ name, start, end }) => ({ label: name, start, end })),
    ...dayItems
      .filter((item) => item.index !== skip)
      .map((item) => ({
        label: item.name,
        start: toMinutes(item.start),
        end: toMinutes(item.end),
      })),
  ];

  // Đổi thứ tự hay xếp lại có thể đè lên mục tự thêm: cảnh báo, không chặn.
  const customItems = dayItems.map((item) => {
    const slot = { start: toMinutes(item.start), end: toMinutes(item.end) };
    return { ...item, conflict: findConflict(slot, busyExcept(item.index))?.label };
  });

  const mapCustom = useMemo(
    () =>
      mine.items.flatMap((item, index) =>
        item.day === dayIndex && item.point
          ? { key: String(index), name: item.name, ...item.point }
          : [],
      ),
    [mine, dayIndex],
  );

  // Đường nối theo thứ tự trong danh sách, gồm cả nơi tự thêm đã ghim.
  const path = useMemo(
    () =>
      dayPath(
        view.stops,
        mine.items
          .filter((item) => item.day === dayIndex)
          .map((item) => ({ start: toMinutes(item.start), point: item.point })),
        { ...context.boats.port, id: context.boats.port.id ?? 'port' },
      ),
    [view, mine, dayIndex, context],
  );
  const lineRoutes = useCustomRoutes(path, routes, props.routerUrl);

  const query = tripQuery({ ...trip, plan: encodePlan(days), mine: encodeCustom(mine.items) });
  useEffect(() => saveTrip(query), [query]);

  // Đọc lịch mới nhất từ URL: giao diện có thể chưa kịp vẽ lại sau lần sửa trước.
  function write(edit: {
    plan?: (current: string[][]) => string[][];
    custom?: (current: CustomPlace[]) => CustomPlace[];
  }) {
    const latest = new URLSearchParams(window.location.search);
    const plan = latest.get('plan');
    const current = plan === null ? null : decodePlan(plan, labels.length, [...byId.keys()]);
    const items = decodeCustom(latest.get('mine') ?? '', labels.length).items;
    const next = tripQuery({
      ...trip,
      plan: encodePlan(edit.plan?.(current?.days ?? days) ?? current?.days ?? days),
      mine: encodeCustom(edit.custom?.(items) ?? items),
    });
    window.history.replaceState(null, '', `?${next}`);
    setSelectedId(null);
  }

  const change = (plan: (current: string[][]) => string[][]) => write({ plan });

  function closeForm() {
    setForm(null);
    setIsPicking(false);
  }

  function handlePickingToggle(shouldPick: boolean) {
    setIsPicking(shouldPick);
    setSelectedId(null);
    // Điện thoại: bản đồ nằm trên, có thể đã cuộn khỏi màn hình.
    if (shouldPick) mapBox.current?.scrollIntoView?.({ block: 'nearest' });
  }

  function saveCustom() {
    if (!form) return;
    const { index, draft } = form;
    const item = { ...draft, name: draft.name.trim(), note: draft.note.trim(), day: dayIndex };
    write({
      custom: (items) =>
        index === null ? [...items, item] : items.map((old, i) => (i === index ? item : old)),
    });
    closeForm();
  }

  function selectDay(index: number) {
    setDayIndex(index);
    setSelectedId(null);
    setIsConfirming(false);
    closeForm();
  }

  const unused = places.filter((place) => !days.some((ids) => ids.includes(place.id)));
  const allNotices = [
    ...notices,
    ...(decoded?.dropped ? [`Đã bỏ ${decoded.dropped} địa điểm không còn trong dữ liệu.`] : []),
    ...(mine.dropped ? [`Đã bỏ ${mine.dropped} mục tự thêm không đọc được trong link.`] : []),
  ];

  return (
    <div className="flex flex-col md:flex-row-reverse">
      <div ref={mapBox} className="relative h-[45dvh] md:h-[calc(100dvh-4rem)] md:flex-1">
        <ItineraryMap
          stops={mapStops}
          start={hasOwnStart ? props.start : undefined}
          custom={mapCustom}
          isPicking={isPicking}
          picked={form?.draft.point}
          onPick={({ lat, lng }) => {
            setForm(
              (current) =>
                current && {
                  ...current,
                  draft: {
                    ...current.draft,
                    point: { lat: roundCoordinate(lat), lng: roundCoordinate(lng) },
                  },
                },
            );
            setIsPicking(false);
            formBox.current?.scrollIntoView?.({ block: 'nearest' });
          }}
          path={path}
          routes={lineRoutes}
          mapStyle={mapStyle}
          selectedId={selectedId}
          onSelect={(id) => !isPicking && setSelectedId(id)}
        />
        {selectedId && (
          <>
            {/* Điện thoại: khung chi tiết là modal, phủ mờ phần dưới; bấm ra ngoài thì đóng. */}
            <div
              data-testid="details-overlay"
              aria-hidden
              onClick={() => setSelectedId(null)}
              className="fixed inset-0 z-50 bg-black/50 md:hidden"
            />
            <section
              data-bottom-sheet
              aria-label="Chi tiết địa điểm"
              onKeyDown={(event) => event.key === 'Escape' && setSelectedId(null)}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[70dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-card p-4 shadow-2xl md:absolute md:inset-x-auto md:z-10 md:top-3 md:right-3 md:bottom-10 md:max-h-none md:w-80 md:rounded-2xl"
            >
              <div className="mb-2 flex justify-between gap-3">
                <Link href={`/dia-diem/${selectedId}`} className="py-2 text-link underline">
                  Xem đầy đủ
                </Link>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setSelectedId(null)}
                  className="min-h-11 px-2 text-link"
                >
                  Đóng
                </button>
              </div>
              {details[selectedId]}
            </section>
          </>
        )}
      </div>
      <div className="flex flex-col gap-3 p-4 md:h-[calc(100dvh-4rem)] md:w-[26rem] md:overflow-y-auto">
        <p className="text-sm text-muted">
          {summary} ·{' '}
          <Link
            href={`/?${tripQuery({ ...trip, plan: undefined, mine: undefined })}`}
            className="text-link underline"
          >
            Đổi
          </Link>
        </p>
        {allNotices.map((notice) => (
          <p key={notice} className="rounded-lg bg-highlight p-2 text-sm text-warning">
            {notice}
          </p>
        ))}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">
          {labels.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === dayIndex}
              onClick={() => selectDay(index)}
              className="min-h-15 rounded-xl border border-line bg-card p-2 aria-pressed:bg-selected aria-pressed:text-selected-ink"
            >
              <span className="block text-sm font-semibold">{label}</span>
              <span className="text-xs">{weather[index]?.short ?? '—'}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">{weather[dayIndex]?.detail}</p>
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            aria-pressed={isEditing}
            onClick={() => {
              setIsEditing(!isEditing);
              setIsConfirming(false);
              closeForm();
            }}
            className="min-h-11 rounded-xl border border-link px-4 aria-pressed:bg-selected"
          >
            {isEditing ? 'Xong' : 'Sửa lịch'}
          </button>
          <ShareButton />
        </div>
        {view.warnings.map((warning) => (
          <p key={warning} className="text-sm font-semibold text-warning">
            {warningLabels[warning]}
          </p>
        ))}
        {view.stops.length === 0 && dayItems.length === 0 && (
          <p>Ngày này chưa có địa điểm. Bấm “Sửa lịch” để thêm, hoặc đổi giờ tàu và số ngày.</p>
        )}
        {view.stops.length > 0 && <p className="text-sm font-semibold">{departure}</p>}
        <StopList
          stops={view.stops}
          custom={customItems}
          onEditCustom={(index) => {
            const item = mine.items[index];
            if (!item) return;
            const { start, end, name, note, point } = item;
            setIsPicking(false);
            setForm({ index, draft: { start, end, name, note, point } });
          }}
          onRemoveCustom={(index) => {
            write({ custom: (items) => items.filter((_, i) => i !== index) });
            closeForm();
          }}
          dayLabels={labels}
          day={dayIndex}
          isEditing={isEditing}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onMove={(id, delta) =>
            change((current) =>
              moveStop(current, dayIndex, current[dayIndex]?.indexOf(id) ?? -1, delta),
            )
          }
          onMoveDay={(id, day) => change((current) => addStop(current, day, id))}
          onRemove={(id) => change((current) => removeStop(current, id))}
        />
        {view.returnBoat !== undefined && (
          <p className="pl-3 text-xs font-semibold text-link">
            Tàu về Đảo Lớn lúc {toTime(view.returnBoat)}
          </p>
        )}
        {isEditing && (
          <div ref={formBox} className="flex flex-col gap-2">
            {form ? (
              <CustomPlaceForm
                key={form.index ?? 'new'}
                title={form.index === null ? 'Thêm nơi của bạn' : 'Sửa nơi của bạn'}
                draft={form.draft}
                busy={busyExcept(form.index)}
                geocoderUrl={props.geocoderUrl}
                isPicking={isPicking}
                onChange={(draft) => setForm({ ...form, draft })}
                onPick={handlePickingToggle}
                onSave={saveCustom}
                onCancel={closeForm}
              />
            ) : mine.items.length < MAX_CUSTOM ? (
              <button
                type="button"
                onClick={() =>
                  setForm({ index: null, draft: { name: '', note: '', start: '', end: '' } })
                }
                className="min-h-11 rounded-xl border border-link px-4"
              >
                + Thêm nơi của bạn
              </button>
            ) : (
              <p className="text-sm text-muted">Đã đủ {MAX_CUSTOM} nơi tự thêm cho chuyến này.</p>
            )}
            {unused.length > 0 && (
              <Select
                value=""
                onValueChange={(id) => change((current) => addStop(current, dayIndex, id))}
              >
                <SelectTrigger aria-label="Thêm địa điểm" className="border-link">
                  <SelectValue placeholder="+ Thêm địa điểm" />
                </SelectTrigger>
                <SelectContent>
                  {unused.map((place) => (
                    <SelectItem key={place.id} value={place.id}>
                      {place.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {isConfirming ? (
              <div className="rounded-xl bg-highlight p-3 text-sm">
                <p>
                  Xếp lại sẽ mất các chỉnh sửa của bạn ở mọi ngày. Nơi bạn tự thêm được giữ nguyên.
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      change(() => generatePlan(places, trip.themes, context));
                      setIsConfirming(false);
                    }}
                    className="min-h-11 rounded-lg bg-primary px-4 font-bold text-primary-ink"
                  >
                    Đồng ý xếp lại
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConfirming(false)}
                    className="min-h-11 rounded-lg border border-link bg-card px-4"
                  >
                    Giữ nguyên
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsConfirming(true)}
                className="min-h-11 rounded-xl border border-link px-4"
              >
                Xếp lại tự động
              </button>
            )}
          </div>
        )}
        <p className="text-xs text-muted">
          Giờ đến là ước tính. Địa điểm và giờ tàu là dữ liệu mẫu, chưa xác minh. Thời tiết:{' '}
          <a href="https://open-meteo.com/" className="underline">
            Open-Meteo.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
