import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { SelectedWork } from '@/components/home/SelectedWork';
import { TestLab } from '@/components/home/TestLab';
import { BugReport } from '@/components/home/BugReport';
import { About } from '@/components/home/About';
import { Experience } from '@/components/home/Experience';
import { Contact } from '@/components/home/Contact';
import { LabProvider } from '@/components/lab/LabProvider';
import { site } from '@/content/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

// Tells search engines whose page this is.
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
  sameAs: site.socials.map((s) => s.href),
};

export default function Home() {
  return (
    <LabProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />
      <SelectedWork />
      <Experience />
      <TestLab />
      <BugReport />
      <About />
      <Contact />
    </LabProvider>
  );
}
