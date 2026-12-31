import { CanvasTexture, SRGBColorSpace } from 'three';

/** Một dòng chữ vẽ lên canvas để dán vào mô hình; vẽ lại khi phông của trang tải xong. */
export function textTexture(text: string, color: string, width: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = 128;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const font = `700 96px ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`;

  function draw() {
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.font = font;
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width);
    texture.needsUpdate = true;
  }
  draw();
  void document.fonts?.load(font, text).then(draw);
  return texture;
}
