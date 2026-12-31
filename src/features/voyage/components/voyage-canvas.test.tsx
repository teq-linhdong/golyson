import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createVoyageScene } from '@/features/voyage/scene';

import { VoyageCanvas } from './voyage-canvas';

// jsdom không có WebGL: thay cảnh 3D bằng bản giả.
vi.mock('@/features/voyage/scene', () => ({ createVoyageScene: vi.fn(), sceneColorNames: [] }));

function prefersReducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches }));
}

beforeEach(() => {
  prefersReducedMotion(false);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: () => void) {}
      observe() {
        this.callback();
      }
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.mocked(createVoyageScene).mockReturnValue({
    resize: vi.fn(),
    render: vi.fn(() => ({ saKy: null, benDinh: null, landmarks: [] })),
    dispose: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('VoyageCanvas', () => {
  it('tự chạy, tạm dừng rồi chạy tiếp được', () => {
    render(<VoyageCanvas />);

    fireEvent.click(screen.getByRole('button', { name: 'Tạm dừng' }));

    expect(screen.getByRole('button', { name: 'Chạy mô hình' })).toBeDefined();
  });

  it('máy đặt giảm chuyển động thì đứng yên cho đến khi khách bấm chạy', () => {
    prefersReducedMotion(true);
    render(<VoyageCanvas />);

    expect(screen.getByText('Đang vượt biển ra đảo Lý Sơn')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Chạy mô hình' }));

    expect(screen.getByRole('button', { name: 'Tạm dừng' })).toBeDefined();
  });

  it('không tạo được WebGL thì báo bằng chữ', () => {
    vi.mocked(createVoyageScene).mockImplementation(() => {
      throw new Error('no webgl');
    });

    render(<VoyageCanvas />);

    expect(screen.getByRole('status').textContent).toContain('không hiển thị được mô hình 3D');
  });
});
