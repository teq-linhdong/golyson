/**
 * Mặt bằng bọt nước quanh tàu cao tốc: hàm thuần, tính theo toạ độ của tàu (mũi hướng +x,
 * mặt nước y = 0). Hình dáng và độ lớn ước lượng theo ảnh tàu đang chạy.
 */

type Spray = {
  /** Nước tung ở mạn thì nằm ngoài thân, còn ở đuôi thì phủ cả bề ngang. */
  at: 'side' | 'stern';
  count: number;
  /** Đoạn dọc thân nơi hạt xuất hiện, từ phía đuôi đến phía mũi. */
  from: number;
  to: number;
  /** Quãng trôi về sau, dạt ra ngoài và độ cao tung lên trong một đời hạt. */
  back: number;
  out: number;
  rise: number;
  size: number;
  alpha: number;
};

/** Mỗi kiểu là một lớp hạt: bụi nước to và mờ xen với giọt nước nhỏ và rõ. */
export const sprays: Spray[] = [
  // Bụi nước và giọt bắn của sóng mũi.
  {
    at: 'side',
    count: 170,
    from: 0,
    to: 2.8,
    back: 2.2,
    out: 0.6,
    rise: 0.3,
    size: 0.5,
    alpha: 0.55,
  },
  {
    at: 'side',
    count: 300,
    from: 0,
    to: 2.9,
    back: 2,
    out: 1.1,
    rise: 0.55,
    size: 0.1,
    alpha: 0.95,
  },
  // Bọt sủi dọc mạn.
  {
    at: 'side',
    count: 220,
    from: -3.4,
    to: 1.6,
    back: 1.4,
    out: 0.5,
    rise: 0.18,
    size: 0.34,
    alpha: 0.7,
  },
  // Nước cuộn trắng xoá sau đuôi.
  {
    at: 'stern',
    count: 170,
    from: -3.9,
    to: -3.5,
    back: 3.2,
    out: 0.6,
    rise: 0.6,
    size: 0.75,
    alpha: 0.6,
  },
  {
    at: 'stern',
    count: 240,
    from: -3.9,
    to: -3.5,
    back: 3,
    out: 0.8,
    rise: 0.95,
    size: 0.11,
    alpha: 0.95,
  },
];

/** Số giả ngẫu nhiên từ 0 đến 1, cố định theo `seed` để cảnh vẽ lại y như cũ. */
function random(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

/** Nửa bề rộng thân tàu ở mép nước: thẳng tới giữa tàu rồi thu dần về mũi. */
export function waterlineHalf(x: number) {
  if (x <= 1.4) return 0.68;
  return Math.max(0.03, 0.68 - (x - 1.4) * 0.36);
}

/** Vị trí và độ đục của hạt thứ `index` trong lớp `layer`; tàu đứng yên thì trong suốt. */
export function dropletAt(layer: number, index: number, time: number, speed: number) {
  const spray = sprays[layer]!;
  const id = layer * 1000 + index;
  const life = 0.5 + random(id + 1) * 0.5;
  const cycle = time / life + random(id + 2);
  const age = cycle - Math.floor(cycle);
  // Mỗi vòng đời lấy chỗ xuất hiện mới để bọt không lặp đúng một hình.
  const seed = id + Math.floor(cycle) * 31;
  const x = spray.from + (spray.to - spray.from) * random(seed + 3);
  const spread = random(seed + 4);
  const now = x - age * spray.back;
  const z =
    spray.at === 'stern'
      ? (spread - 0.5) * (1.1 + age * spray.out * 2)
      : (index % 2 ? 1 : -1) * (waterlineHalf(now) + 0.05 + age * spray.out * spread);
  return {
    x: now,
    // Nhấc khỏi mặt nước một chút để sóng biển không che mất bọt.
    y: 0.1 + 4 * age * (1 - age) * spray.rise * (0.25 + random(seed + 5) * 0.75),
    z,
    // Hiện nhanh rồi tan dần.
    alpha: spray.alpha * Math.min(1, age * 8) * (1 - age) ** 0.7 * speed,
  };
}

/** Chiều cao mảng nước trắng ôm mạn: vọt lên sau mũi, thấp ở giữa, dâng lại ở đuôi. */
export function curtainHeight(x: number) {
  const bow = 0.3 * Math.exp(-(((x - 0.9) / 1) ** 2));
  const stern = 0.36 * Math.exp(-(((x + 3.3) / 0.9) ** 2));
  return x >= 3 ? 0 : (0.13 + bow + stern) * Math.min(1, (3 - x) / 0.8);
}

/** Mặt cắt dải bọt kéo sau tàu: hai mép đậm thành hình chữ V, ruột trắng xoá lúc mới cuộn. */
export const TRAIL_PROFILE = [
  { across: -1, edge: 0, core: 0 },
  { across: -0.7, edge: 1, core: 0 },
  { across: -0.35, edge: 0.3, core: 0.8 },
  { across: 0, edge: 0.3, core: 1 },
  { across: 0.35, edge: 0.3, core: 0.8 },
  { across: 0.7, edge: 1, core: 0 },
  { across: 1, edge: 0, core: 0 },
];

/** Nửa bề rộng, độ đục của mép và của ruột dải bọt theo tuổi, từ 0 (phía mũi) đến 1 (tan hết). */
export function trailAt(age: number) {
  const fade = (1 - age) ** 1.2;
  return { half: 0.85 + age * 2.7, edge: 1.1 * fade, core: 1.4 * fade ** 2.5 };
}
