import 'server-only';

import placesJson from '@data/places.json';

import { placesSchema, type Place } from '@/lib/data/schema';

const places = placesSchema.parse(placesJson);

export function getPlaces(): Place[] {
  return places;
}

export function getPlace(id: string): Place | undefined {
  return places.find((place) => place.id === id);
}
