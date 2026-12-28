import checkInSpots from '@data/check-in-spots.json';
import eateries from '@data/eateries.json';
import festivals from '@data/festivals.json';
import lodging from '@data/lodging.json';
import places from '@data/places.json';
import specialties from '@data/specialties.json';
import { expect, test } from 'vitest';

import {
  checkInSpotsSchema,
  eateriesSchema,
  festivalsSchema,
  lodgingSchema,
  specialtiesSchema,
} from '@/lib/data/schema';

test.each([
  ['check-in-spots', checkInSpotsSchema, checkInSpots],
  ['lodging', lodgingSchema, lodging],
  ['specialties', specialtiesSchema, specialties],
  ['eateries', eateriesSchema, eateries],
  ['festivals', festivalsSchema, festivals],
])('%s.json đúng schema và không trùng id', (_, schema, data) => {
  const ids = schema.parse(data).map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('liên kết sang địa điểm và quán ăn đều tồn tại', () => {
  const placeIds = new Set(places.map((place) => place.id));
  const eateryIds = new Set(eateries.map((eatery) => eatery.id));
  const badPlaces = checkInSpotsSchema
    .parse(checkInSpots)
    .flatMap((spot) => (spot.placeId && !placeIds.has(spot.placeId) ? [spot.placeId] : []));
  const badEateries = specialtiesSchema
    .parse(specialties)
    .flatMap((item) => item.eateryIds.filter((id) => !eateryIds.has(id)));
  expect([...badPlaces, ...badEateries]).toEqual([]);
});
