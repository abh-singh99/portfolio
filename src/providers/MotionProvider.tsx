'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setLenis } from '@/lib/scroll';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// One scroll clock: Lenis is driven by the GSAP ticker so ScrollTrigger and
// smooth scroll never drift apart. Under reduced motion neither is constructed.
function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ anchors: true, lerp: 0.12 });
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, []);
}

// One motion context per route, reverted on navigation so no tween outlives
// the page that owns it. Blocks marked data-rise settle into place as they
// enter. Only position moves: nothing is ever hidden waiting for a scroll.
function useRise(pathname: string) {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const below = gsap.utils
        .toArray<HTMLElement>('[data-rise]')
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
      gsap.set(below, { y: 40 });
      ScrollTrigger.batch(below, {
        start: 'top bottom',
        once: true,
        onEnter: (els) => gsap.to(els, { y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, clearProps: 'transform' }),
      });
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [pathname]);
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useSmoothScroll();
  useRise(pathname);
  return <>{children}</>;
}
