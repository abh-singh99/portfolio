'use client';

import { useEffect, useRef } from 'react';
import { testLab, type LabId } from '@/content/lab';
import { pauseScroll, resumeScroll } from '@/lib/scroll';

// The demo window while its code downloads, or when it can't. Part of the page's
// own script, so it needs nothing from the network. It fades in after a moment,
// so a demo that is already there opens without a flash.
export function LabLoading({ id, failed, retry, close }: { id: LabId; failed: boolean; retry: () => void; close: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const card = testLab.cards.find((c) => c.id === id)!;

  useEffect(() => {
    box.current?.focus();
    pauseScroll();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = before;
      resumeScroll();
    };
  }, []);

  return (
    <>
      <div className="lab-overlay is-loading fixed inset-0 z-50" onClick={close} />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={card.title}
        tabIndex={-1}
        className="lab-modal is-loading fixed z-50 flex flex-col focus:outline-none"
        onKeyDown={(e) => {
          if (e.key === 'Escape') close();
          if (e.key !== 'Tab') return;
          // Keep the keyboard inside the window.
          const items = [...box.current!.querySelectorAll('button')];
          const at = items.indexOf(document.activeElement as HTMLButtonElement);
          e.preventDefault();
          items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <p className="mr-auto text-body font-semibold text-fg-hi">{card.title}</p>
          <button
            type="button"
            aria-label={testLab.close}
            onClick={close}
            className="grid size-9 flex-none place-items-center rounded-full border border-line-hi text-heading leading-none text-fg-hi hover:bg-surface-2 sm:size-10"
          >
            ×
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
          <div role="status" className="lab-loading-guide">
            <p className="text-body font-medium text-fg-hi">{failed ? testLab.failed : testLab.loading}</p>
          </div>
          {failed ? (
            <div className="flex flex-wrap gap-3">
              <button type="button" className="lab-btn is-solid" onClick={retry}>
                {testLab.retry}
              </button>
              <button type="button" className="lab-btn" onClick={close}>
                {testLab.back}
              </button>
            </div>
          ) : (
            <div className="lab-loading-window" aria-hidden="true" />
          )}
        </div>
      </div>
    </>
  );
}
