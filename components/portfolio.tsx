'use client';

import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { goToCvTarget } from './cv-navigation';
import {
  ArrowUp,
  ChevronsDownUp,
  ChevronsUpDown,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  GraduationCap,
  MapPin,
  Wrench,
  History,
} from 'lucide-react';
import {
  employers,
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
  education: GraduationCap,
  projects: Code2,
  timeline: History,
};
const selectedIds = ['p-homelab', 'p-agents'];
const selectedProjects = selectedIds.map((id) =>
  projects.find((p) => p.id === id)!,
);
const otherProjects = projects.filter((p) => !selectedIds.includes(p.id));

type SectionId = (typeof sections)[number]['id'];
const previews: Record<SectionId, string> = {
  journey: employers[0].name + ' · ' + employers[0].period,
  skills: 'Devices, networks and automation',
  education: 'ITIL, PMP and a Level 3 IT diploma',
  projects: 'Home lab, apps and 3D printing',
  timeline: years[years.length - 1] + ' – ' + years[0] + ' · Year by year',
};

function CvSection({ id, children }: { id: SectionId; children: ReactNode }) {
  const Icon = icons[id];
  const section = sections.find((s) => s.id === id)!;
  return (
    <details
      id={id}
      className={'cv-block' + (id === 'timeline' ? ' cv-archive' : '')}
    >
      <summary>
        <h2>
          <span className="cv-symbol">
            <Icon size={21} aria-hidden="true" />
          </span>
          <span className="cv-section-label">
            {section.title}
            <small>{previews[id]}</small>
          </span>
          <ChevronDown size={21} aria-hidden="true" />
        </h2>
      </summary>
      <div className="cv-section-body">{children}</div>
    </details>
  );
}

function Example({
  item,
  compact = false,
}: {
  item: Entry;
  compact?: boolean;
}) {
  const content = (
    <>
      <p>{item.description}</p>
      <div className="cv-tools">
        {item.kind === 'project' && <strong>{statusLabel(item.status)}</strong>}
        {item.stack.length > 0 && <span>{item.stack.join(' · ')}</span>}
        {item.metrics.map((metric) => (
          <span key={metric}>{metric}</span>
        ))}
        {item.id === 'p-homelab' && (
          <a href={sitePath('#homelab')} className="cv-room-link">
            Explore my 3D homelab <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
        {item.url && (
          <a href={item.url} aria-label={'Visit ' + item.title}>
            Visit project <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </>
  );
  if (compact)
    return (
      <details id={item.id} className="cv-item">
        <summary>
          {item.title}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        {content}
      </details>
    );
  return (
    <article id={item.id} tabIndex={-1} className="cv-example">
      <h3>{item.title}</h3>
      {content}
    </article>
  );
}

function Timeline() {
  return (
    <CvSection id="timeline">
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
    </CvSection>
  );
}

function Portfolio({ plain }: { plain: boolean }) {
  const Name = plain ? 'h1' : 'h2';
  const body = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  function sectionList() {
    return Array.from(
      body.current!.querySelectorAll<HTMLDetailsElement>('details.cv-block'),
    );
  }
  function toggleSections() {
    const sections = sectionList();
    const open = !sections.every((section) => section.open);
    for (const section of sections) section.open = open;
    // Keep the compact overview in view when the long document shrinks.
    if (!open)
      body.current?.closest('main')?.scrollIntoView({ behavior: 'instant' });
    setExpanded(open);
  }
  useEffect(() => {
    const groups = sectionList();
    if (plain)
      groups.forEach((group) => {
        group.open = true;
      });
    const sync = () => setExpanded(groups.every((group) => group.open));
    groups.forEach((group) => group.addEventListener('toggle', sync));
    function revealEntry() {
      const id = location.hash === '#top' ? 'cv' : location.hash.slice(1);
      const target = document.getElementById(id);
      if (!target?.closest('.portfolio')) return;
      goToCvTarget(target);
    }
    // A link can be selected again after its matching disclosure was closed.
    function repeatLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const link =
        event.target instanceof Element ? event.target.closest('a') : null;
      if (link?.hash && link.href === location.href) revealEntry();
    }
    // The two-page printed CV should be the same whatever the reader expanded.
    let restore: HTMLDetailsElement[] = [];
    function beforePrint() {
      for (const group of groups) {
        if (
          !group.open &&
          ['journey', 'skills', 'education'].includes(group.id)
        ) {
          restore.push(group);
          group.open = true;
        }
      }
    }
    function afterPrint() {
      restore.forEach((group) => {
        group.open = false;
      });
      restore = [];
    }
    revealEntry();
    window.addEventListener('hashchange', revealEntry);
    document.addEventListener('click', repeatLink);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      groups.forEach((group) => group.removeEventListener('toggle', sync));
      window.removeEventListener('hashchange', revealEntry);
      document.removeEventListener('click', repeatLink);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
    };
  }, [plain]);
  return (
    <div className="portfolio">
      <main id="cv" tabIndex={-1}>
        <header className="cv-profile">
          <div>
            <Name className="cv-name">Sophie Wilson</Name>
            <p className="cv-role">Senior Helpdesk Technician</p>
          </div>
          <p className="cv-intro">
            I support Verisure staff across the UK and Ireland. I automate
            routine IT tasks and built a helpdesk bot in Microsoft Copilot.
          </p>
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
        </header>
        <div className="cv-body" id="cv-sections" ref={body} tabIndex={-1}>
          <div className="cv-outline">
            <span>CV sections</span>
            <button type="button" onClick={toggleSections}>
              {expanded ? (
                <ChevronsDownUp size={16} />
              ) : (
                <ChevronsUpDown size={16} />
              )}
              {expanded ? 'Collapse all' : 'Expand all'}
            </button>
          </div>
          <CvSection id="journey">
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
                Day-to-day IT tasks <ChevronDown size={18} aria-hidden="true" />
              </summary>
              {ongoing.map((item) => (
                <Example compact item={item} key={item.id} />
              ))}
            </details>
          </CvSection>
          <CvSection id="skills">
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
          </CvSection>
          <CvSection id="education">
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
          </CvSection>
          <CvSection id="projects">
            {selectedProjects.map((item) => (
              <Example item={item} key={item.id} />
            ))}
            <details className="cv-more">
              <summary>
                {otherProjects.length} more personal projects{' '}
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              {otherProjects.map((item) => (
                <Example compact item={item} key={item.id} />
              ))}
            </details>
          </CvSection>
          <Timeline />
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
            '.workshop,.reading-banner,.cv-outline button,.cv-help,.cv-room-link{display:none!important}.portfolio .cv-term{all:unset}'
          }
        </style>
      </noscript>
    </div>
  );
}

export default memo(Portfolio);
