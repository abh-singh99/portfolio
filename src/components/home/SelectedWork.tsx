'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { work } from '@/content/home';
import { projects, type Project } from '@/content/projects';
import { Container } from '@/components/layout/Container';
import { ProjectVideo } from '@/components/ProjectVideo';
import { ProjectStage } from '@/components/ProjectStage';
import { ProjectLink } from '@/components/ProjectLink';
import { OPEN_PROJECT } from './ProjectJump';
import { SectionHeading } from './SectionHeading';

function Visual({ p }: { p: Project }) {
  if (p.media) return <ProjectVideo media={p.media} />;
  if (!p.screenshots) return null;
  return (
    <ProjectLink p={p}>
      <ProjectStage screens={p.screenshots} />
    </ProjectLink>
  );
}

// All five projects in one screen: an index beside the open project. On phones
// the same markup is an accordion, with the project opening under its name.
export function SelectedWork() {
  const [open, setOpen] = useState(projects[0].slug);
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null);

  // On a phone, the project closing above would push the tapped name off
  // screen. Put it back where the finger was, before paint.
  useLayoutEffect(() => {
    const a = anchor.current;
    anchor.current = null;
    if (!a) return;
    const delta = a.el.getBoundingClientRect().top - a.top;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
  }, [open]);

  // Project names elsewhere on the page open their project here.
  useEffect(() => {
    const jump = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      flushSync(() => setOpen(slug));
      const button = document.querySelector<HTMLElement>(`[aria-controls="${slug}-panel"]`);
      const wide = window.matchMedia('(min-width: 64rem)').matches;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = wide ? document.getElementById('work') : button?.closest('.work-tab');
      button?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: calm ? 'instant' : 'smooth' });
    };
    window.addEventListener(OPEN_PROJECT, jump);
    return () => window.removeEventListener(OPEN_PROJECT, jump);
  }, []);

  return (
    <section id="work" aria-labelledby="work-heading" className="scroll-mt-16">
      <Container className="flex flex-col gap-10 py-16 sm:py-20">
        <div className="grid items-end gap-6 lg:grid-cols-[8fr_4fr] lg:gap-8">
          <SectionHeading id="work-heading" lines={work.heading} />
          <p className="text-body text-fg">{work.lead}</p>
        </div>

        <ul className="work-index">
          {projects.map((p) => {
            const active = p.slug === open;
            return (
              <li key={p.slug} className="contents">
                <div className="work-tab" data-active={active || undefined}>
                  <h3 className="font-display text-title font-semibold">
                    <button
                      type="button"
                      aria-expanded={active}
                      aria-controls={`${p.slug}-panel`}
                      onClick={(e) => {
                        if (active) return;
                        const el = e.currentTarget;
                        anchor.current = { el, top: el.getBoundingClientRect().top };
                        setOpen(p.slug);
                      }}
                    >
                      {p.name}
                    </button>
                  </h3>
                  <p className="text-body">{p.tag ?? `${p.category} · ${p.platforms.join(', ')}`}</p>
                </div>
                <div id={`${p.slug}-panel`} className="work-panel" data-active={active || undefined} inert={!active}>
                  <Visual p={p} />
                  <div className="grid gap-6 sm:grid-cols-[4fr_7fr] sm:gap-8">
                    <div className="flex flex-col gap-4">
                      <p className="text-body text-fg">{p.summary}.</p>
                      <p className="flex flex-col">
                        <span className="font-display text-title font-semibold text-flame tabular-nums">{p.metric.value}</span>
                        <span className="text-body text-fg-muted">{p.metric.label}</span>
                      </p>
                    </div>
                    <ul className="flex list-disc flex-col gap-3 pl-5 text-body text-fg marker:text-flame">
                      {p.results.slice(0, 3).map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
