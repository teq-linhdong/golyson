'use client';

import 'react-day-picker/style.css';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import { DayPicker } from 'react-day-picker';
import { vi } from 'react-day-picker/locale';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DEFAULT_START_NAME, StartPicker } from '@/features/trip-form/components/start-picker';
import type { FerryRoute, LodgingArea } from '@/lib/data/schema';
import { addDays, dayCount, formatDay, fromCalendarDate, toCalendarDate } from '@/lib/date/date';
import { MAX_DAYS, paceLabels, themeLabels, tripQuery, type Trip } from '@/lib/trip/params';
import type { TripStart } from '@/lib/trip/setup';
import {
  EARLIEST_LEAVE,
  LATEST_LEAVE,
  decodePoint,
  encodeLeave,
  encodePoint,
  isLeaveTime,
} from '@/lib/trip/start';

type Props = {
  today: string;
  ferries: FerryRoute[];
  areas: LodgingArea[];
  geocoderUrl: string;
  mapStyle: string;
  /** Lựa chọn của lịch đã tạo, khi khách bấm "Đổi". */
  initial?: Trip;
};

const chip =
  'min-h-11 rounded-full border border-link text-sm aria-pressed:bg-selected aria-pressed:text-selected-ink';
const field = 'min-h-12 rounded-xl border border-line bg-card px-3 font-normal';

/** Lịch cũ dùng khu lưu trú thì lấy luôn khu đó làm điểm xuất phát. */
function initialStart(initial: Trip | undefined, areas: LodgingArea[]): TripStart | null {
  const point = initial?.at ? decodePoint(initial.at) : null;
  if (point) return { name: initial?.atn || DEFAULT_START_NAME, ...point };
  const area = areas.find((item) => item.id === initial?.stay);
  return area ? { name: area.name, lat: area.lat, lng: area.lng } : null;
}

export function TripForm({ today, ferries, areas, geocoderUrl, mapStyle, initial }: Props) {
  const router = useRouter();
  // Lịch cũ có ngày đã qua thì chọn lại ngày, các lựa chọn khác vẫn giữ.
  const dates = initial && initial.from >= today ? initial : undefined;
  const [from, setFrom] = useState(() => dates?.from ?? addDays(today, 1));
  const [to, setTo] = useState(() => dates?.to ?? addDays(today, 3));
  const [open, setOpen] = useState<'from' | 'to' | null>(null);
  const [themes, setThemes] = useState<Trip['themes']>(initial?.themes ?? []);
  const [pace, setPace] = useState<Trip['pace']>(initial?.pace ?? 'vua');
  const [start, setStart] = useState(() => initialStart(initial, areas));
  const [startError, setStartError] = useState('');
  const [leaveError, setLeaveError] = useState('');
  // Giữ theo ngày, để đổi khoảng ngày không làm giờ đã nhập chạy sang ngày khác.
  const [leaves, setLeaves] = useState<Record<string, string>>(() => {
    const times = dates?.leave?.split(',') ?? [];
    return Object.fromEntries(times.map((time, i) => [addDays(dates!.from, i), time]));
  });
  const days = Array.from({ length: dayCount(from, to) }, (_, i) => addDays(from, i));

  const lastDay = (start: string) => addDays(start, MAX_DAYS - 1);

  function pick(date: Date | undefined) {
    if (!date) return;
    const day = fromCalendarDate(date);
    if (open === 'from') {
      setFrom(day);
      // Giữ ngày về hợp lệ: không trước ngày đi, không quá số ngày tối đa.
      if (to < day) setTo(day);
      else if (to > lastDay(day)) setTo(lastDay(day));
    } else {
      setTo(day);
    }
    setOpen(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!start) {
      setStartError('Hãy chọn điểm xuất phát: bấm Tìm rồi chọn vị trí, hoặc đặt pin.');
      document.getElementById('start')?.focus();
      return;
    }
    const times = days.map((day) => leaves[day] ?? '');
    if (times.some((time) => time && !isLeaveTime(time))) {
      setLeaveError(`Giờ xuất phát phải từ ${EARLIEST_LEAVE} đến ${LATEST_LEAVE}.`);
      return;
    }
    const query = tripQuery({
      from,
      to,
      themes,
      pace,
      out: String(data.get('out') ?? ''),
      back: String(data.get('back') ?? ''),
      at: encodePoint(start),
      atn: start.name,
      leave: encodeLeave(times),
    });
    router.push(`/lich-trinh?${query}`);
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-4 rounded-3xl bg-card p-5 md:p-7"
    >
      <div className="grid grid-cols-2 gap-3">
        {(['from', 'to'] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-expanded={open === key}
            onClick={() => setOpen(open === key ? null : key)}
            className={`${field} py-2 text-left`}
          >
            <span className="block text-xs text-muted">
              {key === 'from' ? 'Ngày đi' : 'Ngày về'}
            </span>
            <span className="font-semibold">{formatDay(key === 'from' ? from : to)}</span>
          </button>
        ))}
      </div>
      {open && (
        <DayPicker
          key={open}
          mode="single"
          locale={vi}
          selected={toCalendarDate(open === 'from' ? from : to)}
          defaultMonth={toCalendarDate(open === 'from' ? from : to)}
          onSelect={pick}
          modifiers={{ stay: { from: toCalendarDate(from), to: toCalendarDate(to) } }}
          modifiersClassNames={{ stay: 'bg-selected text-selected-ink' }}
          disabled={
            open === 'from'
              ? { before: toCalendarDate(today) }
              : { before: toCalendarDate(from), after: toCalendarDate(lastDay(from)) }
          }
          className="mx-auto"
        />
      )}
      <Group title="Bạn thích gì? (chọn nhiều)">
        <div className="flex flex-wrap gap-2">
          {Object.entries(themeLabels).map(([key, label]) => {
            const theme = key as keyof typeof themeLabels;
            const isSelected = themes.includes(theme);
            return (
              <button
                key={theme}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setThemes(isSelected ? themes.filter((t) => t !== theme) : [...themes, theme])
                }
                className={`${chip} px-4`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </Group>
      <Group title="Nhịp đi">
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(paceLabels).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={pace === key}
              onClick={() => setPace(key as Trip['pace'])}
              className={`${chip} px-1 whitespace-nowrap`}
            >
              {label}
            </button>
          ))}
        </div>
      </Group>
      <div className="grid gap-3 md:grid-cols-2">
        {ferries.map((route) => {
          const isOutbound = route.id === 'sa-ky-ly-son';
          const wanted = isOutbound ? initial?.out : initial?.back;
          const fallback = isOutbound ? route.trips[0] : route.trips.at(-1);
          return (
            <Choice
              key={route.id}
              name={isOutbound ? 'out' : 'back'}
              label={isOutbound ? 'Tàu ra đảo' : 'Tàu về'}
              defaultValue={(route.trips.find((trip) => trip.id === wanted) ?? fallback)?.id}
              options={route.trips.map((trip) => ({
                value: trip.id,
                label: `${trip.time}${route.verified ? '' : ' (mẫu)'}`,
              }))}
            />
          );
        })}
      </div>
      <StartPicker
        value={start}
        geocoderUrl={geocoderUrl}
        mapStyle={mapStyle}
        error={startError}
        onChange={(value) => {
          setStart(value);
          setStartError('');
        }}
      />
      <Group title="Giờ xuất phát (không bắt buộc)">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {days.map((day) => (
            <label key={day} className="flex flex-col gap-1 text-xs text-muted">
              {formatDay(day)}
              <input
                type="time"
                min={EARLIEST_LEAVE}
                max={LATEST_LEAVE}
                value={leaves[day] ?? ''}
                onChange={(event) => {
                  setLeaves({ ...leaves, [day]: event.target.value });
                  setLeaveError('');
                }}
                className={`${field} text-base text-header-ink`}
              />
            </label>
          ))}
        </div>
        {leaveError && (
          <p role="alert" className="text-sm font-semibold text-warning">
            {leaveError}
          </p>
        )}
      </Group>
      <button type="submit" className="min-h-13 rounded-2xl bg-primary font-bold text-primary-ink">
        Tạo lịch trình
      </button>
    </form>
  );
}

type ChoiceProps = {
  name: string;
  label: string;
  defaultValue: string | undefined;
  options: { value: string; label: string }[];
};

function Choice({ name, label, defaultValue, options }: ChoiceProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-semibold">
        {label}
      </label>
      <Select name={name} defaultValue={defaultValue}>
        <SelectTrigger id={name}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}
