import { existsSync } from 'node:fs';
import { join } from 'node:path';

import placesJson from '@data/places.json';
import { expect, test } from 'vitest';

import { placesSchema } from '@/lib/data/schema';

test('places.json đúng schema và không trùng id', () => {
  expect(() => placesSchema.parse(placesJson)).not.toThrow();
});

test('mọi ảnh khai báo đều có trong public/', () => {
  const missing = placesSchema
    .parse(placesJson)
    .flatMap((place) => place.images.map((image) => image.src))
    .filter((src) => !existsSync(join(process.cwd(), 'public', src)));
  expect(missing).toEqual([]);
});
