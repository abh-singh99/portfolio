import Link from 'next/link';
import { work } from '@/content/home';
import type { Project } from '@/content/projects';

const badge =
  'pointer-events-none absolute right-4 bottom-4 z-10 rounded-full bg-flame px-4 py-2 text-body-sm font-semibold text-flame-on';

// Makes a project's screens clickable: a website opens in a new tab, an app goes
// to its /get page, and a product with no public address is left as it is.
export function ProjectLink({ p, children }: { p: Project; children: React.ReactNode }) {
  const link = p.link;
  const className = 'project-link group relative block';

  if (link?.kind === 'site') {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noreferrer"
        aria-label={`${link.cta ?? work.visitLabel}: ${p.name}, ${link.label} (${work.newTab})`}
        className={className}
      >
        {children}
        <span aria-hidden="true" className={badge}>
          {link.cta ?? work.visitLabel} ↗
        </span>
      </a>
    );
  }

  if (link?.kind === 'app' && (link.android || link.ios)) {
    return (
      <Link href={`/get/${p.slug}`} aria-label={`${work.appLabel}: ${p.name}`} className={className}>
        {children}
        <span aria-hidden="true" className={badge}>
          {work.appLabel} ↗
        </span>
      </Link>
    );
  }

  return <>{children}</>;
}
