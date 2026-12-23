export const hero = {
  // Accent marks: see src/lib/accents.ts. Only the hero title uses them.
  title: ['I _break_ *software*', 'before users do.'],
  name: 'I’m Abhay Pratap Singh, a QA engineer in Bengaluru.',
  intro: 'I test mobile and web products. I find what breaks, prove it with a test, and make sure it never ships again.',
  availability: 'Open to QA roles',
  cta: { work: 'View projects' },
  proof: ['Nearly 3 years in QA', '3,000+ test cases', 'For NHS and Krafton'],
};

// The hero's live piece: BUG-05 from the Test Lab checkout, printed as a
// receipt. The amounts come from src/lib/lab/checkout.ts, not from here.
export const receipt = {
  title: 'Find the bug',
  brief: 'One line on this receipt is wrong. The rule: VAT is 20% of the price after the discount.',
  shop: 'Apex Parts, build 1.0',
  lines: {
    subtotal: '2 × Carbon ceramic brake kit',
    discount: 'SAVE10, 10% off',
    vat: 'VAT at 20%',
    total: 'Total to pay',
  },
  prompt: 'Pick the line you would report.',
  miss: {
    subtotal: 'This line is right: 2 × £120.00 is £240.00. Try another.',
    discount: 'This line is right: 10% of £240.00 is £24.00. Try another.',
    total: 'The total adds up from the lines above it. One of those is the problem.',
  },
  found: 'Found it. VAT was charged before the discount, so this customer pays £4.80 too much.',
  foundFirst: 'First try. VAT was charged before the discount, so this customer pays £4.80 too much.',
  shown: 'It’s the VAT. It was charged before the discount, so this customer pays £4.80 too much.',
  giveUp: 'Show me the bug',
  report: 'Read my bug report',
  more: 'Find five more',
  wrong: 'was',
};

export const about = {
  heading: ['Quality is a process,', 'not a phase.'],
  body: 'I learned that at Amazon, tracing data discrepancies to their root cause. I still work that way: find where something actually breaks, get it fixed once, and leave a test behind so it stays fixed.',
  // What happens at each stage, and the tools used there.
  stages: [
    {
      title: 'Design',
      body: 'Requirements and Figma screens read for gaps, then 60–80 test cases per feature.',
      tools: ['Figma', 'Confluence', 'TestRail'],
    },
    {
      title: 'Build',
      body: 'Manual and AI-assisted testing from the first build, on real devices and browsers.',
      tools: ['Chrome DevTools', 'JIRA', 'ClickUp', 'Claude Code'],
    },
    {
      title: 'API and data',
      body: 'Endpoints and records checked under the screens. On NHS, that caught 20+ discrepancies before go-live.',
      tools: ['Postman', 'SQL'],
    },
    {
      title: 'Release',
      body: 'What repeats gets automated, so every release is checked against everything before it.',
      tools: ['Playwright (TypeScript)', 'Selenium (Java)', 'FlowQA', 'Git'],
    },
  ],
  toolsLabel: 'Tools',
  coverageLabel: 'Also covered:',
  coverage:
    'functional, regression, smoke and sanity, end-to-end, integration, UAT, mobile, localization and SEO testing, test planning, the defect lifecycle, SDLC and STLC, Agile and Scrum.',
};

export const work = {
  heading: ['What I’ve tested and built.'],
  lead: 'Pick one to see what I did and what it caught.',
  summaryLabel: 'Test summary',
  visitLabel: 'Visit site',
  appLabel: 'Get the app',
  newTab: 'opens in a new tab',
};

// The /get/<slug> page behind each app's screens.
export const getApp = {
  heading: (name: string) => `Get ${name}`,
  body: 'Opening the store for your phone. If nothing happens, pick a store below.',
  desktop: 'Pick your store to download the app.',
  play: 'Get it on Google Play',
  appStore: 'Download on the App Store',
  only: (name: string, platform: string) => `${name} is on ${platform} only for now.`,
  back: '← Back to projects',
};

export const credentials = {
  main: 'ISTQB Certified Tester, Foundation Level',
  others: 'Also certified in Databricks and AI for All, Microsoft Excel and Power BI.',
  education: 'Bachelor of Business Administration, Galgotias University, 2018 to 2021.',
};

export const contact = {
  heading: ['Let’s talk about', 'your QA role.'],
  body: 'Hiring a QA engineer or need someone to own testing on your product? Send me the role details and tell me about your team.',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  profiles: 'Profiles',
  // Printed like receipt lines beside the closing call to action.
  facts: [
    { label: 'Based in', value: 'Bengaluru, India' },
  ],
};
