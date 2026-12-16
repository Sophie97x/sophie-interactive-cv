import {
  aiExamples,
  employers,
  itBot,
  milestones,
  ongoing,
  projects,
  qualifications,
  skills,
  years,
  yearTitles,
} from './index.ts';

export const sections = [
  { id: 'journey', title: 'Work experience', link: 'Experience' },
  { id: 'skills', title: 'Technical skills', link: 'Skills' },
  { id: 'ai-at-work', title: 'AI at work', link: 'AI at work' },
  { id: 'education', title: 'Qualifications', link: 'Qualifications' },
  { id: 'projects', title: 'Personal projects', link: 'Projects' },
  { id: 'timeline', title: 'Full career timeline', link: 'Full timeline' },
] as const;

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/wi[ -]?fi/g, 'wifi')
    .replace(/help[ -]desk/g, 'helpdesk')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function result(id: string, title: string, label: string, content = '') {
  return {
    id,
    title,
    label,
    heading: words(title),
    text: words([title, label, content].join(' ')),
  };
}

const suggestions = sections.map(({ id, title }) =>
  result(
    id,
    id === 'ai-at-work' ? itBot.title : title,
    id === 'ai-at-work' ? 'AI at work' : 'CV section',
    id === 'ai-at-work'
      ? [
          itBot.description,
          ...aiExamples.map((item) => item.title + ' ' + item.description),
        ].join(' ')
      : id === 'education'
        ? qualifications
            .map((item) => item.name + ' ' + item.detail)
            .join(' ') + ' education'
        : '',
  ),
);

export const cvIndex = [
  ...suggestions,
  result(
    'cv',
    'Sophie Wilson',
    'Senior Helpdesk Technician',
    'Hebburn UK GitHub contact profile',
  ),
  ...employers.map((job) =>
    result(
      'job-' + job.id,
      job.name,
      job.role,
      [job.period, job.detail, ...(job.highlights ?? [])].join(' '),
    ),
  ),
  ...skills.map((skill) =>
    result(skill.id, skill.title, 'Technical skill', skill.description),
  ),
  ...years.map((year) =>
    result('y' + year, year + ' · ' + yearTitles[year], 'Career timeline'),
  ),
  ...[...milestones]
    .reverse()
    .concat(ongoing, projects)
    .filter((entry) => entry !== itBot)
    .map((entry) =>
      result(
        entry.id,
        entry.title,
        entry.kind === 'project'
          ? 'Personal project'
          : entry.year
            ? 'Work · ' + entry.year
            : 'Day-to-day work',
        [entry.description, ...entry.stack, ...entry.metrics].join(' '),
      ),
    ),
];

// Word boundaries keep short queries such as "AI" out of words like "email".
export function searchCV(query: string) {
  const phrase = words(query);
  if (!query.trim()) return suggestions;
  if (!phrase) return [];
  const tokens = phrase.split(' ');
  const matches = (text: string) =>
    tokens.every((token) =>
      (' ' + text + ' ').includes(' ' + token + (token.length <= 2 ? ' ' : '')),
    );
  function score({ heading, id }: (typeof cvIndex)[number]) {
    if (id === 'ai-at-work' && (phrase === 'ai' || phrase === 'ai at work'))
      return 5;
    if (heading === phrase) return 4;
    if (heading.startsWith(phrase)) return 3;
    if (matches(heading)) return 2;
    return 1;
  }
  return cvIndex
    .filter((entry) => matches(entry.text))
    .sort((a, b) => score(b) - score(a));
}
