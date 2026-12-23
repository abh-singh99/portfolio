'use client';

import { useState } from 'react';
import { bugReport } from '@/content/lab';
import { Container } from '@/components/layout/Container';
import { OpenLab } from '@/components/lab/OpenLab';
import { SectionHeading } from './SectionHeading';

// The defect from the hero's receipt, written up the way Abhay files them.
// Phones get severity, expected and actual first; a button opens the rest.
export function BugReport() {
  const r = bugReport;
  const [full, setFull] = useState(false);
  const extra = full ? '' : 'max-sm:hidden';
  return (
    <section id="bug-report" aria-labelledby="bug-report-heading" className="on-flame scroll-mt-16">
      <Container className="grid gap-10 py-20 sm:py-24 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col items-start gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="bug-report-heading" lines={r.heading} />
          <p className="max-w-md text-lead text-fg">{r.lead}</p>
          <OpenLab lab="functional" label={r.reproduce} />
        </div>
        <article data-rise className="on-paper torn flex flex-col gap-6 p-6 pb-9 sm:p-10 sm:pb-12" aria-labelledby="bug-report-title">
          <header className="flex flex-col gap-3">
            <p className="text-body font-semibold text-error">{r.id}, critical, open</p>
            <h3 id="bug-report-title" className="font-display text-title font-semibold text-fg-hi">
              {r.title}
            </h3>
          </header>
          <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-[9rem_1fr] sm:gap-y-3 [&>dd]:mb-4 sm:[&>dd]:mb-0 [&_dd]:text-body [&_dd]:text-fg [&_dt]:text-body [&_dt]:font-semibold [&_dt]:text-fg-hi">
            {r.fields.map((f, i) => (
              <div key={f.label} className={`contents ${i ? extra : ''}`}>
                <dt>{f.label}</dt>
                <dd className="mb-4 sm:mb-0">{f.value}</dd>
              </div>
            ))}
            <dt className={extra}>{r.labels.steps}</dt>
            <dd className={extra}>
              <ol className="flex list-decimal flex-col gap-1 pl-5">
                {r.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </dd>
            <dt>{r.labels.expected}</dt>
            <dd>{r.expected}</dd>
            <dt>{r.labels.actual}</dt>
            <dd className="font-semibold !text-error">{r.actual}</dd>
            <dt className={extra}>{r.labels.cause}</dt>
            <dd className={extra}>{r.cause}</dd>
            <dt className={extra}>{r.labels.regression}</dt>
            <dd className={extra}>{r.regression}</dd>
          </dl>
          <button
            type="button"
            aria-expanded={full}
            onClick={() => setFull(!full)}
            className="min-h-11 self-start text-body font-semibold text-fg-hi underline decoration-2 underline-offset-4 sm:hidden"
          >
            {full ? r.less : r.more}
          </button>
        </article>
      </Container>
    </section>
  );
}
