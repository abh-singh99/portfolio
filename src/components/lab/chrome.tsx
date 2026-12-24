'use client';

import { testLab } from '@/content/lab';
import { site } from '@/content/site';
import { useLab } from './LabProvider';

// Shared pieces of the Test Lab: the coach strip, explanation callouts and
// window frames that imitate a desktop browser and a code editor.

export function Html({ html, className, role, as: Tag = 'span' }: { html: string; className?: string; role?: string; as?: 'span' | 'p' | 'div' }) {
  // Lab copy is authored in src/content/lab.ts and may contain <b> and <span>.
  return <Tag className={className} role={role} dangerouslySetInnerHTML={{ __html: html }} />;
}

// What to do now, pinned to the top of the window. One sentence and, when there
// is an obvious next click, the button for it. A finished demo offers the next.
export function Guide({ text, action, finished }: { text: string; action?: { label: string; onClick: () => void; disabled?: boolean }; finished?: boolean }) {
  return (
    <div className={`lab-guide ${finished ? 'is-done' : ''}`}>
      <Html html={text} as="p" role="status" className="lab-guide-say" />
      {(action || finished) && (
        <div className="lab-guide-act">
          {action && (
            <button type="button" className={`lab-btn ${finished ? '' : 'is-solid'}`} onClick={action.onClick} disabled={action.disabled}>
              {action.label}
            </button>
          )}
          {finished && <NextDemo />}
        </div>
      )}
    </div>
  );
}

function NextDemo() {
  const { active, setActive, close } = useLab();
  const next = testLab.cards[testLab.cards.findIndex((c) => c.id === active) + 1];
  if (!next)
    return (
      <>
        <button type="button" className="lab-btn is-solid" onClick={close}>
          {testLab.back}
        </button>
        <a className="lab-btn" href={`mailto:${site.email}`}>
          {testLab.email}
        </a>
      </>
    );
  return (
    <button
      type="button"
      className="lab-btn is-solid"
      onClick={() => {
        setActive(next.id);
        // This button goes away with its demo, so focus moves to the new tab.
        requestAnimationFrame(() => document.querySelector<HTMLElement>('.lab-tab[data-state="active"]')?.focus({ preventScroll: true }));
      }}
    >
      {testLab.next} {next.title} <span aria-hidden="true">→</span>
    </button>
  );
}

export function Explain({ html, tone = 'info' }: { html: string; tone?: 'info' | 'good' | 'bad' }) {
  return <Html as="p" html={html} className={`lab-explain is-${tone}`} />;
}

export function RealWork({ text }: { text: string }) {
  return <p className="lab-real">{text}</p>;
}

function Lights() {
  return (
    <span className="win-lights" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function BrowserWindow({
  tab,
  favicon,
  url,
  extraTabs = [],
  controlled,
  tools,
  children,
  className = '',
}: {
  tab: string;
  favicon: string;
  url: string;
  extraTabs?: [string, string][];
  controlled?: boolean;
  tools?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const [host, ...path] = url.split('/');
  return (
    <div className={`win ${className}`}>
      <div className="win-top">
        <Lights />
        <div className="win-tab">
          <span className="win-fav" style={{ background: favicon }} aria-hidden="true" />
          <span className="win-tt">{tab}</span>
          <span className="win-x" aria-hidden="true">×</span>
        </div>
        {extraTabs.map(([t, c]) => (
          <div key={t} className="win-tab is-off" aria-hidden="true">
            <span className="win-fav" style={{ background: c }} />
            <span className="win-tt">{t}</span>
          </div>
        ))}
      </div>
      <div className="win-bar">
        <span className="win-navs" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg>
          <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
          <svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" /></svg>
        </span>
        <span className="win-omni">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          <span className="win-url">
            <b>{host}</b>
            {path.length ? `/${path.join('/')}` : ''}
          </span>
        </span>
        <span className="win-tools">
          {tools}
          <span className="win-avatar" aria-hidden="true">A</span>
        </span>
      </div>
      {controlled && (
        <div className="win-infobar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v4h1" /></svg>
          This browser is being controlled by automated test software.
        </div>
      )}
      <div className="win-body">{children}</div>
    </div>
  );
}

export function EditorWindow({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`ed ${className}`}>
      <div className="ed-top">
        <Lights />
        <span className="ed-title">{title}</span>
      </div>
      {children}
    </div>
  );
}

export function Pill({ tone, children }: { tone?: 'pass' | 'fail' | 'warn'; children: React.ReactNode }) {
  return <span className={`lab-pill ${tone ? `is-${tone}` : ''}`}>{children}</span>;
}
