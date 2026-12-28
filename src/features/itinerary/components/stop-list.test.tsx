import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';

import { StopList } from '@/features/itinerary/components/stop-list';

afterEach(cleanup);

const noop = () => {};
const stop = { start: 600, end: 660, warnings: [] };

test('ghi rõ chuyến tàu giữa hai đảo và lý do phải chờ', () => {
  render(
    <StopList
      stops={[
        { ...stop, id: 'be', name: 'Đảo Bé', island: 'be', boat: 420 },
        { ...stop, id: 'a', name: 'A', island: 'lon', boat: 840, wait: ['golden', 'dinner'] },
      ]}
      custom={[]}
      onEditCustom={noop}
      onRemoveCustom={noop}
      dayLabels={['T2']}
      day={0}
      isEditing={false}
      selectedId={null}
      onSelect={noop}
      onMove={noop}
      onMoveDay={noop}
      onRemove={noop}
    />,
  );
  expect(screen.getByText('Tàu Đảo Lớn → Đảo Bé lúc 07:00')).toBeTruthy();
  expect(screen.getByText('Tàu Đảo Bé → Đảo Lớn lúc 14:00')).toBeTruthy();
  expect(screen.getByText('Có chờ: đợi giờ đẹp, nghỉ ăn tối')).toBeTruthy();
});
