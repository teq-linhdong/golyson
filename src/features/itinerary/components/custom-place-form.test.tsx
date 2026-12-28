import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CustomPlaceForm,
  type CustomDraft,
} from '@/features/itinerary/components/custom-place-form';

afterEach(cleanup);

function Form({ onSave }: { onSave: () => void }) {
  const [draft, setDraft] = useState<CustomDraft>({ name: 'Quán A', note: '', start: '', end: '' });
  return (
    <CustomPlaceForm
      title="Thêm nơi của bạn"
      draft={draft}
      busy={[{ label: 'Chùa Hang', start: 480, end: 540 }]}
      geocoderUrl="https://photon.example/api/"
      isPicking={false}
      onChange={setDraft}
      onPick={() => {}}
      onSave={onSave}
      onCancel={() => {}}
    />
  );
}

function submit(start: string, end: string) {
  fireEvent.change(screen.getByLabelText('Từ'), { target: { value: start } });
  fireEvent.change(screen.getByLabelText('Đến'), { target: { value: end } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));
}

describe('form nơi tự thêm', () => {
  it('giờ trùng lịch thì báo tên điểm bị trùng và không lưu', () => {
    const onSave = vi.fn();
    render(<Form onSave={onSave} />);
    submit('08:30', '10:00');
    expect(screen.getByRole('alert').textContent).toContain('Trùng giờ với Chùa Hang');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('giờ kết thúc không sau giờ bắt đầu thì không lưu', () => {
    const onSave = vi.fn();
    render(<Form onSave={onSave} />);
    submit('10:00', '10:00');
    expect(screen.getByRole('alert').textContent).toContain('phải sau');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('giờ trống thì lưu', () => {
    const onSave = vi.fn();
    render(<Form onSave={onSave} />);
    submit('09:00', '10:00');
    expect(onSave).toHaveBeenCalledOnce();
  });
});
