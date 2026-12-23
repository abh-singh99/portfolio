'use client';

import Image from 'next/image';
import { labShot, testLab, type LabId } from '@/content/lab';
import { Container } from '@/components/layout/Container';
import { useLab } from '@/components/lab/LabProvider';
import { SectionHeading } from './SectionHeading';

// One demo to start with, then the other four as a run list that ticks off.
const LEAD: LabId = 'functional';
const REST: LabId[] = ['automation', 'api', 'boundary', 'a11y'];
const card = (id: LabId) => testLab.cards.find((c) => c.id === id)!;

export function TestLab() {
  const { open, done, preload } = useLab();
  const lead = card(LEAD);
  const press = (id: LabId) => ({
    type: 'button' as const,
    onClick: () => open(id),
    onPointerEnter: preload,
    onFocus: preload,
  });
  const tick = <span className="shrink-0 text-body font-semibold text-success">✓ {testLab.done}</span>;

  return (
    <section id="lab" aria-labelledby="lab-heading" className="scroll-mt-16">
      <Container className="flex flex-col gap-10 py-16 sm:py-20">
        <div className="grid items-end gap-6 lg:grid-cols-[8fr_4fr] lg:gap-8">
          <SectionHeading id="lab-heading" lines={testLab.heading} />
          <p className="text-body text-fg">{testLab.lead}</p>
        </div>
        <ul data-rise className="lab-list">
          <li>
            <button {...press(LEAD)} className="lab-tile flex-col">
              <span className="lab-tile-shot">
                <Image src={labShot.src} alt="" width={labShot.width} height={labShot.height} sizes="(min-width: 1024px) 700px, 100vw" />
              </span>
              <span className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-display text-title font-semibold text-fg-hi">{lead.title}</span>{' '}
                  {done.has(LEAD) && tick}
                </span>{' '}
                <span className="text-body text-fg">{lead.body}</span>{' '}
                <span className="lab-tile-cta">
                  {testLab.start} <span aria-hidden="true" className="lab-tile-arrow">→</span>
                </span>
              </span>
            </button>
          </li>
          {REST.map((id) => {
            const c = card(id);
            return (
              <li key={id}>
                <button {...press(id)} className="lab-tile items-center justify-between gap-4 px-5 py-4 sm:px-6">
                  <span className="flex flex-col gap-1">
                    <span className="font-display text-title font-semibold text-fg-hi">{c.title}</span>{' '}
                    <span className="text-body text-fg">{c.line}</span>
                  </span>{' '}
                  {done.has(id) ? (
                    tick
                  ) : (
                    <span aria-hidden="true" className="lab-tile-arrow text-lead font-semibold text-flame">
                      →
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
