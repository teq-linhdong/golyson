/** Dịch vụ chỉ đường kiểu OSRM, chỉ dùng cho đoạn tới nơi khách tự thêm. */
export const routerUrl =
  process.env.NEXT_PUBLIC_ROUTER_URL || 'https://router.project-osrm.org/route/v1/driving';
