/** Running text; an object is a project's name that opens it in the project list. */
export type Rich = (string | { slug: string; text: string })[];

export const experience = {
  heading: ['Where I’ve worked.'],
  // The QA jobs, printed side by side on one slip.
  roles: [
    {
      title: 'QA Engineer',
      company: 'The Product Highway',
      location: 'Bengaluru',
      period: 'Jun 2026 to present',
      figure: { value: '~2,000', label: 'cases in the Scuderia end-to-end suite' },
      summary: [
        'QA for ',
        { slug: 'scuderia-car-parts', text: 'Scuderia Car Parts' },
        ', ',
        { slug: 'luv-or-pop', text: 'Luv or Pop' },
        ' and ',
        { slug: 'yeapp', text: 'Yeapp by Krafton' },
        ', and developer of ',
        { slug: 'flowqa', text: 'FlowQA' },
        ', the team’s automation platform.',
      ] as Rich,
    },
    {
      title: 'QA Engineer',
      company: 'Sopra Steria',
      location: 'Noida',
      period: 'Feb 2024 to May 2026',
      figure: { value: '−40%', label: 'post-release defects across 10+ releases' },
      summary: [
        'Functional, API, SQL and Selenium testing for an ',
        { slug: 'nhs', text: 'NHS' },
        ' transaction processing system.',
      ] as Rich,
    },
  ],
  earlierHeading: 'Before QA',
  earlier: [
    {
      company: 'Amazon',
      title: 'Operations Support Associate, data validation and root-cause analysis',
      period: 'Aug 2023 to Jan 2024',
    },
    {
      company: 'Way2University',
      title: 'Marketing Executive, 1,000+ CRM records validated',
      period: 'Jul 2021 to Oct 2022',
    },
  ],
};
