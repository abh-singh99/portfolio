'use client';

import { useEffect, useState } from 'react';
import { boundaryLab } from '@/content/lab';
import { accepts, coverage, sets } from '@/lib/lab/boundary';
import type { Build } from '@/lib/lab/checkout';
import { BrowserWindow, Guide, Pill, RealWork } from '../chrome';
import { useKept } from '../kept';
import { useLab } from '../LabProvider';
import { useMedia, WIDE } from '../responsive';

const MIN = 18;
const MAX = 70;
const EDGES = [
  { label: boundaryLab.low, cells: [MIN - 1, MIN, MIN + 1] },
  { label: boundaryLab.high, cells: [MAX - 1, MAX, MAX + 1] },
];
const inRule = (v: number) => v >= MIN && v <= MAX;

function comment(v: number, right: boolean) {
  const w = boundaryLab.verdict;
  if (!right) return w.wrong;
  if (v === MIN || v === MAX) return w.edge;
  if ([MIN - 1, MIN + 1, MAX - 1, MAX + 1].includes(v)) return w.near;
  return inRule(v) ? w.inside : w.outside;
}

export function BoundaryLab() {
  const { markDone } = useLab();
  const wide = useMedia(WIDE);
  const [build, setBuild] = useState<Build>('1.0');
  const [values, setValues] = useKept<number[]>('boundary', []);
  const [found, setFound] = useKept('boundary.found', false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [last, setLast] = useState<number | null>(null);

  const right = (v: number) => accepts(v, MIN, MAX, build) === inRule(v);
  const add = (list: number[]) => {
    setValues([...new Set([...values, ...list])]);
    if (list.some((v) => !right(v))) setFound(true);
  };
  const test = (v: number) => {
    setError('');
    setLast(v);
    setInput('');
    add([v]);
  };
  const check = () => {
    if (/^-?\d{1,4}$/.test(input.trim())) return test(parseInt(input, 10));
    setLast(null); // The previous answer must not sit under an error for this one.
    setError(boundaryLab.invalid);
  };

  useEffect(() => {
    if (found) markDone('boundary');
  }, [found, markDone]);

  const cov = coverage(MIN, MAX, values);
  const core = cov.filter((c) => c.core && c.hit).length;
  const cells = EDGES.flatMap((e) => e.cells);
  const others = values.filter((v) => !cells.includes(v)).sort((a, b) => a - b);
  const state = (v: number) => (!values.includes(v) ? 'untested' : !right(v) ? 'wrong' : accepts(v, MIN, MAX, build) ? 'accepted' : 'rejected');

  const text =
    build === '1.1' && found ? boundaryLab.fixed : found ? (core === 4 ? boundaryLab.finish : boundaryLab.found) : values.length ? boundaryLab.keepGoing : boundaryLab.start;

  return (
    <>
      <Guide text={text} finished={found} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <BrowserWindow tab="Book a track day · Apex Parts" favicon="#c8102e" url="shop.apex-parts.test/track-days/silverstone">
          <div className="shop">
            <div className="shop-nav">
              <span className="shop-logo">
                APEX<i>/</i>PARTS
              </span>
            </div>
            <div className="flex flex-col gap-3 p-5">
              <h3>Silverstone track day</h3>
              <p style={{ color: '#555', fontSize: 13 }}>Open to drivers aged 18 to 70 on the day. Full UK licence required.</p>
              <form
                className="flex flex-wrap items-end gap-2"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  check();
                }}
              >
                <div className="shop-field">
                  <label htmlFor="bva-age">{boundaryLab.field}</label>
                  <input
                    id="bva-age"
                    inputMode="numeric"
                    autoComplete="off"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    style={{ width: 130 }}
                    aria-invalid={!!error}
                    aria-describedby="bva-err"
                  />
                </div>
                <button type="submit" className="shop-cta">
                  Check eligibility
                </button>
              </form>
              <span className="shop-err" id="bva-err" role="alert">
                {error}
              </span>
              <div aria-live="polite">
                {last !== null && (
                  <>
                    <p className={`shop-confirm ${accepts(last, MIN, MAX, build) ? '' : 'is-bad'}`} style={{ margin: 0 }}>
                      Age {last}: {accepts(last, MIN, MAX, build) ? 'eligible. You can book this day.' : 'not eligible for this track day.'}
                    </p>
                    <p className={`shop-verdict ${right(last) ? '' : 'is-bug'}`}>{comment(last, right(last))}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </BrowserWindow>

        <div className="lab-panel flex flex-col">
          <div className="lab-panel-h justify-between">
            <span className="text-label font-semibold text-fg-hi">Ages you’ve tested</span>
            <label className="flex items-center gap-2 text-caption text-fg-muted">
              Build under test
              <select
                value={build}
                onChange={(e) => setBuild(e.target.value as Build)}
                className="rounded border border-line-hi bg-surface-2 px-2 py-1 text-caption text-fg-hi"
              >
                <option value="1.0">1.0 (current)</option>
                <option value="1.1">1.1 (fixed)</option>
              </select>
            </label>
          </div>
          <div className="flex flex-col gap-5 p-4">
            <div className="edges">
              {EDGES.map((e) => (
                <div key={e.label} role="group" aria-label={e.label} className="flex flex-col gap-2">
                  <p className="text-body-sm font-semibold text-fg-hi">{e.label}</p>
                  <div className="edge-cells">
                    {e.cells.map((v) => (
                      <button key={v} type="button" className="edge-cell" data-state={state(v)} onClick={() => test(v)}>
                        <b>{v}</b> <span>{boundaryLab.states[state(v)]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {others.length > 0 && (
              <p className="text-body-sm text-fg">
                <b className="font-semibold text-fg-hi">{boundaryLab.others}:</b>{' '}
                {others.map((v) => `${v} (${boundaryLab.states[state(v)].toLowerCase()})`).join(', ')}
              </p>
            )}
            <details className="lab-disclosure border-t border-line pt-3" open={wide && found}>
              <summary className="flex min-h-8 items-center gap-2 text-body-sm font-semibold text-fg-hi">
                {boundaryLab.how}
                <span className="ml-auto">
                  <Pill tone={core === 4 ? 'pass' : core ? 'warn' : undefined}>edges {core}/4</Pill>
                </span>
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <p className="text-body-sm text-fg">{boundaryLab.howText}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="lab-btn" onClick={() => add(sets.two(MIN, MAX))}>2-value</button>
                  <button type="button" className="lab-btn" onClick={() => add(sets.three(MIN, MAX))}>3-value</button>
                  <button type="button" className="lab-btn" onClick={() => add(sets.robust(MIN, MAX))}>Robust</button>
                </div>
                <ul className="flex flex-col gap-1.5 text-body-sm">
                  {cov.map((c) => (
                    <li key={c.label} className="flex items-center gap-2">
                      <Pill tone={c.hit ? 'pass' : undefined}>{c.hit ? 'Tested' : 'Missing'}</Pill>
                      <span className={c.core ? 'text-fg' : 'text-fg-muted'}>{c.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
      <RealWork text={boundaryLab.real} />
    </>
  );
}
