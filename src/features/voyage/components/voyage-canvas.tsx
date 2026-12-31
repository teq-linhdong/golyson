'use client';

import { useEffect, useRef, useState } from 'react';

import { layoutLabels } from '@/features/voyage/label-layout';
import { landmarks } from '@/features/voyage/landmarks';
import {
  createVoyageScene,
  sceneColorNames,
  type LabelPoint,
  type SceneColors,
} from '@/features/voyage/scene';
import { phaseLabels, voyageAt, type Phase } from '@/features/voyage/timeline';

// Người chọn giảm chuyển động thấy một khung hình đứng yên, tàu đang giữa biển.
const STILL_FRAME = 20;

/** Three.js cần chuỗi màu: đọc từ các biến `--scene-*` trong globals.css. */
function sceneColors(): SceneColors {
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    sceneColorNames.map((name) => [name, style.getPropertyValue(`--scene-${name}`).trim()]),
  ) as SceneColors;
}

function place(label: HTMLElement | null, point: LabelPoint) {
  if (!label) return;
  label.hidden = !point;
  if (!point) return;
  label.style.left = `${point.x * 100}%`;
  label.style.top = `${point.y * 100}%`;
  // Neo lệch dần theo vị trí để nhãn không bị cắt ở mép khung.
  label.style.transform = `translate(${-point.x * 100}%, -100%)`;
}

/** Nhãn trên đảo: chấm ở đúng vật thể, đường nối tới nhãn, chỗ đặt do `layoutLabels` chọn. */
function placeLandmarks(
  points: LabelPoint[],
  tags: (HTMLElement | null)[],
  leaders: (SVGGElement | null)[],
  slots: (number | undefined)[],
) {
  const frame = tags[0]?.parentElement;
  if (!frame) return;
  const { clientWidth: width, clientHeight: height } = frame;
  // Hiện trước rồi mới đo: phần tử đang ẩn có kích thước bằng 0.
  points.forEach((point, index) => {
    tags[index]!.hidden = !point;
    leaders[index]!.style.display = point ? '' : 'none';
  });
  const items = points.map((point, index) =>
    point
      ? {
          x: point.x * width,
          y: point.y * height,
          width: tags[index]!.offsetWidth,
          height: tags[index]!.offsetHeight,
        }
      : null,
  );
  layoutLabels(items, { width, height }, slots).forEach((box, index) => {
    const item = items[index];
    slots[index] = box?.slot;
    if (!box || !item) return;
    tags[index]!.style.left = `${box.left}px`;
    tags[index]!.style.top = `${box.top}px`;
    const [line, dot] = leaders[index]!.children;
    line!.setAttribute('x1', `${item.x}`);
    line!.setAttribute('y1', `${item.y}`);
    line!.setAttribute('x2', `${box.left + item.width / 2}`);
    line!.setAttribute('y2', `${box.top + item.height / 2}`);
    dot!.setAttribute('cx', `${item.x}`);
    dot!.setAttribute('cy', `${item.y}`);
  });
}

export function VoyageCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const saKy = useRef<HTMLSpanElement>(null);
  const benDinh = useRef<HTMLSpanElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const leaders = useRef<(SVGGElement | null)[]>([]);
  const slots = useRef<(number | undefined)[]>([]);
  const progress = useRef<HTMLDivElement>(null);
  const [isPlaying, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [phase, setPhase] = useState<Phase>(() => voyageAt(isPlaying ? 0 : STILL_FRAME).phase);
  const [hasFailed, setFailed] = useState(false);
  // Số giây đã chạy, giữ qua các lần tạm dừng.
  const elapsed = useRef(isPlaying ? 0 : STILL_FRAME);
  const scene = useRef<ReturnType<typeof createVoyageScene>>(null);
  const draw = useRef(() => {});

  useEffect(() => {
    const element = canvas.current!;
    // ResizeObserver gọi ngay khi bắt đầu theo dõi: dựng cảnh ở lần gọi đầu, lúc đã có kích thước.
    const observer = new ResizeObserver(() => {
      if (!scene.current) {
        try {
          scene.current = createVoyageScene(element, sceneColors());
        } catch {
          observer.disconnect();
          setFailed(true);
          return;
        }
      }
      scene.current.resize(element.clientWidth, element.clientHeight);
      draw.current();
    });

    draw.current = () => {
      if (!scene.current) return;
      const voyage = voyageAt(elapsed.current);
      const labels = scene.current.render(voyage, elapsed.current);
      place(saKy.current, labels.saKy);
      place(benDinh.current, labels.benDinh);
      placeLandmarks(labels.landmarks, tags.current, leaders.current, slots.current);
      if (progress.current) progress.current.style.width = `${voyage.distance * 100}%`;
      setPhase(voyage.phase);
    };

    observer.observe(element);

    return () => {
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
      draw.current = () => {};
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || hasFailed) return;
    let frame = 0;
    let previous: number | null = null;
    let isOnScreen = true;
    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry!.isIntersecting;
    });
    observer.observe(canvas.current!);

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Khoảng 30 khung hình mỗi giây là đủ mượt, đỡ tốn pin và không chiếm hết máy yếu.
      if (previous !== null && now - previous < 30) return;
      // Trình duyệt ngưng gọi khi tab ẩn: chặn bước nhảy lớn lúc quay lại.
      const delta = previous === null ? 0 : Math.min((now - previous) / 1000, 0.1);
      previous = now;
      if (isOnScreen) {
        elapsed.current += delta;
        draw.current();
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isPlaying, hasFailed]);

  function handleRestart() {
    elapsed.current = 0;
    draw.current();
    setPlaying(true);
  }

  if (hasFailed) {
    return (
      <p role="status" className="rounded-2xl bg-card p-4 text-sm text-warning">
        Trình duyệt không hiển thị được mô hình 3D. Bạn vẫn tạo lịch trình bình thường.
      </p>
    );
  }

  const label =
    'absolute rounded-full bg-card px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-ink shadow-md';
  const control = 'min-h-11 rounded-full border border-link bg-card px-4 text-sm';

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-line md:aspect-3/2">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Mô hình 3D: tàu rời cảng Sa Kỳ, vượt biển và cập cảng Bến Đình trên đảo Lý Sơn, đảo có năm ngọn núi lửa Thới Lới, Giếng Tiền, Hòn Sỏi, Hòn Vung và Hòn Tai, trên Thới Lới có cột cờ và Hòn đá mồ côi; phía đông có âu neo đậu An Hải và Hòn Mù Cu; bờ tây bắc có Cổng Tò Vò; ngoài khơi phía tây bắc là Đảo Bé"
          className="block h-full w-full"
        />
        <span ref={saKy} hidden className={label}>
          Cảng Sa Kỳ
        </span>
        <span ref={benDinh} hidden className={label}>
          Cảng Bến Đình
        </span>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          {landmarks.map(({ name }, index) => (
            <g
              key={name}
              ref={(element) => {
                leaders.current[index] = element;
              }}
              style={{ display: 'none' }}
            >
              <line className="stroke-card" strokeWidth={1} />
              <circle r={2.5} className="fill-accent stroke-card" />
            </g>
          ))}
        </svg>
        {landmarks.map(({ name }, index) => (
          <span
            key={name}
            ref={(element) => {
              tags.current[index] = element;
            }}
            hidden
            className="absolute rounded-full bg-card/90 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-ink shadow-md"
          >
            {name}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-selected">
        <div ref={progress} className="h-full w-0 bg-accent" />
      </div>
      <p className="text-sm font-semibold">{phaseLabels[phase]}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setPlaying(!isPlaying)} className={control}>
          {isPlaying ? 'Tạm dừng' : 'Chạy mô hình'}
        </button>
        <button type="button" onClick={handleRestart} className={control}>
          Xem từ đầu
        </button>
        <span className="text-xs text-muted">
          Hình minh hoạ, không theo tỉ lệ. Đường bờ © OpenStreetMap.
        </span>
      </div>
    </div>
  );
}
