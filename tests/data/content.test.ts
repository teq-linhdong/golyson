import climate from '@data/climate.json';
import experiences from '@data/experiences.json';
import ferries from '@data/ferries.json';
import lodging from '@data/lodging-areas.json';
import places from '@data/places.json';
import { expect, test } from 'vitest';

import {
  climateSchema,
  experiencesSchema,
  ferriesSchema,
  lodgingAreasSchema,
} from '@/lib/data/schema';

const ids = new Set(places.filter((place) => 'lat' in place).map((place) => place.id));

test('các file dữ liệu đúng schema', () => {
  expect(() => experiencesSchema.parse(experiences)).not.toThrow();
  expect(() => ferriesSchema.parse(ferries)).not.toThrow();
  expect(() => lodgingAreasSchema.parse(lodging)).not.toThrow();
  expect(() => climateSchema.parse(climate)).not.toThrow();
});

test('mọi placeId được nhắc đến đều tồn tại', () => {
  const used = experiences.flatMap((item) => item.placeIds);
  expect(used.filter((id) => !ids.has(id))).toEqual([]);
});

test('đủ bốn tuyến tàu và khu cảng mà bộ xếp lịch cần', () => {
  expect(ferries.map((route) => route.id).sort()).toEqual([
    'dao-be-dao-lon',
    'dao-lon-dao-be',
    'ly-son-sa-ky',
    'sa-ky-ly-son',
  ]);
  expect(lodging.some((area) => area.id === 'cang-ly-son')).toBe(true);
});
