import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import climateJson from '@data/climate.json';

import { geocoderUrl } from '@/config/geocoder';
import { mapStyleUrl } from '@/config/map';
import { routerUrl } from '@/config/router';
import { ItineraryView } from '@/features/itinerary/components/itinerary-view';
import { OpenSaved } from '@/features/itinerary/components/open-saved';
import { PlaceDetails } from '@/features/places/components/place-details';
import { getForecast } from '@/features/weather/get-forecast';
import { dayWeather } from '@/features/weather/weather';
import { getFerries, getLodgingAreas, getRoutes } from '@/lib/data/content';
import { getPlaces } from '@/lib/data/places';
import { climateSchema } from '@/lib/data/schema';
import { addDays, dayCount, formatDay, todayInVietnam } from '@/lib/date/date';
import { generatePlan } from '@/lib/planner/generate';
import { paceLabels, parseTrip, themeLabels, tripQuery } from '@/lib/trip/params';
import { decodePlan, encodePlan } from '@/lib/trip/plan';
import { setupTrip } from '@/lib/trip/setup';

export const metadata: Metadata = { title: 'Lịch trình' };

const climate = climateSchema.parse(climateJson);

function Invalid() {
  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Link lịch trình không hợp lệ</h1>
      <Link href="/" className="mt-3 inline-block py-3 text-link underline">
        Về trang chủ để chọn lại
      </Link>
    </div>
  );
}

export default async function ItineraryPage({ searchParams }: PageProps<'/lich-trinh'>) {
  const params = await searchParams;
  if (Object.keys(params).length === 0) return <OpenSaved />;
  const trip = parseTrip(params);
  if (!trip) return <Invalid />;

  const all = getPlaces();
  const { context, notices, start, arrival } = setupTrip(trip, {
    ferries: getFerries(),
    areas: getLodgingAreas(),
    places: all,
    routes: getRoutes(),
  });
  const places = all.map((place) => ({ ...place, image: place.images[0]?.src ?? '' }));

  if (trip.plan === undefined) {
    const plan = encodePlan(generatePlan(places, trip.themes, context));
    redirect(`/lich-trinh?${tripQuery({ ...trip, plan })}`);
  }
  const length = dayCount(trip.from, trip.to);
  if (
    !decodePlan(
      trip.plan,
      length,
      all.map((place) => place.id),
    )
  )
    return <Invalid />;

  const dates = Array.from({ length }, (_, index) => addDays(trip.from, index));
  const forecast = await getForecast(todayInVietnam(new Date()));
  const themes = trip.themes.map((theme) => themeLabels[theme]).join(', ') || 'Mọi chủ đề';

  return (
    <>
      <h1 className="sr-only">Lịch trình</h1>
      <ItineraryView
        // Đổi lựa chọn (không tính việc sửa lịch) thì dựng lại từ đầu.
        key={tripQuery({ ...trip, plan: undefined, mine: undefined })}
        trip={trip}
        context={context}
        start={start}
        arrival={arrival}
        places={places}
        labels={dates.map(formatDay)}
        weather={dates.map((day) => dayWeather(day, forecast, climate))}
        notices={notices}
        mapStyle={mapStyleUrl}
        geocoderUrl={geocoderUrl}
        routerUrl={routerUrl}
        routes={getRoutes()}
        summary={`${themes} · Nhịp ${paceLabels[trip.pace].toLowerCase()}`}
        details={Object.fromEntries(
          all.map((place) => [place.id, <PlaceDetails key={place.id} place={place} />]),
        )}
      />
    </>
  );
}
