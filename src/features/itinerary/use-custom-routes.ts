'use client';

import { useEffect, useMemo, useState } from 'react';

import { loadRoute } from '@/features/itinerary/fetch-route';
import type { PathPoint } from '@/features/itinerary/route-line';
import type { Routes } from '@/lib/data/schema';

/**
 * Thêm đường bộ cho các đoạn có nơi khách tự thêm, vì `data/routes.json` không có.
 * Đang tải, lỗi hoặc không có đường thì đoạn đó vẫn là nét đứt nối thẳng.
 */
export function useCustomRoutes(path: PathPoint[], routes: Routes, base: string): Routes {
  const [fetched, setFetched] = useState<Routes>({});

  useEffect(() => {
    let isCancelled = false;
    path.slice(1).forEach((to, index) => {
      const from = path[index]!;
      if (!from.isCustom && !to.isCustom) return;
      loadRoute(base, from, to).then(
        (line) => {
          if (isCancelled || !line) return;
          setFetched((current) => ({ ...current, [`${from.id}>${to.id}`]: line }));
        },
        () => {},
      );
    });
    return () => {
      isCancelled = true;
    };
  }, [path, base]);

  // Giữ cùng một object giữa các lần vẽ, để bản đồ không căn khung lại liên tục.
  return useMemo(() => ({ ...routes, ...fetched }), [routes, fetched]);
}
