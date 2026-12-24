'use client';

import { useRef, useState } from 'react';
import { apiLab } from '@/content/lab';
import {
  PRESETS,
  STATUS_TEXT,
  assertResponse,
  newState,
  route,
  testScript,
  type ApiResponse,
  type Assertion,
  type Expectation,
  type Method,
} from '@/lib/lab/api';
import { BrowserWindow, Explain, Guide, RealWork } from '../chrome';
import { useKept } from '../kept';
import { WIDE } from '../responsive';
import { pause, useAlive, useLab } from '../LabProvider';

type Edit = { exp: Expectation; keysText: string };
type Run = { id: string; res: ApiResponse; checks: Assertion[] };
const statusClass = (s: number, failed: boolean) => (failed ? 'c-bad' : s < 300 ? 'c-ok' : 'c-warn');

export function ApiLab() {
  const alive = useAlive();
  const { markDone } = useLab();
  const [state] = useState(newState);
  const [presetId, setPresetId] = useState('unknown');
  const preset = PRESETS.find((p) => p.id === presetId)!;
  const [method, setMethod] = useState<Method>(preset.method);
  const [path, setPath] = useState(preset.path);
  const [headers, setHeaders] = useState(preset.headers);
  const [body, setBody] = useState(preset.body);
  // Checks the visitor changed, by request. The collection run uses them too.
  const [edits, setEdits] = useKept<Record<string, Edit>>('api.edits', {});
  const checksFor = (id: string) => edits[id]?.exp ?? PRESETS.find((p) => p.id === id)!.exp;
  const exp = checksFor(presetId);
  const keysText = edits[presetId]?.keysText ?? exp.keys.join(', ');
  const edit = (next: Partial<Expectation>, text = keysText) => setEdits({ ...edits, [presetId]: { exp: { ...exp, ...next }, keysText: text } });
  const [reqTab, setReqTab] = useState<'headers' | 'body' | 'tests'>('tests');
  const [resTab, setResTab] = useState<'body' | 'tests' | 'headers'>('body');
  const [last, setLast] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useKept('api.found', false);
  const [collection, setCollection] = useState<Run[] | null>(null);
  const [finished, setFinished] = useKept<{ failed: number; edited: boolean } | null>('api.done', null);

  const load = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!;
    setPresetId(id);
    setMethod(p.method);
    setPath(p.path);
    setHeaders(p.headers);
    setBody(p.body);
    setLast(null);
    setCollection(null);
    setReqTab(p.method === 'GET' ? 'tests' : 'body');
  };

  // The answer lands below the request, out of sight on phones and short laptops.
  const respRef = useRef<HTMLDivElement>(null);
  const showAnswer = () => {
    const block = matchMedia(WIDE).matches ? 'nearest' : 'start';
    requestAnimationFrame(() =>
      respRef.current?.scrollIntoView({ block, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }),
    );
  };

  const send = async () => {
    setBusy(true);
    setCollection(null);
    const res = route({ method, path, headers, body }, state);
    await pause(Math.min(res.ms, 450));
    if (!alive.current) return;
    const checks = assertResponse(res, exp);
    const failed = checks.some((c) => !c.pass);
    setLast({ id: presetId, res, checks });
    setResTab(failed ? 'tests' : 'body');
    setBusy(false);
    showAnswer();
    if (presetId === 'unknown' && res.status === 200 && res.body === 'null') setFound(true);
  };

  const runCollection = async () => {
    setBusy(true);
    setCollection([]);
    const s = newState();
    const runs: Run[] = [];
    for (const p of PRESETS) {
      const res = route(p, s);
      await pause(Math.min(res.ms, 260));
      if (!alive.current) return;
      runs.push({ id: p.id, res, checks: assertResponse(res, checksFor(p.id)) });
      setCollection([...runs]);
    }
    setBusy(false);
    setFinished({ failed: runs.filter((r) => r.checks.some((c) => !c.pass)).length, edited: Object.keys(edits).length > 0 });
    markDone('api');
    showAnswer();
  };

  const script = testScript(exp);
  const sending = busy && !collection;
  const running = busy && !!collection;
  const failedCount = last ? last.checks.filter((c) => !c.pass).length : 0;
  const folders = [...new Set(PRESETS.map((p) => p.folder))];
  const collFails = collection?.filter((r) => r.checks.some((c) => !c.pass)).length ?? 0;

  const bad = (r: Run) => r.checks.some((c) => !c.pass);
  const failures = collection?.filter(bad) ?? [];
  const passes = collection?.filter((r) => !bad(r)) ?? [];
  const runRow = (r: Run) => {
    const p = PRESETS.find((x) => x.id === r.id)!;
    const missed = r.checks.filter((c) => !c.pass);
    return (
      <li key={r.id}>
        <span>
          {p.name}
          <small>
            {p.method} {p.path}
          </small>
        </span>
        <span className={`font-mono ${statusClass(r.res.status, false)}`}>{r.res.status}</span>
        <span className="font-mono">{r.res.ms} ms</span>
        <span className={`api-badge ${missed.length ? 'f' : 'p'}`}>{missed.length ? 'FAIL' : 'PASS'}</span>
        {missed.length > 0 && (
          <span className="why">
            {p.plain && !edits[p.id] && <b className="block text-[13.5px]">{p.plain}</b>}
            {missed.map((m) => `${m.label} (${m.detail})`).join(' · ')}
          </span>
        )}
      </li>
    );
  };

  return (
    <>
      <Guide
        finished={!!finished && !running}
        text={
          running
            ? apiLab.running(Math.min(collection.length + 1, PRESETS.length), PRESETS.length)
            : finished
              ? finished.edited
                ? apiLab.finishEdited(PRESETS.length - finished.failed, finished.failed)
                : apiLab.finish
              : found
                ? apiLab.found
                : presetId === 'unknown'
                  ? apiLab.start
                  : apiLab.ownRequest
        }
        action={
          running || finished
            ? undefined
            : found || presetId !== 'unknown'
              ? { label: apiLab.runAction, onClick: runCollection, disabled: busy }
              : { label: apiLab.sendAction, onClick: send, disabled: busy }
        }
      />
      <BrowserWindow
        tab="Apex Parts API · QA workspace"
        favicon="#ff6c37"
        url="api-client.app/workspace/apex-qa/collection"
      >
        <div className="api">
          <aside className="api-side" aria-label="Collection">
            <div className="api-side-h">
              <span>Apex API</span>
              <button type="button" className="api-run" onClick={runCollection} disabled={busy}>
                Run collection
              </button>
            </div>
            {folders.map((f) => (
              <div key={f}>
                <p className="api-folder">▾ {f}</p>
                {PRESETS.filter((p) => p.folder === f).map((p) => {
                  const r = collection?.find((x) => x.id === p.id);
                  const bad = r?.checks.some((c) => !c.pass);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => load(p.id)}
                      className={p.id === presetId ? 'is-on' : ''}
                    >
                      <span className={`api-m ${p.method}`}>{p.method}</span>
                      {p.name}
                      {r && <span className={`res ${bad ? 'c-bad' : 'c-ok'}`}>{bad ? 'FAIL' : 'PASS'}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>

          <section className="api-main" aria-label="Request">
            {/* Narrow screens: the collection becomes a picker instead of a sidebar. */}
            <div className="api-picker">
              <label className="sr-only" htmlFor="api-pick">
                Request
              </label>
              <select id="api-pick" value={presetId} onChange={(e) => load(e.target.value)}>
                {folders.map((f) => (
                  <optgroup key={f} label={f}>
                    {PRESETS.filter((p) => p.folder === f).map((p) => {
                      const r = collection?.find((x) => x.id === p.id);
                      const mark = r ? (r.checks.some((c) => !c.pass) ? ' · FAIL' : ' · PASS') : '';
                      return (
                        <option key={p.id} value={p.id}>
                          {p.method} {p.name}
                          {mark}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
              <button type="button" className="api-run" onClick={runCollection} disabled={busy}>
                Run collection
              </button>
            </div>
            <div className="api-reqtab">
              <span>
                <b className={`api-m ${method}`} style={{ width: 'auto' }}>{method}</b> {preset.name}
              </span>
            </div>
            <div className="api-line">
              <div className="api-line-grp">
                <select aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value as Method)} className={`api-method ${method}`}>
                  {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <input aria-label="Request URL" value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false} />
              </div>
              <button type="button" className="api-send" onClick={send} disabled={busy}>
                {sending ? 'Sending…' : 'Send'}
              </button>
            </div>
            <div className="api-sub" role="tablist" aria-label="Request details">
              {(['headers', 'body', 'tests'] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={reqTab === t} onClick={() => setReqTab(t)}>
                  {t === 'headers' ? 'Headers' : t === 'body' ? 'Body' : (
                    <>
                      Tests <span className="n">●</span>
                    </>
                  )}
                </button>
              ))}
            </div>
            <div className="api-pane">
              {reqTab === 'headers' && <textarea aria-label="Request headers" value={headers} onChange={(e) => setHeaders(e.target.value)} spellCheck={false} />}
              {reqTab === 'body' && (
                <textarea aria-label="Request body" value={body} onChange={(e) => setBody(e.target.value)} spellCheck={false} placeholder="This request has no body" />
              )}
              {reqTab === 'tests' && (
                <>
                  <div className="api-asserts">
                    <label>
                      Expected status
                      <input inputMode="numeric" value={exp.status} onChange={(e) => edit({ status: Number(e.target.value) || 0 })} />
                    </label>
                    <label>
                      Max time (ms)
                      <input inputMode="numeric" value={exp.maxMs} onChange={(e) => edit({ maxMs: Number(e.target.value) || 0 })} />
                    </label>
                    <label>
                      Body keys
                      <input
                        value={keysText}
                        onChange={(e) => edit({ keys: e.target.value.split(',').map((k) => k.trim()).filter(Boolean) }, e.target.value)}
                      />
                    </label>
                  </div>
                  {edits[presetId] && (
                    <p className="api-edited">
                      {apiLab.edited}
                      <button
                        type="button"
                        onClick={() => {
                          const rest = { ...edits };
                          delete rest[presetId];
                          setEdits(rest);
                        }}
                      >
                        {apiLab.reset}
                      </button>
                    </p>
                  )}
                  <pre className="api-code" tabIndex={0} aria-label="Generated test script">{script}</pre>
                </>
              )}
            </div>

            <div className="api-resp" ref={respRef}>
              {collection ? (
                <>
                  <div className="api-resp-h">
                    <div className="api-sub">
                      <span className="py-[7px] text-[#202124] shadow-[inset_0_-2px_0_#ff5722]">Collection run</span>
                    </div>
                    <div className="api-meta" role="status">
                      <span>Requests: <b>{collection.length}/{PRESETS.length}</b></span>
                      <span>Passed: <b className="c-ok">{collection.length - collFails}</b></span>
                      <span>Failed: <b className="c-bad">{collFails}</b></span>
                    </div>
                  </div>
                  {/* Failures first once the run is over; what passed folds away. */}
                  <ul className="api-runner">{(running ? collection : failures).map(runRow)}</ul>
                  {!running && passes.length > 0 && (
                    <details className="api-rest">
                      <summary>{apiLab.passed(passes.length)}</summary>
                      <ul className="api-runner">{passes.map(runRow)}</ul>
                    </details>
                  )}
                </>
              ) : last ? (
                <>
                  <p className="api-contract">
                    <span>
                      <b>{apiLab.contract}:</b> {preset.contract}.
                    </span>
                    <span>
                      <b>{apiLab.got}:</b>{' '}
                      <span className={failedCount ? 'c-bad' : 'c-ok'}>
                        {last.res.status} {STATUS_TEXT[last.res.status]}
                        {!last.res.body || last.res.body === 'null' ? `, with ${apiLab.empty}` : ''}, in {last.res.ms} ms.
                      </span>
                    </span>
                  </p>
                  <div className="api-resp-h">
                    <div className="api-sub" role="tablist" aria-label="Response">
                      {(['body', 'headers', 'tests'] as const).map((t) => (
                        <button key={t} type="button" role="tab" aria-selected={resTab === t} onClick={() => setResTab(t)}>
                          {t === 'body' ? 'Body' : t === 'headers' ? `Headers (${Object.keys(last.res.headers).length})` : (
                            <>
                              Test Results <span className={failedCount ? 'c-bad' : 'n'}>({last.checks.length - failedCount}/{last.checks.length})</span>
                            </>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="api-meta" role="status">
                      <span>Status: <b className={statusClass(last.res.status, failedCount > 0)}>{last.res.status} {STATUS_TEXT[last.res.status]}</b></span>
                      <span>Time: <b className={last.res.ms < exp.maxMs ? 'c-ok' : 'c-bad'}>{last.res.ms} ms</b></span>
                      <span>Size: <b>{last.res.body.length + 180} B</b></span>
                    </div>
                  </div>
                  {resTab === 'body' && <pre tabIndex={0} aria-label="Response body">{last.res.body || '(empty body)'}</pre>}
                  {resTab === 'headers' && (
                    <pre tabIndex={0} aria-label="Response headers">
                      {Object.entries(last.res.headers).map(([k, v]) => `${k}: ${v}`).join('\n') || '(no headers)'}
                    </pre>
                  )}
                  {resTab === 'tests' && (
                    <ul className="api-results">
                      {last.checks.map((c) => (
                        <li key={c.label}>
                          <span className={`api-badge ${c.pass ? 'p' : 'f'}`}>{c.pass ? 'PASS' : 'FAIL'}</span>
                          <span>
                            {c.label} <span className="c-warn">({c.detail})</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <p className="api-empty">{sending ? 'Sending…' : `${apiLab.contract}: ${preset.contract}.`}</p>
              )}
            </div>
          </section>
        </div>
      </BrowserWindow>
      <Explain
        html={finished && !finished.edited ? `${apiLab.unknown} ${apiLab.slow}` : found ? apiLab.unknown : apiLab.intro}
        tone={found || (finished && !finished.edited) ? 'bad' : 'info'}
      />
      <RealWork text={apiLab.real} />
    </>
  );
}
