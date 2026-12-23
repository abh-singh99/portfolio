'use client';

import { useState } from 'react';
import { receipt } from '@/content/home';
import { COUPON_PCT, money, price } from '@/lib/lab/checkout';
import { useLab } from '@/components/lab/LabProvider';

type Line = keyof typeof receipt.lines;
const LINES: Line[] = ['subtotal', 'discount', 'vat', 'total'];

// Both builds of the Test Lab checkout, same order: 1.0 has the VAT defect, 1.1
// is the fix. The receipt prints whatever that code returns.
const shipped = price(2, COUPON_PCT, '1.0');
const correct = price(2, COUPON_PCT, '1.1');
const amount = (l: Line, o: typeof shipped) => (l === 'discount' ? `−${money(o.discount)}` : money(o[l]));

// A receipt with one wrong line. The visitor picks the line they would report.
export function Receipt() {
  const { open } = useLab();
  const [picked, setPicked] = useState<Line | null>(null);
  const [tries, setTries] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const solved = picked === 'vat';

  function pick(l: Line) {
    if (solved) return;
    setTries((n) => n + 1);
    setPicked(l);
  }

  const message = !picked
    ? receipt.prompt
    : picked !== 'vat'
      ? receipt.miss[picked]
      : gaveUp
        ? receipt.shown
        : tries === 1
          ? receipt.foundFirst
          : receipt.found;

  return (
    <div className="receipt-slot">
      <div className="receipt on-paper" data-solved={solved || undefined}>
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-title font-semibold text-fg-hi">{receipt.title}</h2>
          <p className="text-body text-fg">{receipt.brief}</p>
        </div>

        <ul className="flex flex-col gap-1" aria-label={receipt.shop}>
          {LINES.map((l) => {
            const changed = solved && shipped[l] !== correct[l];
            return (
              <li key={l}>
                <button
                  type="button"
                  onClick={() => pick(l)}
                  aria-disabled={solved || undefined}
                  data-state={picked === l ? (l === 'vat' ? 'found' : 'miss') : undefined}
                  className={`receipt-line text-body ${l === 'total' ? 'font-semibold' : ''}`}
                >
                  <span>{receipt.lines[l]}</span>
                  <span className="flex flex-wrap justify-end gap-x-2 tabular-nums">
                    {changed && (
                      <s>
                        <span className="sr-only">{receipt.wrong} </span>
                        {amount(l, shipped)}
                      </s>
                    )}
                    <span className={changed ? 'font-semibold' : ''}>{amount(l, changed ? correct : shipped)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex min-h-36 flex-col justify-between gap-4">
          <p role="status" className="text-body font-medium text-fg-hi">
            {message}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {solved && (
              <button
                type="button"
                data-press
                onClick={() => open('functional')}
                className="rounded-full bg-accent px-5 py-3 text-body font-semibold text-accent-on hover:bg-accent-hi"
              >
                {receipt.more}
              </button>
            )}
            {/* A plain link to the report, so the answer is there without script too. */}
            <a
              href="#bug-report"
              onClick={(e) => {
                if (solved) return;
                e.preventDefault();
                // Lenis follows anchor clicks from window even when prevented.
                e.stopPropagation();
                setGaveUp(true);
                setPicked('vat');
              }}
              className="rounded py-2 text-body font-medium text-fg-hi underline decoration-2 underline-offset-4 hover:text-flame"
            >
              {solved ? receipt.report : receipt.giveUp}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
