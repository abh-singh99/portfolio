'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { LabId } from '@/content/lab';
import { LabLoading } from './LabLoading';

// The demos are most of the page's script, so they load when a visitor shows
// interest (hover, focus) or opens one, not with the page.
const loadModal = () => import('./LabModal').then((m) => m.LabModal);

type LabContext = {
  active: LabId | null;
  open: (id: LabId) => void;
  setActive: (id: LabId) => void;
  close: () => void;
  done: ReadonlySet<LabId>;
  markDone: (id: LabId) => void;
  preload: () => void;
  /** Puts focus back on whatever opened the demo. */
  returnFocus: () => void;
};

const Ctx = createContext<LabContext | null>(null);
const KEY = 'test-lab-done';

// Which demo is open, and which ones this visitor has finished. Progress is a
// per-browser convenience, so storage failures are ignored.
export function LabProvider({ children }: { children: React.ReactNode }) {
  const [active, setActiveState] = useState<LabId | null>(null);
  const [Modal, setModal] = useState<React.ComponentType | null>(null);
  const [failed, setFailed] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const [done, setDone] = useState<Set<LabId>>(new Set());

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      if (Array.isArray(saved)) setDone(new Set(saved));
    } catch {}
  }, []);

  const markDone = useCallback((id: LabId) => {
    setDone((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev).add(id);
      try {
        localStorage.setItem(KEY, JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, []);

  // A download that fails is reported inside the window and can be retried. It
  // must never reach React as an error: that would take the whole page down.
  const load = () => {
    setFailed(false);
    loadModal().then(
      (m) => setModal(() => m),
      () => setFailed(true),
    );
  };
  const close = () => setActiveState(null);
  const returnFocus = () => {
    opener.current?.focus();
    opener.current = null;
  };

  const value: LabContext = {
    active,
    open: (id) => {
      opener.current = document.activeElement as HTMLElement | null;
      setActiveState(id);
      if (!Modal) load();
    },
    setActive: setActiveState,
    close,
    done,
    markDone,
    preload,
    returnFocus,
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      {Modal ? (
        <Modal />
      ) : (
        active && (
          <LabLoading
            id={active}
            failed={failed}
            retry={load}
            close={() => {
              close();
              returnFocus();
            }}
          />
        )
      )}
    </Ctx.Provider>
  );
}

const preload = () => void loadModal().catch(() => {});

export function useLab() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useLab must be used inside LabProvider');
  return ctx;
}

/** True while the component is mounted; async demo steps check it before updating. */
export function useAlive() {
  const [ref] = useState(() => ({ current: true }));
  useEffect(() => {
    ref.current = true;
    return () => {
      ref.current = false;
    };
  }, [ref]);
  return ref;
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Demo pacing; instant under reduced motion. */
export const pause = (ms: number) => new Promise((r) => setTimeout(r, reduced() ? 0 : ms));
