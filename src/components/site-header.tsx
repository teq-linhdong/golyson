'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Trang chủ', isWideOnly: true },
  { href: '/lich-trinh', label: 'Lịch trình' },
  { href: '/trai-nghiem', label: 'Must try' },
  { href: '/di-chuyen', label: 'Di chuyển' },
];

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 flex min-h-16 flex-wrap items-center justify-between gap-x-4 border-b border-line bg-header px-4 text-header-ink md:px-8">
      <Link href="/" className="py-2 text-xl font-bold">
        golyson
      </Link>
      <nav className="flex gap-4 text-sm md:gap-7 md:text-base">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={path === link.href ? 'page' : undefined}
            className={`py-3 aria-[current=page]:font-bold ${link.isWideOnly ? 'hidden md:block' : ''}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
