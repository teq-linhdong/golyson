import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Không tìm thấy trang' };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Link href="/" className="mt-3 inline-block py-3 text-link underline">
        Về trang chủ
      </Link>
    </div>
  );
}
