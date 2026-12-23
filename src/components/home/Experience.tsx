import { experience } from '@/content/experience';
import { Container } from '@/components/layout/Container';
import { ProjectJump } from './ProjectJump';
import { SectionHeading } from './SectionHeading';

// The two QA jobs share one torn slip with a perforation between them. What
// came before QA is a footnote under it.
export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="scroll-mt-16 bg-surface-1">
      <Container className="flex flex-col gap-10 py-16 sm:py-20">
        <SectionHeading id="experience-heading" lines={experience.heading} />
        <ol data-rise className="slip torn grid lg:grid-cols-2">
          {experience.roles.map((r) => (
            <li key={r.company} className="slip-half flex flex-col gap-6 p-6 sm:p-10">
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-title font-semibold text-fg-hi">{r.company}</h3>
                <p className="text-body text-fg">
                  {r.title}, {r.location}
                  <span className="block text-fg-muted">{r.period}</span>
                </p>
              </div>
              <p className="flex flex-col gap-1">
                <span className="font-display text-figure font-semibold text-flame tabular-nums">{r.figure.value}</span>
                <span className="text-body font-semibold text-fg-hi">{r.figure.label}</span>
              </p>
              <p className="max-w-lg text-body text-fg">
                {r.summary.map((s) =>
                  typeof s === 'string' ? (
                    s
                  ) : (
                    <ProjectJump key={s.slug} slug={s.slug}>
                      {s.text}
                    </ProjectJump>
                  ),
                )}
              </p>
            </li>
          ))}
        </ol>
        <div data-rise className="grid gap-x-8 gap-y-4 lg:grid-cols-[2fr_10fr]">
          <h3 className="text-body font-semibold text-fg-hi">{experience.earlierHeading}</h3>
          <ul className="flex flex-col gap-4 text-body lg:gap-2">
            {experience.earlier.map((r) => (
              <li key={r.company} className="flex flex-col justify-between gap-x-6 lg:flex-row">
                <p className="text-fg">
                  <strong className="font-semibold text-fg-hi">{r.company}</strong>, {r.title}
                </p>
                <p className="shrink-0 text-fg-muted">{r.period}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
