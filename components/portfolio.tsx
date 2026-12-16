'use client';

import { memo, useEffect } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Bot,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  GraduationCap,
  MapPin,
  Wrench,
  History,
} from 'lucide-react';
import {
  aiExamples,
  employers,
  itBot,
  milestones,
  ongoing,
  projects,
  qualifications,
  skills,
  statusLabel,
  years,
  yearTitles,
  type Entry,
} from '@/content';
import { sitePath } from '@/lib/site';

import { sections } from '@/content/cv-search';
import { Explain } from './cv-terms';
const icons = {
  journey: BriefcaseBusiness,
  skills: Wrench,
  'ai-at-work': Bot,
  education: GraduationCap,
  projects: Code2,
  timeline: History,
};
const selectedIds = ['p-homelab', 'p-agents'];
const selectedProjects = selectedIds.map((id) =>
  projects.find((p) => p.id === id)!,
);
const otherProjects = projects.filter((p) => !selectedIds.includes(p.id));

function Example({ item }: { item: Entry }) {
  return (
    <article id={item.id} tabIndex={-1} className="cv-example">
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <div className="cv-tools">
        {item.kind === 'project' && <strong>{statusLabel(item.status)}</strong>}
        {item.stack.length > 0 && <span>{item.stack.join(' · ')}</span>}
        {item.metrics.map((metric) => (
          <span key={metric}>{metric}</span>
        ))}
        {item.url && (
          <a href={item.url} aria-label={'Visit ' + item.title}>
            Visit project <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

function Timeline() {
  return (
    <section id="timeline" tabIndex={-1} className="cv-block cv-archive">
      <h2>Full career timeline</h2>
      <p>Choose a year to see the work I did.</p>
      {years.map((year) => {
        const entries = milestones.filter((m) => m.year === year).reverse();
        const employer = employers.find(
          (e) =>
            e.from.slice(0, 4) <= String(year) &&
            e.to.slice(0, 4) >= String(year),
        );
        return (
          <details id={'y' + year} key={year}>
            <summary>
              <strong>{year}</strong> {yearTitles[year]}
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            {entries.map((item) => (
              <Example item={item} key={item.id} />
            ))}
            {!entries.length && employer && <p>{employer.detail}</p>}
          </details>
        );
      })}
    </section>
  );
}

function Portfolio({ plain }: { plain: boolean }) {
  const Name = plain ? 'h1' : 'h2';
  useEffect(() => {
    // Keep shared links to older entries usable even inside a closed list.
    function revealEntry() {
      // Some routers treat the old #top anchor as a request for the room.
      const legacy = location.hash === '#top';
      const target = document.getElementById(
        legacy ? 'cv' : location.hash.slice(1),
      );
      if (!target?.closest('.portfolio')) return;
      const list = target.closest('details');
      if (list) list.open = true;
      if (list || legacy || plain)
        target.scrollIntoView({ behavior: 'instant' });
    }
    revealEntry();
    window.addEventListener('hashchange', revealEntry);
    return () => window.removeEventListener('hashchange', revealEntry);
  }, [plain]);
  return (
    <div className="portfolio">
      <main id="cv" tabIndex={-1}>
        <header className="cv-profile">
          <div>
            <Name className="cv-name">Sophie Wilson</Name>
            <p className="cv-role">Senior Helpdesk Technician</p>
          </div>
          <div className="cv-contact">
            <span>
              <MapPin size={16} aria-hidden="true" /> Hebburn, UK
            </span>
            <a href="https://github.com/Sophie97x">
              github.com/Sophie97x <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="cv-print-url" href="https://cv.sophiewilson.site/">
              cv.sophiewilson.site
            </a>
          </div>
          <p className="cv-intro">
            I help Verisure colleagues across the UK and Ireland with account
            access and Windows PCs. I also automate helpdesk tasks and built an
            IT support bot in Microsoft Copilot.
          </p>
        </header>
        <div className="cv-layout">
          <nav id="cv-sections" className="cv-links" aria-label="CV sections">
            {sections.map(({ id, link }) => {
              const Icon = icons[id];
              return (
                <a key={id} href={'#' + id}>
                  <Icon size={17} aria-hidden="true" />
                  {link}
                </a>
              );
            })}
          </nav>
          <div className="cv-body">
            <section id="journey" tabIndex={-1} className="cv-block">
              <h2>Work experience</h2>
              {employers.map((job) => (
                <article
                  key={job.id}
                  id={'job-' + job.id}
                  tabIndex={-1}
                  className="cv-job"
                >
                  <div className="cv-job-header">
                    <h3>{job.name}</h3>
                    <span>{job.period}</span>
                  </div>
                  <p className="cv-job-role">{job.role}</p>
                  <p>{job.detail}</p>
                  {job.highlights && (
                    <ul>
                      {job.highlights.map((point) => (
                        <li key={point}>
                          <Explain>{point}</Explain>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
              <details id="responsibilities" className="cv-more">
                <summary>
                  More examples of my day-to-day work{' '}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                {ongoing.map((item) => (
                  <Example item={item} key={item.id} />
                ))}
              </details>
            </section>
            <section id="skills" tabIndex={-1} className="cv-block">
              <h2>Technical skills</h2>
              <p className="cv-help">
                Select a dotted term for a plain-English explanation.
              </p>
              <dl className="cv-skills">
                {skills.map((skill) => (
                  <div key={skill.id} id={skill.id} tabIndex={-1}>
                    <dt>{skill.title}</dt>
                    <dd>
                      <Explain>{skill.description}</Explain>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <section id="ai-at-work" tabIndex={-1} className="cv-block">
              <h2>AI at work</h2>
              <div className="cv-bot">
                <h3>
                  <Bot size={23} aria-hidden="true" /> My {itBot.title}
                </h3>
                <p>
                  <Explain>{itBot.description}</Explain>
                </p>
                <ul>
                  {aiExamples.map((item) => (
                    <li key={item.id}>
                      <strong>{item.title}.</strong> {item.description}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
            <section id="education" tabIndex={-1} className="cv-block">
              <h2>Qualifications</h2>
              <ul>
                {qualifications.map((q) => (
                  <li key={q.name}>
                    <strong>
                      <Explain>{q.name}</Explain>
                    </strong>{' '}
                    {q.detail}
                  </li>
                ))}
              </ul>
            </section>
            <section id="projects" tabIndex={-1} className="cv-block">
              <h2>Personal projects</h2>
              {selectedProjects.map((item) => (
                <Example item={item} key={item.id} />
              ))}
              <details className="cv-more">
                <summary>
                  {otherProjects.length} more personal projects{' '}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                {otherProjects.map((item) => (
                  <Example item={item} key={item.id} />
                ))}
              </details>
            </section>
            <Timeline />
          </div>
        </div>
        <footer className="cv-end">
          <a href="#cv">
            <ArrowUp size={16} aria-hidden="true" />
            Back to CV overview
          </a>
          <a href={sitePath('edit/')}>
            Make your own room <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </footer>
      </main>
      <noscript>
        <style>
          {
            '.workshop,.reading-banner,.cv-help{display:none!important}.portfolio .cv-term{all:unset}'
          }
        </style>
      </noscript>
    </div>
  );
}

export default memo(Portfolio);
