'use client';

import { useRef, useState } from 'react';
import { functionalLab } from '@/content/lab';
import { COUPON, EMPTY, VALID, expose, money, submit as submitTo, type CheckoutForm, type DefectId, type Field, type Submission } from '@/lib/lab/checkout';
import { BrowserWindow, Guide, Html, Pill, RealWork } from '../chrome';
import { CheckoutPage } from '../CheckoutPage';
import { useKept } from '../kept';
import { useLab } from '../LabProvider';
import { useMedia, WIDE } from '../responsive';

const total = functionalLab.defects.length;
const sevTone = (s: string) => (s === 'Critical' ? 'fail' : s === 'Major' ? 'warn' : undefined);
const byId = (id: DefectId) => functionalLab.defects.find((d) => d.id === id)!;
// The money first, then the fields in the order they appear.
const NEXT: DefectId[] = ['BUG-05', 'BUG-01', 'BUG-02', 'BUG-03', 'BUG-04', 'BUG-06'];

type Verdict = { hits: { id: DefectId; isNew: boolean }[]; plain: string[] };

function plain(id: DefectId, form: CheckoutForm) {
  if (id !== 'BUG-05') return functionalLab.plain[id]();
  return functionalLab.plain[id](money(submitTo(form, '1.1').order!.vat), money(submitTo(form, '1.0').order!.vat));
}

export function FunctionalLab() {
  const { markDone } = useLab();
  // Side panels open beside the shop on wide screens; on narrow ones they
  // collapse to one line, the rules above the shop and the board under it.
  const wide = useMedia(WIDE);
  const verdictRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<CheckoutForm>(EMPTY);
  const [result, setResult] = useState<Submission | null>(null);
  const [found, setFound] = useKept<Map<DefectId, string>>('checkout', new Map());
  const [hints, setHints] = useState<Set<string>>(new Set());
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  // An edit retires the last confirmation and that field's own error. Other
  // errors stay, so the form doesn't jump under the typing.
  const change = (next: CheckoutForm) => {
    const errors = { ...result?.errors };
    (Object.keys(next) as Field[]).forEach((f) => next[f] !== form[f] && delete errors[f]);
    setForm(next);
    if (result) setResult({ ...result, settled: false, errors });
  };

  const submit = () => {
    const { result: r, hits } = expose(form);
    setResult(r);
    const next = new Map(found);
    hits.forEach((h) => !next.has(h.id) && next.set(h.id, h.input));
    setVerdict({ hits: hits.map((h) => ({ id: h.id, isNew: !found.has(h.id) })), plain: hits.map((h) => plain(h.id, form)) });
    setFound(next);
    if (next.size === total) markDone('functional');
    requestAnimationFrame(() =>
      verdictRef.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }),
    );
  };

  const n = found.size;
  const next = NEXT.find((id) => !found.has(id));
  const board = [...functionalLab.defects].sort((a, b) => Number(found.has(b.id as DefectId)) - Number(found.has(a.id as DefectId)));

  return (
    <>
      <Guide text={n === total ? functionalLab.finish : n ? functionalLab.progress(n, total) : functionalLab.start} finished={n === total} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <details className="lab-panel lab-disclosure min-w-0 lg:col-start-2" open={wide}>
          <summary className="lab-panel-h text-label font-semibold text-fg-hi">
            The rules
            <span className="ml-auto font-mono text-caption font-normal text-fg-muted">{functionalLab.requirements.length} requirements</span>
          </summary>
          <ol className="flex list-decimal flex-col gap-1.5 py-3 pr-4 pl-9 text-body-sm text-fg">
            {functionalLab.requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </details>

        <BrowserWindow
          className="lg:col-start-1 lg:row-span-2 lg:row-start-1"
          tab="Checkout · Apex Parts"
          favicon="#c8102e"
          url="shop.apex-parts.test/checkout"
        >
          <CheckoutPage
            idPrefix="fx"
            form={form}
            result={result}
            onChange={change}
            onSubmit={submit}
            onFillValid={() => {
              setForm(VALID);
              setResult(null);
              setVerdict(null);
            }}
            onAddCoupon={() => change({ ...form, coupon: COUPON })}
            verdict={
              <div ref={verdictRef} aria-live="polite" className="scroll-mb-4">
                {verdict && (
                  <div className={`shop-verdict ${verdict.hits.length ? 'is-bug' : ''}`}>
                    {verdict.hits.length === 0 && (
                      <>
                        <p>{functionalLab.noDefect}</p>
                        {next && (
                          <p>
                            <b>{functionalLab.tryNext}</b> <Html html={byId(next).hint} />
                          </p>
                        )}
                      </>
                    )}
                    {verdict.hits.map((h, i) => (
                      <p key={h.id}>
                        <b>{h.isNew ? functionalLab.isNew : functionalLab.again}</b> {verdict.plain[i]}
                      </p>
                    ))}
                    <small>{functionalLab.count(n, total)}</small>
                  </div>
                )}
              </div>
            }
          />
        </BrowserWindow>

        <details className="lab-panel lab-disclosure min-w-0 lg:col-start-2" open={wide}>
          <summary className="lab-panel-h text-label font-semibold text-fg-hi">
            Bug board · build 1.0
            <span className="ml-auto">
              <Pill tone={n === total ? 'pass' : n ? 'warn' : undefined}>
                {n} / {total} found
              </Pill>
            </span>
          </summary>
          <ul className="flex flex-col gap-2 p-3">
            {board.map((d) => {
              const input = found.get(d.id as DefectId);
              return (
                <li key={d.id} className={`bug-card ${input ? 'is-found' : 'is-locked'}`}>
                  <div className="flex items-center justify-between gap-2 font-mono text-caption text-fg-muted">
                    <span>
                      {d.id} · {d.area}
                    </span>
                    {input ? <Pill tone={sevTone(d.severity)}>{d.severity}</Pill> : <Pill>Not found</Pill>}
                  </div>
                  {input ? (
                    <>
                      <p className="font-semibold text-fg-hi">{d.title}</p>
                      <dl>
                        <dt>Input</dt>
                        <dd className="font-mono">{input}</dd>
                        <dt>Expected</dt>
                        <dd>{d.expected}</dd>
                        <dt>Actual</dt>
                        <dd className="text-error">{d.actual}</dd>
                        <dt>Technique</dt>
                        <dd>{d.technique}</dd>
                      </dl>
                    </>
                  ) : hints.has(d.id) ? (
                    <Html as="p" html={d.hint} className="text-fg-muted" />
                  ) : (
                    <button
                      type="button"
                      aria-label={`Show hint for ${d.id}`}
                      className="min-h-6 w-fit text-caption font-semibold text-link hover:text-link-hi"
                      onClick={() => setHints(new Set(hints).add(d.id))}
                    >
                      Show hint
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      </div>
      <RealWork text={functionalLab.real} />
    </>
  );
}
