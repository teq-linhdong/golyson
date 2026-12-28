import { expect, test } from 'vitest';

import { dayWeather, parseForecast } from '@/features/weather/weather';
import climate from '@data/climate.json';

const forecast = parseForecast({
  daily: {
    time: ['2027-01-10', '2027-01-11'],
    weather_code: [61, null],
    temperature_2m_max: [24.6, null],
    precipitation_probability_max: [80, null],
  },
});

test('ngày có dự báo dùng dự báo', () => {
  expect(dayWeather('2027-01-10', forecast, climate).short).toBe('Mưa · 25°');
});

test('ngày ngoài tầm dự báo dùng trung bình tháng và ghi rõ', () => {
  const weather = dayWeather('2027-01-11', forecast, climate);
  expect(weather.short).toMatch(/^TB /);
  expect(weather.detail).toContain('Trung bình tháng 1');
});
