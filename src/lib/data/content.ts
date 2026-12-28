import 'server-only';

import experiencesJson from '@data/experiences.json';
import ferriesJson from '@data/ferries.json';
import lodgingJson from '@data/lodging-areas.json';
import routesJson from '@data/routes.json';

import {
  experiencesSchema,
  ferriesSchema,
  lodgingAreasSchema,
  routesSchema,
} from '@/lib/data/schema';

export const getExperiences = () => experiencesSchema.parse(experiencesJson);
export const getFerries = () => ferriesSchema.parse(ferriesJson);
export const getLodgingAreas = () => lodgingAreasSchema.parse(lodgingJson);
export const getRoutes = () => routesSchema.parse(routesJson);
