'use client';

import { useState } from 'react';

export function ShareButton() {
  const [status, setStatus] = useState<{ text: string; url?: string } | null>(null);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Lịch trình Lý Sơn', url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus({ text: 'Đã chép link.' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setStatus({ text: 'Không chép được, hãy sao chép link bên dưới.', url });
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button type="button" onClick={share} className="min-h-11 rounded-xl border border-link px-4">
        Chia sẻ lịch
      </button>
      <p role="status" className="text-xs text-muted">
        {status?.text}
      </p>
      {status?.url && (
        <input
          readOnly
          aria-label="Link lịch trình"
          value={status.url}
          onFocus={(event) => event.target.select()}
          className="min-h-11 rounded-lg border border-line bg-white px-2 text-xs"
        />
      )}
    </div>
  );
}
