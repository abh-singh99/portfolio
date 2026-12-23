import { site } from '@/content/site';
import { Container } from './Container';

export function Footer() {
  return (
    <footer>
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-6 text-body-sm text-fg-muted">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p>{site.builtWith}</p>
      </Container>
    </footer>
  );
}
