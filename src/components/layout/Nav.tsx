'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site } from '@/content/site';
import { Container } from './Container';
import { ThemeToggle } from './ThemeToggle';

// Tracks which home section is in view so the nav can mark it.
function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return setActive(null);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
        // Left a listed section for one that isn't: mark nothing.
        else setActive((a) => (entries.some((e) => e.target.id === a) ? null : a));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids, enabled]);
  return active;
}

const sectionIds = site.nav.map((n) => n.href.split('#')[1]);

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const active = useActiveSection(sectionIds, pathname === '/');
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-surface-0">
      <Container className="flex items-center justify-between py-3">
        <Link href="/" className="rounded text-lead font-semibold tracking-tight text-fg-hi">
          {site.shortName}
          <span className="text-flame">.</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active === item.href.split('#')[1] ? 'true' : undefined}
              className="rounded py-1 text-body font-medium text-fg-hi hover:text-flame aria-[current]:text-flame"
            >
              {item.label}
            </Link>
          ))}
          <a href={site.resume.href} download className="rounded py-1 text-body font-medium text-fg-hi hover:text-flame">
            {site.resume.label}
          </a>
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            data-press
            className="rounded-full bg-surface-2 px-4 py-2 text-body font-semibold text-fg-hi"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </Container>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Primary"
          className="flex flex-col bg-surface-0 px-1 pb-4 md:hidden"
        >
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded px-3 py-3 text-title font-semibold text-fg-hi hover:bg-surface-2"
            >
              {item.label}
            </Link>
          ))}
          <a href={site.resume.href} download className="rounded px-3 py-3 text-title font-semibold text-fg-hi">
            {site.resume.label}
          </a>
        </nav>
      )}
    </header>
  );
}
