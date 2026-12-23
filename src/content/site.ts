export const site = {
  name: 'Abhay Pratap Singh',
  shortName: 'AbhaySingh',
  role: 'QA Engineer',
  location: 'Bengaluru, India',
  email: 'singh.abhay99@outlook.com',
  phone: '+91 89328 70552',
  phoneHref: 'tel:+918932870552',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://abhsingh.vercel.app',
  resume: {
    href: '/Abhay_Pratap_Singh_QA_Engineer_Resume.pdf',
    label: 'Download CV',
  },
  description:
    'QA Engineer in Bengaluru. Manual, AI-assisted, API and automation testing with Playwright and Selenium across healthcare, e-commerce and consumer mobile apps.',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/abhay-singh-9a647a369/' },
    { label: 'GitHub', href: 'https://github.com/abh-singh99' },
  ],
  builtWith: 'AI-built. Human-tested.',
  nav: [
    { label: 'Work', href: '/#work' },
    { label: 'Experience', href: '/#experience' },
    { label: 'Test Lab', href: '/#lab' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/#contact' },
  ],
} as const;
