import { z } from 'zod';

export const themeSchema = z.enum(['thien-nhien', 'van-hoa', 'bien', 'am-thuc']);

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Giờ phải có dạng HH:mm');

const timeRange = z
  .object({ from: time, to: time })
  .refine((range) => range.from < range.to, 'Giờ bắt đầu phải trước giờ kết thúc');

/** Một mục trong places.json. Chưa biết vị trí thì bỏ trống cả `lat` và `lng`. */
const catalogFields = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1),
  island: z.enum(['lon', 'be']),
  // Khung toạ độ bao quanh Lý Sơn, để bắt lỗi nhập nhầm.
  lat: z.number().min(15.3).max(15.5).optional(),
  lng: z.number().min(109).max(109.2).optional(),
  themes: z.array(themeSchema).min(1),
  popularity: z.number().int().min(1).max(5),
  openHours: z.array(timeRange).min(1),
  /** Các khung giờ đẹp trong ngày, xếp từ sớm đến muộn. */
  bestHours: z
    .array(timeRange)
    .min(1)
    .refine(
      (ranges) => ranges.every((r, i) => i === 0 || ranges[i - 1]!.to < r.from),
      'Khung giờ đẹp phải theo thứ tự và không chồng nhau',
    )
    .optional(),
  durationMinutes: z.number().int().positive(),
  summary: z.string().min(1),
  description: z.string().min(1),
  services: z.array(z.string()),
  thingsToTry: z.array(z.string()),
  images: z
    .array(
      z.object({
        src: z.string().startsWith('/'),
        alt: z.string().min(1),
        source: z.string().min(1),
      }),
    )
    .min(1),
  verified: z.boolean(),
  /** Trang đã dùng để tổng hợp thông tin. */
  sources: z.array(z.url()).optional(),
});

export const catalogPlaceSchema = catalogFields.refine(
  (p) => (p.lat === undefined) === (p.lng === undefined),
  'lat và lng phải đi cùng nhau',
);

export const placesSchema = z
  .array(catalogPlaceSchema)
  .refine((places) => new Set(places.map((p) => p.id)).size === places.length, 'id bị trùng');

export type CatalogPlace = z.infer<typeof catalogPlaceSchema>;
/** Địa điểm đã có toạ độ: chỉ những mục này được hiển thị và xếp lịch. */
export type Place = CatalogPlace & { lat: number; lng: number };

export const isLocated = (place: CatalogPlace): place is Place =>
  place.lat !== undefined && place.lng !== undefined;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const experiencesSchema = z.array(
  z.strictObject({
    id: slug,
    name: z.string().min(1),
    tag: z.enum(['Bình minh', 'Hoàng hôn', 'Biển', 'Ẩm thực']),
    note: z.string().min(1),
    placeIds: z.array(slug).min(1),
  }),
);

export const ferriesSchema = z.array(
  z.strictObject({
    id: z.enum(['sa-ky-ly-son', 'ly-son-sa-ky', 'dao-lon-dao-be', 'dao-be-dao-lon']),
    name: z.string().min(1),
    durationMinutes: z.number().int().positive(),
    validFrom: isoDate,
    validTo: isoDate,
    updatedAt: isoDate,
    contact: z.string().optional(),
    verified: z.boolean(),
    trips: z.array(z.strictObject({ id: slug, time })).min(1),
  }),
);

export const lodgingAreasSchema = z
  .array(z.strictObject({ id: slug, name: z.string().min(1), lat: z.number(), lng: z.number() }))
  .min(1);

export const climateSchema = z.strictObject({
  source: z.string().min(1),
  months: z
    .array(
      z.strictObject({
        month: z.number().int().min(1).max(12),
        maxTemp: z.number(),
        minTemp: z.number(),
        rainyDays: z.number().int().min(0).max(31),
      }),
    )
    .length(12),
});

export type Experience = z.infer<typeof experiencesSchema>[number];
export type FerryRoute = z.infer<typeof ferriesSchema>[number];
export type LodgingArea = z.infer<typeof lodgingAreasSchema>[number];
export type Climate = z.infer<typeof climateSchema>;
export type Theme = z.infer<typeof themeSchema>;

/** Đường bộ theo khoá "idĐi>idĐến", mỗi điểm là [kinh độ, vĩ độ]. File do script sinh ra. */
export const routesSchema = z.record(z.string(), z.array(z.tuple([z.number(), z.number()])).min(2));
export type Routes = z.infer<typeof routesSchema>;

// Dữ liệu tham khảo thu thập từ trang công khai, app chưa hiển thị.
const island = z.enum(['lon', 'be']);
const text = z.string().min(1);
const reference = { id: slug, name: text, sources: z.array(z.url()).min(1), verified: z.boolean() };

export const checkInSpotsSchema = z.array(
  z.strictObject({
    ...reference,
    island,
    /** Địa điểm tương ứng trong places.json, nếu có. */
    placeId: slug.optional(),
    summary: text,
    bestTime: text.optional(),
    tips: z.array(text),
    /** Thời gian của bài mới nhất nhắc tới, để biết còn "hot" không. */
    latestMention: z
      .string()
      .regex(/^\d{4}(-\d{2})?$/)
      .optional(),
  }),
);

export const lodgingSchema = z.array(
  z.strictObject({
    ...reference,
    type: z.enum(['khach-san', 'resort', 'nha-nghi', 'homestay', 'khac']),
    island,
    address: text.optional(),
    phone: text.optional(),
    website: z.url().optional(),
    priceRange: text.optional(),
    amenities: z.array(text),
    summary: text,
  }),
);

export const eateriesSchema = z.array(
  z.strictObject({
    ...reference,
    type: z.enum(['nha-hang', 'quan-an', 'ca-phe', 'quan-nuoc', 'khac']),
    island,
    address: text.optional(),
    phone: text.optional(),
    openHours: text.optional(),
    priceRange: text.optional(),
    summary: text,
  }),
);

export const specialtiesSchema = z.array(
  z.strictObject({
    ...reference,
    description: text,
    season: text.optional(),
    priceNote: text.optional(),
    /** Quán trong eateries.json được nguồn nhắc là có bán. */
    eateryIds: z.array(slug),
  }),
);

export const festivalsSchema = z.array(
  z.strictObject({
    ...reference,
    time: text,
    location: text,
    description: text,
    activities: z.array(text),
  }),
);
