// Lấy đường đi theo đường bộ giữa mọi cặp địa điểm cùng đảo và khu lưu trú, lưu vào data/routes.json.
// Chạy lại (`pnpm build:routes`) khi thêm địa điểm hoặc đổi toạ độ.
import { readFileSync, writeFileSync } from 'node:fs';

const server = 'https://router.project-osrm.org/route/v1/driving';
// Điểm cách đường gần nhất quá xa nghĩa là OSM chưa có đường ở đó (ví dụ Đảo Bé).
const maxSnapMeters = 300;

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const places = [
  // Mục chưa có toạ độ thì app chưa hiển thị.
  ...read('data/places.json').filter((place) => place.lat !== undefined),
  // Khu lưu trú đều ở Đảo Lớn; tiền tố để không trùng id địa điểm.
  ...read('data/lodging-areas.json').map((area) => ({
    ...area,
    id: `stay:${area.id}`,
    island: 'lon',
  })),
];
const round = (value) => Math.round(value * 1e5) / 1e5;
const routes = {};

for (const from of places) {
  for (const to of places) {
    if (from === to || from.island !== to.island) continue;
    const key = `${from.id}>${to.id}`;
    const url = `${server}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`${key}: HTTP ${response.status}`);
    const { code, routes: found, waypoints } = await response.json();
    if (code !== 'Ok') throw new Error(`${key}: ${code}`);
    if (waypoints.some((point) => point.distance > maxSnapMeters)) {
      console.warn(`${key}: không có đường sát điểm, bỏ qua`);
    } else {
      routes[key] = found[0].geometry.coordinates.map((point) => point.map(round));
    }
    // Máy chủ công cộng chỉ cho khoảng 1 yêu cầu mỗi giây.
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
}

// Mỗi tuyến một dòng để dễ xem thay đổi.
const lines = Object.entries(routes).map(
  ([key, line]) => `${JSON.stringify(key)}:${JSON.stringify(line)}`,
);
writeFileSync('data/routes.json', `{\n${lines.join(',\n')}\n}\n`);
console.log(`Đã ghi ${lines.length} tuyến vào data/routes.json`);
