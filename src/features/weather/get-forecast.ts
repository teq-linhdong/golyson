import 'server-only';

import { weatherSource } from '@/config/weather';
import { parseForecast, type Forecast } from '@/features/weather/weather';
import { addDays } from '@/lib/date/date';

const FORECAST_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=15.38&longitude=109.11' +
  '&daily=weather_code,temperature_2m_max,precipitation_probability_max' +
  '&timezone=Asia%2FHo_Chi_Minh&forecast_days=16';

/** Lỗi thời tiết không được làm hỏng trang: trả về rỗng để dùng trung bình tháng. */
export async function getForecast(today: string): Promise<Forecast> {
  if (weatherSource === 'fixture') {
    return new Map(
      Array.from({ length: 4 }, (_, i) => [addDays(today, i), { code: 0, max: 28, rain: 10 }]),
    );
  }
  try {
    const result = await fetch(FORECAST_URL, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(3000),
    });
    if (!result.ok) return new Map();
    return parseForecast(await result.json());
  } catch {
    return new Map();
  }
}
