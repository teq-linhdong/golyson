import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const shared = ['./src/components', './src/config', './src/lib'];
const features = [
  'experiences',
  'itinerary',
  'places',
  'transport',
  'trip-form',
  'voyage',
  'weather',
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      // Ranh giới: phần dùng chung → features → app. Tính năng mới phải thêm vào `features`.
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            ...shared.map((target) => ({ target, from: ['./src/features', './src/app'] })),
            { target: './src/features', from: './src/app' },
            ...features.map((name) => ({
              target: `./src/features/${name}`,
              from: './src/features',
              except: [`./${name}`],
            })),
          ],
        },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'public/maplibre/**',
    'next-env.d.ts',
    'playwright-report/**',
    'test-results/**',
  ]),
]);
