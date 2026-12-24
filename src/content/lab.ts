// Test Lab: hands-on demos of how Abhay tests, plus a sample bug report.
// Every demo is a simulation that runs in the visitor's browser. The shop
// (Apex Parts), its API and the sign-up form are fictional.

// A real capture of the first demo. Sizes are the file's pixel sizes.
export const labShot = { src: '/lab/functional.jpg', width: 1011, height: 885 } as const;

export type LabId = 'api' | 'functional' | 'boundary' | 'automation' | 'a11y';

export const testLab = {
  heading: ['Don’t take my word for it.', 'Test it yourself.'],
  lead: 'Five working demos of how I test, on a fictional parts shop with real defects planted in it.',
  simulated: 'Simulated · runs in your browser',
  realScan: 'Real scan · runs in your browser',
  close: 'Close demo',
  done: 'Done',
  start: 'Start the session',
  tabsLabel: 'Demos',
  loading: 'Loading the demo…',
  failed: 'This demo didn’t load. Check your connection.',
  retry: 'Try again',
  next: 'Next:',
  back: 'Back to the site',
  email: 'Email me',
  doneTab: 'done',
  // In the order they are played.
  cards: [
    { id: 'functional', title: 'Break the checkout', body: 'An exploratory session on build 1.0. Test it against the requirements and expose six planted defects.', line: '6 planted defects', tab: 'Checkout' },
    { id: 'automation', title: 'Regression suite', body: 'Run 11 Playwright checks against the same checkout. Watch them fail on build 1.0 and pass on the fix.', line: '11 Playwright checks, two builds', tab: 'Regression' },
    { id: 'api', title: 'API contract testing', body: 'Send requests to the shop’s orders API, set your own assertions and run the 9-request collection.', line: '9 requests, 2 hidden defects', tab: 'API' },
    { id: 'boundary', title: 'Boundary values', body: 'Choose the values worth testing. An off-by-one defect hides at one edge, and only the right set exposes it.', line: 'One defect, hiding at one edge', tab: 'Boundaries' },
    { id: 'a11y', title: 'Accessibility audit', body: 'Run a real axe-core scan on a sign-up form, inspect each WCAG violation, then verify the fixed build.', line: 'A live axe-core scan, WCAG 2.2', tab: 'Accessibility' },
  ] as const satisfies readonly { id: LabId; [k: string]: string }[],
};

/* ---------------------------------------------------------------- API */
export const apiLab = {
  start: 'Ask the shop for a product that <b>doesn’t exist</b>. The API should answer “not found”.',
  sendAction: 'Send the request',
  found: '<b>Found one.</b> The API said “200, all fine” and sent back nothing. It should say 404. Now run all 9 checks at once.',
  ownRequest: 'Send any request you like, or run all 9 checks at once.',
  runAction: 'Run all 9',
  running: (n: number, total: number) => `Checking request ${n} of ${total}…`,
  finish: '<b>7 passed, 2 failed.</b> One answer breaks the contract and one is too slow. Neither shows an error on screen.',
  finishEdited: (p: number, f: number) => `<b>${p} passed, ${f} failed</b>, using the checks you edited.`,
  contract: 'Contract',
  got: 'Got',
  empty: 'nothing in it',
  passed: (n: number) => `${n} passed`,
  edited: 'You edited these checks.',
  reset: 'Reset checks',
  intro: '<b>Why it matters:</b> every screen in an app is filled by API calls. The contract says what each call must answer. I check the status, the content, access, bad input, limits and speed.',
  unknown: '<b>Defect: the contract is broken.</b> An unknown product returns 200 with an empty body instead of 404, so the app would show a blank product page. Easy to miss on screen. An API check catches it straight away.',
  slow: '<b>Defect: too slow.</b> The sales summary takes over 400 ms against a 300 ms limit.',
  real: 'On real projects: Postman collections, plus SQL checks on the data behind them. On NHS that covered 40+ APIs.',
};

/* ---------------------------------------------------------- Functional */
export const functionalLab = {
  requirements: [
    'Full name is required. It is shown on the confirmation as plain text.',
    'Email needs a name, an @ and a domain with an extension.',
    'Password has at least 8 characters.',
    'Quantity is a whole number from 1 to 10.',
    'Coupon SAVE10 gives 10% off, in any letter case. Other codes are rejected.',
    'VAT is 20% of the discounted amount.',
  ],
  defects: [
    { id: 'BUG-01', area: 'Email', severity: 'Major', technique: 'Equivalence partitioning', title: 'Email without an extension is accepted', expected: 'priya@example is rejected', actual: 'Accepted as valid', hint: 'Try an email address that is missing something after the domain.' },
    { id: 'BUG-02', area: 'Password', severity: 'Major', technique: 'Boundary value analysis', title: 'Password of exactly 8 characters is rejected', expected: '8 characters accepted', actual: 'Needs 9 or more', hint: 'The rule says “at least 8”. Test exactly on that edge.' },
    { id: 'BUG-03', area: 'Quantity', severity: 'Major', technique: 'Boundary value analysis', title: 'Quantity 0 creates an order', expected: '0 is rejected', actual: 'Order accepted for £0.00', hint: 'What is just below the smallest allowed quantity?' },
    { id: 'BUG-04', area: 'Coupon', severity: 'Minor', technique: 'Equivalence partitioning', title: 'Coupon code is case-sensitive', expected: 'save10 and SAVE10 both work', actual: 'save10 is rejected', hint: 'The requirement says “in any letter case”.' },
    { id: 'BUG-05', area: 'Pricing', severity: 'Critical', technique: 'Calculation oracle', title: 'VAT is charged before the discount', expected: 'VAT on the discounted amount', actual: 'VAT on the full subtotal', hint: 'Place a valid order with SAVE10 and check the VAT line yourself.' },
    { id: 'BUG-06', area: 'Confirmation', severity: 'Critical', technique: 'Security · injection probe', title: 'Name is rendered without output encoding', expected: 'Markup shown as plain text', actual: 'Markup reaches the page as live HTML (simulated)', hint: 'Put some HTML in the name field, like &lt;b&gt;hi&lt;/b&gt;.' },
  ],
  start: 'This checkout has <b>6 bugs</b>. Start with the money: fill the example, add SAVE10, then place the order.',
  progress: (n: number, total: number) => `<b>${n} of ${total} found.</b> Change one field at a time, or open a hint on the bug board.`,
  finish: '<b>All 6 found.</b> Next, a suite of automated checks makes sure none of them come back.',
  count: (n: number, total: number) => `${n} of ${total} found`,
  isNew: 'You found one.',
  again: 'That one is already on your board.',
  noDefect: 'No bug here: the shop did what the rules say.',
  tryNext: 'Next idea:',
  // What each bug means for the customer or the shop, in plain words.
  plain: {
    'BUG-01': () => 'That address has no ending like .com, so the confirmation would never arrive.',
    'BUG-02': () => 'The rule says at least 8 characters. This password has exactly 8 and was turned away.',
    'BUG-03': () => 'Quantity 0 went through, so the shop now has an order for nothing.',
    'BUG-04': () => 'SAVE10 should work in any letter case. A customer with a valid code was refused.',
    'BUG-05': (right: string, wrong: string) => `VAT should be ${right}. This customer was charged ${wrong}.`,
    'BUG-06': () => 'Code typed into the name box took effect on the page. An attacker could use the same gap to run a script.',
  },
  real: 'On real projects: requirement-based test cases plus exploratory sessions before every release. 300+ cases on NHS, 150+ defects logged in JIRA.',
};

/* ------------------------------------------------------------ Boundary */
export const boundaryLab = {
  field: 'Driver age for track days',
  start: 'Drivers aged <b>18 to 70</b> can book. One age gets the wrong answer. Which would you try?',
  keepGoing: 'Not that one. Bugs like this hide <b>right on the edge</b> of a rule. Try another age.',
  found: '<b>Found it.</b> 70 should be allowed but was turned away: the code says “under 70”, not “up to 70”. Now cover both edges: 17, 18, 70, 71.',
  finish: '<b>Both edges covered with four values.</b> That’s boundary value analysis: a few well-chosen values beat dozens of random ones.',
  fixed: 'Build 1.1 has the fix. <b>Every age now gets the right answer</b>, including 70.',
  verdict: {
    wrong: 'Wrong answer. The rule says 18 to 70, so 70 should be allowed.',
    edge: 'Right answer. This edge works.',
    near: 'Right answer. You’re one step from an edge.',
    inside: 'Right answer. The middle of the range rarely hides a bug.',
    outside: 'Right answer. This is far outside the rule.',
  },
  invalid: 'Enter a whole number, for example 17.',
  low: 'Youngest edge',
  high: 'Oldest edge',
  states: { untested: 'Tap to test', accepted: 'Accepted', rejected: 'Rejected', wrong: 'Wrong' },
  others: 'Also tried',
  how: 'How a tester picks values',
  howText: 'Test on each edge and just beside it. Each set adds more certainty for a little more work.',
  real: 'On real projects: every input rule gets boundary and equivalence cases before anything is automated.',
};

/* ---------------------------------------------------------- Automation */
export const automationLab = {
  start: 'These <b>11 checks</b> test the checkout for you, on the build with the bugs. Run them and watch the browser.',
  runAction: 'Run the suite',
  running: (n: number, total: number, title: string) => `Checking ${n} of ${total}: <b>${title}</b>`,
  failed: (n: number) => `<b>${n} checks failed. That is the suite doing its job.</b> Each one caught a bug from the checkout. The developer has fixed them in build 1.1.`,
  fixedAction: 'Run on the fixed build',
  finish: '<b>All 11 pass on build 1.1.</b> Run on every release, they stop these bugs from quietly coming back.',
  caught: 'caught',
  caughtHeading: 'What the suite caught',
  code: 'See the code',
  intro: '<b>Why it matters:</b> each defect found in manual testing becomes an automated check. The test drives the browser, not you.',
  real: 'On real projects: Playwright (TypeScript), Selenium (Java) and FlowQA, the record-and-replay tool I developed.',
};

/* ------------------------------------------------------- Accessibility */
export const a11yLab = {
  start: 'This form looks fine. <b>Scan it</b> to see who can’t use it.',
  scanAction: 'Run the scan',
  found: (n: number) => `<b>${n} problems</b> you can’t see by looking. Pick one to see where it is and who it stops.`,
  inspect: 'That’s how one line of code locks someone out. Build 1.1 has the fixes. <b>Check that they worked.</b>',
  fixedAction: 'Scan the fixed build',
  finish: '<b>The scan is clean, but that isn’t the end.</b> Automated tools catch only some problems. Next I’d use the form with a keyboard and a screen reader.',
  // Who each problem affects, by axe rule id.
  plain: {
    'button-name': 'A screen reader says only “button”. Nobody knows it subscribes.',
    label: 'The label isn’t connected, so the field has no name.',
    'color-contrast': 'The hint is too pale for many people to read.',
    'image-alt': 'The picture has no description and isn’t marked as decoration.',
    'link-name': 'The link has no text, so nobody can tell where it goes.',
  } as Record<string, string>,
  intro: '<b>Why it matters:</b> the scan is real. axe-core, the engine behind many accessibility tools, is checking this form in your browser.',
  real: 'On this site: axe-core runs in its own test suite on every release, in both light and dark themes.',
};

/* ---------------------------------------------------------- Bug report */
export const bugReport = {
  heading: ['A bug report', 'I would send.'],
  lead: 'Clear reports get bugs fixed the first time. This one is for the receipt at the top of this page, and you can reproduce it yourself.',
  id: 'BUG-05',
  title: 'VAT is charged before the discount',
  fields: [
    { label: 'Severity', value: 'Critical · P1. Every discounted order is overcharged.' },
    { label: 'Environment', value: 'Apex Parts checkout, build 1.0 · Chrome 129 · macOS 15' },
    { label: 'Requirement', value: 'VAT is 20% of the discounted amount.' },
  ],
  steps: ['Open the checkout and press Fill valid example (2 × £120.00).', 'Enter the coupon SAVE10.', 'Press Place order and read the summary.'],
  expected: 'Subtotal £240.00, discount −£24.00, VAT £43.20, total £259.20.',
  actual: 'VAT £48.00, total £264.00. The customer pays £4.80 too much.',
  cause: 'VAT is calculated from the subtotal before the discount is applied.',
  regression: 'TC-09 in the checkout suite. Fails on build 1.0, passes on build 1.1.',
  reproduce: 'Reproduce it in the Test Lab',
  more: 'Show the full report',
  less: 'Show less',
  labels: { steps: 'Steps to reproduce', expected: 'Expected', actual: 'Actual', cause: 'Likely cause', regression: 'Regression test' },
};
