import { contact } from '@/content/home';
import { site } from '@/content/site';
import { Container } from '@/components/layout/Container';
import { Pill } from '@/components/ui';
import { CopyEmail } from './CopyEmail';
import { SectionHeading } from './SectionHeading';

// The end of the receipt: the page closes on the same paper it opened with.
export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="sheet scroll-mt-12">
      <Container className="flex flex-col gap-12 pt-20 pb-16 sm:pt-24 sm:pb-20">
        <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div className="flex flex-col items-start gap-8">
            <SectionHeading id="contact-heading" lines={contact.heading} />
            <p className="max-w-xl text-lead text-fg">{contact.body}</p>
            <div className="flex flex-wrap gap-3">
              <Pill href={site.resume.href} variant="solid" download>
                {site.resume.label}
              </Pill>
            </div>
          </div>
          <div className="flex flex-col gap-6 lg:pt-3">
            <dl className="flex flex-col gap-3 text-body">
              <div className="flex justify-between gap-6">
                <dt className="text-fg">{contact.profiles}</dt>
                <dd className="flex gap-5">
                  {site.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded font-semibold text-fg-hi underline decoration-2 underline-offset-4 hover:text-flame"
                    >
                      {s.label}
                    </a>
                  ))}
                </dd>
              </div>
              {contact.facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-6">
                  <dt className="text-fg">{f.label}</dt>
                  <dd className="text-right font-semibold text-fg-hi">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href={`mailto:${site.email}`} className="contact-email rounded font-display font-semibold text-fg-hi hover:text-flame">
            {site.email}
          </a>
          <CopyEmail email={site.email} label={contact.copyLabel} copiedLabel={contact.copiedLabel} />
        </div>
      </Container>
    </section>
  );
}
