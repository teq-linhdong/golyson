import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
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
    render: vi.fn(() => ({ saKy: null, benDinh: null, cano: null, landmarks: [] })),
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

  it('chỉ hiện nút đi Đảo Bé khi tàu đã cập Bến Đình, bấm thì chuyển sang ca nô', () => {
    // Tự bơm khung hình để tua chuyến tàu.
    let tick: FrameRequestCallback = () => {};
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      tick = callback;
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    render(<VoyageCanvas />);
    const button = () => screen.queryByRole('button', { name: 'Click để đi đảo Bé' });

    expect(button()).toBeNull();
    // Mỗi khung tua được tối đa 0,1 giây.
    let now = 0;
    const playUntil = (text: string) => {
      for (let frame = 0; frame < 1000 && !screen.queryByText(text); frame++) {
        now += 100;
        act(() => tick(now));
      }
      expect(screen.getByText(text)).toBeDefined();
    };
    const choice = (name: string) => screen.queryByRole('button', { name });

    playUntil('Đã cập cảng Bến Đình');
    fireEvent.click(choice('Đi vòng quanh đảo lớn')!);

    expect(screen.getByText('Ca nô đang đi vòng quanh đảo Lớn')).toBeDefined();
    expect(button()).toBeNull();

    // Đi hết vòng thì về bến, hai nút hiện lại.
    playUntil('Đã cập cảng Bến Đình');
    fireEvent.click(button()!);

    expect(screen.getByText('Ca nô đang sang Đảo Bé')).toBeDefined();
    expect(button()).toBeNull();
    expect(choice('Đi vòng quanh đảo')).toBeNull();

    playUntil('Ca nô đã cập bến Đảo Bé');
    fireEvent.click(choice('Đi vòng quanh đảo')!);

    expect(screen.getByText('Ca nô đang đi vòng quanh Đảo Bé')).toBeDefined();
    expect(choice('Quay về đảo lớn')).toBeNull();

    playUntil('Ca nô đã cập bến Đảo Bé');
    fireEvent.click(choice('Quay về đảo lớn')!);

    expect(screen.getByText('Ca nô đang quay về đảo Lớn')).toBeDefined();

    playUntil('Đã cập cảng Bến Đình');
    expect(button()).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Xem từ đầu' }));

    expect(screen.getByText('Tàu chờ khách ở cảng Sa Kỳ')).toBeDefined();
    expect(button()).toBeNull();
  });

  it('không tạo được WebGL thì báo bằng chữ', () => {
    vi.mocked(createVoyageScene).mockImplementation(() => {
      throw new Error('no webgl');
    });

    render(<VoyageCanvas />);

    expect(screen.getByRole('status').textContent).toContain('không hiển thị được mô hình 3D');
  });
});
