import { z } from 'zod';

import { expandMapsLink } from '@/lib/geo/expand-link';
import { isShortMapsUrl, toUrl } from '@/lib/geo/parse-location';

const body = z.object({ url: z.string().max(500) });

/** Trình duyệt không đọc được đích của link rút gọn (CORS) nên nhờ server. Không ghi log link. */
export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  const url = parsed.success ? toUrl(parsed.data.url) : null;
  if (!url || !isShortMapsUrl(url)) return Response.json({ point: null }, { status: 400 });
  try {
    return Response.json({ point: await expandMapsLink(url) });
  } catch {
    return Response.json({ point: null }, { status: 502 });
  }
}
