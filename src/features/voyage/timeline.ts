/** Kịch bản một chuyến tàu của cảnh 3D: hàm thuần theo số giây đã chạy, chạy một lượt rồi đậu ở Bến Đình. */

import type { CanoLeg } from './cano-layout';

export const phaseLabels = {
  boarding: 'Tàu chờ khách ở cảng Sa Kỳ',
  departing: 'Tàu rời bến Sa Kỳ',
  cruising: 'Đang vượt biển ra đảo Lý Sơn',
  docking: 'Tàu vào cảng Bến Đình',
  arrived: 'Đã cập cảng Bến Đình',
} as const;

export type Phase = keyof typeof phaseLabels;

// Số giây của mỗi giai đoạn, rút gọn cho dễ xem chứ không theo thời gian chạy thật.
const seconds: Record<Exclude<Phase, 'arrived'>, number> = {
  boarding: 3,
  departing: 5,
  cruising: 32,
  docking: 6,
};

/** Số giây từ lúc chờ khách tới lúc cập bến; sau đó tàu đậu yên. */
export const TRIP_SECONDS = Object.values(seconds).reduce((sum, value) => sum + value, 0);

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
  let time = Math.max(0, elapsed);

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

// Mỗi chặng ca nô chạy một lần rồi đậu lại, không lặp.
const canoSeconds = { departing: 4, cruising: 12, docking: 5 };
// Đảo Lớn dài hơn nhiều nên cho chạy giữa biển lâu hơn, khỏi phóng vút qua.
const ISLAND_CRUISING = 32;
const CANO_DEPARTED = 0.12;
const CANO_APPROACHING = 0.86;

export const canoLabels = {
  crossing: 'Ca nô đang sang Đảo Bé',
  landed: 'Ca nô đã cập bến Đảo Bé',
  touring: 'Ca nô đang đi vòng quanh Đảo Bé',
  returning: 'Ca nô đang quay về đảo Lớn',
  circling: 'Ca nô đang đi vòng quanh đảo Lớn',
  returned: 'Ca nô đã về tới Bến Đình',
} as const;

type CanoPhase = keyof typeof canoLabels;

/** Nhãn lúc đang chạy và lúc tới nơi của từng chặng. */
const legPhases: Record<CanoLeg, { moving: CanoPhase; done: CanoPhase }> = {
  out: { moving: 'crossing', done: 'landed' },
  around: { moving: 'touring', done: 'landed' },
  back: { moving: 'returning', done: 'returned' },
  island: { moving: 'circling', done: 'returned' },
};

export type Crossing = {
  leg: CanoLeg;
  phase: CanoPhase;
  /** Vị trí trên đường của chặng, từ 0 đến 1. */
  distance: number;
  /** Tốc độ so với lúc chạy giữa biển, từ 0 đến 1. */
  speed: number;
};

/** `elapsed` là số giây kể từ lúc khách bấm đi chặng `leg`. */
export function crossingAt(elapsed: number, leg: CanoLeg = 'out'): Crossing {
  const { departing, docking } = canoSeconds;
  const cruising = leg === 'island' ? ISLAND_CRUISING : canoSeconds.cruising;
  const speedAtSea = (CANO_APPROACHING - CANO_DEPARTED) / cruising;
  const { moving, done } = legPhases[leg];
  const under = (distance: number, speed: number) => ({ leg, phase: moving, distance, speed });
  let time = Math.max(0, elapsed);

  if (time < departing) {
    const { distance, speed } = ease(time / departing, departing, 0, CANO_DEPARTED, 0, speedAtSea);
    return under(distance, speed / speedAtSea);
  }
  time -= departing;

  if (time < cruising) return under(CANO_DEPARTED + time * speedAtSea, 1);
  time -= cruising;

  if (time < docking) {
    const { distance, speed } = ease(time / docking, docking, CANO_APPROACHING, 1, speedAtSea, 0);
    return under(distance, speed / speedAtSea);
  }

  return { leg, phase: done, distance: 1, speed: 0 };
}
