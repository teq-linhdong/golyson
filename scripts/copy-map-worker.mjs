// MapLibre 6 chạy web worker từ file riêng mà bundler của Next không tự xuất ra.
// Chép worker (và module nó import) vào public/ để trình duyệt tải được.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.resolve('maplibre-gl')));
const target = join(process.cwd(), 'public', 'maplibre');

mkdirSync(target, { recursive: true });
for (const file of ['maplibre-gl-worker.mjs', 'maplibre-gl-shared.mjs']) {
  copyFileSync(join(source, file), join(target, file));
}
