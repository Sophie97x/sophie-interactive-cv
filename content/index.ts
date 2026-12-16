import baseline from './baseline.json' with { type: 'json' };

export type Entry = {
  id: string;
  title: string;
  date: string;
  year: number | null;
  category: string;
  status: string;
  metrics: string[];
  stack: string[];
  description: string;
  kind: string;
  url?: string;
};
export const categories: Record<string, { label: string; color: string }> = {
  ai: { label: 'AI at work', color: '#d5b9f6' },
  career: { label: 'Career', color: '#c8f477' },
  telecoms: { label: 'Telecoms', color: '#f4ca79' },
  endpoint: { label: 'Endpoints', color: '#a8caed' },
  identity: { label: 'Identity & access', color: '#bcadf1' },
  infrastructure: { label: 'Infrastructure', color: '#77d5c5' },
  automation: { label: 'Automation', color: '#f0a99b' },
  licensing: { label: 'Licensing & budgets', color: '#d4cfaa' },
  'contact-centre': { label: 'Contact centre', color: '#9fbbea' },
  personal: { label: 'Personal projects', color: '#c8f477' },
  making: { label: 'Hardware & making', color: '#edb5a2' },
};
export const milestones: Entry[] = baseline.milestones;
export const ongoing: Entry[] = baseline.ongoing;
export const projects: Entry[] = baseline.projects;
const workEntries: Entry[] = [
  ...milestones.filter((m) => m.category !== 'career'),
  ...ongoing,
];
export const itBot = milestones.find(
  (entry) => entry.id === 'm-microsoft-it-bot',
)!;
export const aiExamples: Entry[] = [
  {
    id: 'ai-questions',
    title: 'Finding the problem',
    description:
      'If someone says “I can’t sign in”, the bot asks whether it’s their laptop, email or an app.',
    stack: ['Troubleshooting', 'Follow-up questions'],
  },
  {
    id: 'ai-tickets',
    title: 'Drafting a ticket',
    description:
      'It summarises the issue, who it affects and what they’ve tried. The user checks the draft before sending it.',
    stack: ['Ticket summaries', 'Human review'],
  },
  {
    id: 'ai-testing',
    title: 'Testing the advice',
    description:
      'I try different ways of asking the same question, check the answers against our guides and test when the bot refers people to IT.',
    stack: ['Test cases', 'Escalation'],
  },
].map((example) => ({
  ...example,
  category: 'ai',
  date: '',
  year: null,
  metrics: [],
  kind: 'example',
  status: 'example',
}));
export const aiShelf = [itBot, ...aiExamples];
const featuredWork = [
  itBot.id,
  'm-autopilot-rollout',
  'm-ee-migration',
  'm-card-reader',
  'm-licensing-register',
  'm-water-detection',
  'm-playwright',
  'm-meraki',
  'm-server-rebuild',
];
export const workProjects: Entry[] = [
  ...featuredWork
    .map((id) => workEntries.find((p) => p.id === id)!)
    .filter(Boolean),
  ...workEntries.filter((p) => !featuredWork.includes(p.id)),
];
export const skills = baseline.skills.map((skill) => ({
  ...skill,
  id: 'skill-' + skill.title.toLowerCase().replace(/ +/g, '-'),
}));
export const qualifications = [
  { name: 'ITIL Foundation', detail: 'in IT service management (2016)' },
  { name: 'Project Management Professional', detail: '(PMP, 2016)' },
  {
    name: 'Level 3 Diploma',
    detail: 'in Information and Communication Technology',
  },
  {
    name: 'Other qualifications',
    detail:
      'in Customer Service Level 2, Warehousing Level 1 and Functional Skills Maths Levels 1 and 2',
  },
];
const employmentHistory = [
  {
    id: 'verisure',
    name: 'Verisure',
    from: '2022-08',
    to: 'Present',
    role: 'Senior Helpdesk Technician',
    detail:
      'I joined as Head of Telecoms, moved into first-line IT support in December 2022 and became Senior Helpdesk Technician in September 2024.',
    highlights: [
      'Led a Windows PC rollout using Autopilot and Intune, scheduling replacements around each department’s work.',
      'Upgraded Wi-Fi at every UK branch and tested the new Cisco Meraki equipment on site.',
      'Automated PC setup requests with Python and Playwright so the team could skip repetitive form filling.',
      'Manage software licences, renewals and the IT budget for the UK and Ireland.',
    ],
  },
  {
    id: 'bureau',
    name: 'Document scanning bureau',
    from: '2021-01',
    to: '2022-01',
    role: 'Bureau Operative',
    detail:
      'I prepared and scanned large batches of documents and checked each batch before sending it to clients.',
  },
  {
    id: 'blyth',
    name: 'Blyth Repair',
    from: '2018-01',
    to: '2021-01',
    role: 'Founder and Technician',
    detail:
      'I ran my own repair business, fixing computers, phones and consoles. I also handled customer support and the accounts.',
  },
  {
    id: 'png',
    name: 'Procter & Gamble',
    from: '2015-01',
    to: '2018-07',
    role: 'Production Operative, then Material Manager',
    detail:
      'I started on the production line, then managed a team of 5 to 10 people and organised the supply of production materials.',
  },
];
export const yearTitles: Record<number, string> = {
  2015: 'Starting at Procter & Gamble',
  2016: 'Project management and IT qualifications',
  2017: 'Production and materials at Procter & Gamble',
  2018: 'Starting Blyth Repair',
  2019: 'Repairs and customer support',
  2020: 'Running Blyth Repair',
  2021: 'Document scanning and quality checks',
  2022: 'Joining Verisure and moving into IT support',
  2023: 'Mobile contracts and device records',
  2024: 'Promotion to senior helpdesk and server recovery',
  2025: 'Windows rollout and branch Wi-Fi upgrades',
  2026: 'Microsoft IT bot, automation and licensing',
};
export const years = Array.from({ length: 12 }, (_, i) => 2026 - i);
export const dateLabel = (value: string): string =>
  value
    .split(' → ')
    .map((p) =>
      /^\d{4}-\d{2}(-\d{2})?$/.test(p)
        ? new Date(
            p + (p.length === 7 ? '-01' : '') + 'T12:00:00Z',
          ).toLocaleDateString('en-GB', {
            day: p.length === 10 ? 'numeric' : undefined,
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
          })
        : p,
    )
    .join(' – ');
export const statusLabel = (s: string) =>
  (
    {
      live: 'Built / used',
      built: 'Built',
      example: 'How I designed the bot',
      prototype: 'Prototype',
      abandoned: 'Experiment',
      delivered: 'Delivered',
      ongoing: 'Ongoing',
      research: 'Research',
      planned: 'Planned',
    } as Record<string, string>
  )[s] ?? s;

export const employers = employmentHistory.map((job) => ({
  ...job,
  period: dateLabel(job.from + ' → ' + job.to),
}));
