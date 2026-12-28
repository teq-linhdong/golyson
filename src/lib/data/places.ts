import 'server-only';

import placesJson from '@data/places.json';

import { isLocated, placesSchema, type Place } from '@/lib/data/schema';

const places = placesSchema.parse(placesJson).filter(isLocated);

export function getPlaces(): Place[] {
  return places;
}

export function getPlace(id: string): Place | undefined {
  return places.find((place) => place.id === id);
}
