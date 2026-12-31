'use client';

import dynamic from 'next/dynamic';

// Three.js khá nặng và cần WebGL: chỉ tải ở trình duyệt, sau phần còn lại của trang.
const VoyageCanvas = dynamic(
  () => import('./voyage-canvas').then((module) => module.VoyageCanvas),
  {
    ssr: false,
    loading: () => (
      <p
        role="status"
        className="flex aspect-4/3 items-center justify-center rounded-2xl bg-selected text-sm text-selected-ink md:aspect-3/2"
      >
        Đang tải mô hình chuyến tàu…
      </p>
    ),
  },
);

export function VoyageScene() {
  return <VoyageCanvas />;
}
