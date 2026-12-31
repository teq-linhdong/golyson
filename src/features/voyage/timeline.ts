/** Kịch bản một chuyến tàu của cảnh 3D: hàm thuần theo số giây đã chạy, lặp lại liên tục. */

export const phaseLabels = {
  boarding: 'Tàu chờ khách ở cảng Sa Kỳ',
  departing: 'Tàu rời bến Sa Kỳ',
  cruising: 'Đang vượt biển ra đảo Lý Sơn',
  docking: 'Tàu vào cảng Bến Đình',
  arrived: 'Đã cập cảng Bến Đình',
} as const;

export type Phase = keyof typeof phaseLabels;

// Số giây của mỗi giai đoạn, rút gọn cho dễ xem chứ không theo thời gian chạy thật.
const seconds: Record<Phase, number> = {
  boarding: 3,
  departing: 5,
  cruising: 24,
  docking: 6,
  arrived: 4,
};

export const LOOP_SECONDS = Object.values(seconds).reduce((sum, value) => sum + value, 0);

// Phần quãng đường đã đi khi hết giai đoạn rời bến và hết giai đoạn vượt biển.
const DEPARTED = 0.08;
const APPROACHING = 0.9;
// Vận tốc (phần quãng đường mỗi giây) khi chạy giữa biển, để nối các giai đoạn không bị giật.
const CRUISE_SPEED = (APPROACHING - DEPARTED) / seconds.cruising;

export type Voyage = {
  phase: Phase;
  /** Vị trí trên đường đi, từ 0 (Sa Kỳ) đến 1 (Bến Đình). */
  distance: number;
  /** Tốc độ so với lúc chạy giữa biển, từ 0 đến 1. */
  speed: number;
};

/** Đường cong Hermite bậc ba: đi từ `from` đến `to` với vận tốc ở hai đầu cho trước. */
function ease(
  u: number,
  duration: number,
  from: number,
  to: number,
  speedIn: number,
  speedOut: number,
) {
  const u2 = u * u;
  const u3 = u2 * u;
  return {
    distance:
      (2 * u3 - 3 * u2 + 1) * from +
      (u3 - 2 * u2 + u) * duration * speedIn +
      (-2 * u3 + 3 * u2) * to +
      (u3 - u2) * duration * speedOut,
    speed:
      ((6 * u2 - 6 * u) * (from - to)) / duration +
      (3 * u2 - 4 * u + 1) * speedIn +
      (3 * u2 - 2 * u) * speedOut,
  };
}

export function voyageAt(elapsed: number): Voyage {
  let time = ((elapsed % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;

  if (time < seconds.boarding) return { phase: 'boarding', distance: 0, speed: 0 };
  time -= seconds.boarding;

  if (time < seconds.departing) {
    const { distance, speed } = ease(
      time / seconds.departing,
      seconds.departing,
      0,
      DEPARTED,
      0,
      CRUISE_SPEED,
    );
    return { phase: 'departing', distance, speed: speed / CRUISE_SPEED };
  }
  time -= seconds.departing;

  if (time < seconds.cruising) {
    return { phase: 'cruising', distance: DEPARTED + time * CRUISE_SPEED, speed: 1 };
  }
  time -= seconds.cruising;

  if (time < seconds.docking) {
    const { distance, speed } = ease(
      time / seconds.docking,
      seconds.docking,
      APPROACHING,
      1,
      CRUISE_SPEED,
      0,
    );
    return { phase: 'docking', distance, speed: speed / CRUISE_SPEED };
  }

  return { phase: 'arrived', distance: 1, speed: 0 };
}
