import { hero } from '@/content/home';
import { site } from '@/content/site';
import { Pill } from '@/components/ui';
import { Container } from '@/components/layout/Container';
import { PerspectiveGrid } from '@/components/PerspectiveGrid';
import { Accents } from '@/components/Accents';
import { Receipt } from './Receipt';

// Who and what on the left, proof on the right: a receipt with a real defect.
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="hero relative isolate flex min-h-svh items-center overflow-hidden">
      <PerspectiveGrid />

      {/* The pointer passes through to the grid except over links and the receipt. */}
      <Container className="pointer-events-none relative z-10 grid items-center gap-12 pt-28 pb-16 lg:grid-cols-[7fr_5fr] lg:gap-16 lg:pt-24">
        <div className="flex min-w-0 flex-col gap-8">
          <h1 id="hero-heading" className="hd-mix text-hero text-fg-hi">
            {hero.title.map((line) => (
              <span key={line} className="block whitespace-nowrap">
                <Accents text={line} />{' '}
              </span>
            ))}
          </h1>
          <p className="max-w-xl text-lead text-fg">
            <strong className="font-semibold text-fg-hi">{hero.name}</strong> {hero.intro}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Pill href="/#work" variant="solid">
              {hero.cta.work}
            </Pill>
            <Pill href={site.resume.href} download>
              {site.resume.label}
            </Pill>
          </div>
          <ul className="grid w-fit grid-cols-[auto_auto] gap-x-5 gap-y-2 text-body sm:gap-x-10 text-fg-muted">
            <li className="text-fg-hi">
              <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-success align-middle" />
              {hero.availability}
            </li>
            {hero.proof.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="pointer-events-auto mx-auto w-full max-w-md lg:mr-0">
          <Receipt />
        </div>
      </Container>
    </section>
  );
}
