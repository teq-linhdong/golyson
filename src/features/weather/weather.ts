import { z } from 'zod';

import type { Climate } from '@/lib/data/schema';

export type DayWeather = { short: string; detail: string };
export type Forecast = Map<string, { code: number; max: number; rain: number }>;

const response = z.object({
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number().nullable()),
    temperature_2m_max: z.array(z.number().nullable()),
    precipitation_probability_max: z.array(z.number().nullable()),
  }),
});

export function parseForecast(json: unknown): Forecast {
  const { daily } = response.parse(json);
  const forecast: Forecast = new Map();
  daily.time.forEach((day, index) => {
    const code = daily.weather_code[index];
    const max = daily.temperature_2m_max[index];
    const rain = daily.precipitation_probability_max[index];
    if (code != null && max != null) forecast.set(day, { code, max, rain: rain ?? 0 });
  });
  return forecast;
}

/** Mã thời tiết WMO mà Open-Meteo trả về. */
export function describeCode(code: number): string {
  if (code === 0) return 'Nắng';
  if (code <= 2) return 'Ít mây';
  if (code === 3) return 'Nhiều mây';
  if (code <= 48) return 'Sương mù';
  if (code <= 57) return 'Mưa phùn';
  if (code <= 67) return 'Mưa';
  if (code >= 95) return 'Dông';
  return 'Mưa rào';
}

/** Ngày có dự báo thì dùng dự báo, ngoài tầm thì dùng trung bình tháng và ghi rõ. */
export function dayWeather(day: string, forecast: Forecast, climate: Climate): DayWeather {
  const found = forecast.get(day);
  if (found) {
    const max = Math.round(found.max);
    const label = describeCode(found.code);
    return {
      short: `${label} · ${max}°`,
      detail: `Dự báo: ${label.toLowerCase()}, cao nhất ${max}°C, khả năng mưa ${found.rain}%.`,
    };
  }
  const month = Number(day.slice(5, 7));
  const average = climate.months.find((item) => item.month === month);
  if (!average) return { short: '—', detail: 'Chưa có thông tin thời tiết.' };
  return {
    short: `TB ${average.maxTemp}°`,
    detail: `Chưa có dự báo. Trung bình tháng ${month}: ${average.minTemp}–${average.maxTemp}°C, khoảng ${average.rainyDays} ngày mưa.`,
  };
}
