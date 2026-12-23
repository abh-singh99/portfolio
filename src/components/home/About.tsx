import { about, credentials } from '@/content/home';
import { Container } from '@/components/layout/Container';
import { SectionHeading } from './SectionHeading';

// The heading says quality is a process, so the section draws it: four stages on
// one line, each with the tools used there. Certificates back it up underneath.
export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-16 bg-surface-1">
      <Container className="flex flex-col gap-12 py-16 sm:gap-14 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-[7fr_6fr] lg:items-end lg:gap-12">
          <SectionHeading id="about-heading" lines={about.heading} />
          <p data-rise className="text-lead text-fg">
            {about.body}
          </p>
        </div>

        <ol data-rise className="stages">
          {about.stages.map((s) => (
            <li key={s.title}>
              <h3 className="font-display text-title font-semibold text-fg-hi">{s.title}</h3>
              <p className="text-body text-fg">{s.body}</p>
              <p className="text-body text-fg-muted">
                <span className="sr-only">{about.toolsLabel}: </span>
                {s.tools.join(', ')}
              </p>
            </li>
          ))}
        </ol>

        <div id="credentials" data-rise className="grid scroll-mt-28 gap-x-8 gap-y-6 lg:grid-cols-2">
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-title font-semibold text-fg-hi">{credentials.main}</h3>
            <p className="text-body text-fg">{credentials.others}</p>
            <p className="text-body text-fg">{credentials.education}</p>
          </div>
          <p className="text-body text-fg-muted">
            <span className="font-semibold text-fg-hi">{about.coverageLabel}</span> {about.coverage}
          </p>
        </div>
      </Container>
    </section>
  );
}
