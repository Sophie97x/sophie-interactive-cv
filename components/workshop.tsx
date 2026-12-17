'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { sitePath } from '@/lib/site';
import {
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ArrowRight,
  Server,
  BriefcaseBusiness,
  Search,
  Settings2,
  ArrowUpRight,
  Code2,
  Heart,
  Home,
  Moon,
  Pause,
  Play,
  Printer,
  Sparkles,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import World, { places, type PlaceId } from './room/world';
import ProjectShelf from './room/shelf';
import type { ZoomCommand } from './room/zoom';
import { PRINT_DURATION, printPose } from './room/print-motion';
import Portfolio from './portfolio';
import { CvSearch } from './cv-search';
import {
  projects,
  milestones,
  ongoing,
  workProjects,
  statusLabel,
  type Entry,
} from '@/content';

const shelves = {
  work: {
    label: 'Work',
    title: 'Work projects',
    summary: 'IT rollouts, automation and support',
    entries: workProjects,
    Icon: BriefcaseBusiness,
  },
  hobby: {
    label: 'Hobbies',
    title: 'Personal projects',
    summary: 'Apps, games and 3D printing',
    entries: projects,
    Icon: Code2,
  },
};
type Shelf = keyof typeof shelves;
const shelfIds = Object.keys(shelves) as Shelf[];
const pageSize = 8;

function normalizeShelfSearch(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/home[ -]?lab/g, 'homelab')
    .replace(/wi[ -]?fi/g, 'wifi');
}

const roomCopy: Record<
  PlaceId,
  { title: string; intro: string; tags: string[]; ids: string[] }
> = {
  work: {
    title: 'The work shelf.',
    intro: 'Projects, rollouts and ongoing responsibilities.',
    tags: [],
    ids: [],
  },
  desk: {
    title: 'My IT support work',
    intro:
      'I help people get back to work, make fiddly jobs simpler and keep our IT running.',
    tags: ['Senior Helpdesk Technician', 'Verisure', 'UK & Ireland'],
    ids: [
      'm-microsoft-it-bot',
      'm-autopilot-rollout',
      'm-playwright',
      'm-card-reader',
      'm-licensing-register',
      'm-ee-migration',
    ],
  },
  printer: {
    title: 'My 3D printer',
    intro:
      'I print radio cases and sliding keyboards on my Bambu A1. Watch it build a bunny layer by layer.',
    tags: ['Bambu Lab A1 Combo', 'CAD → STL → 3MF', 'PLA & PETG'],
    ids: ['p-heltec-case', 'p-simpsons'],
  },
  homelab: {
    title: 'Inside my homelab.',
    intro:
      'I host this CV at home on Proxmox. The laptop shows a Python example with simulated output.',
    tags: ['Proxmox VE', 'Docker', 'Linux', 'macOS'],
    ids: ['p-homelab', 'p-autopick', 'p-agents', 'p-hermes'],
  },
  repair: {
    title: 'My repair business',
    intro:
      'At Blyth Repair, I fixed PCs, phones and consoles and managed customer enquiries and accounts.',
    tags: ['PCs, phones & consoles', 'Diagnostics & customer care'],
    ids: ['m-blyth-start', 'm-overlap', 'm-png-start', 'm-bureau'],
  },
  radio: {
    title: 'Building mesh radios',
    intro:
      'I set up radios with Meshtastic and MeshCore and print cases to fit the hardware.',
    tags: ['EU 868 MHz', 'Heltec ESP32-S3', 'Meshtastic', 'MeshCore'],
    ids: ['p-meshtastic', 'p-bobcat', 'p-heltec-case'],
  },
  projects: {
    title: 'The things I make because I’m curious.',
    intro:
      'Games, tools, local applications and experiments. Each project shows what it does, the technology involved and how far it actually got.',
    tags: ['Software', 'Creative tools', 'Always learning'],
    ids: [
      'p-interactive-cv',
      'p-surgewars',
      'p-hermes',
      'p-red-quail-dashboard',
      'p-storysketch',
      'p-pokedex',
      'p-brownie',
      'p-household',
      'p-pantry',
    ],
  },
};

function EntryDetail({ entry }: { entry: Entry }) {
  return (
    <details className="room-entry">
      <summary>
        <h3>
          {entry.title}
          <ChevronDown aria-hidden="true" size={18} />
        </h3>
      </summary>
      <div className="room-entry-meta">
        <span>{statusLabel(entry.status)}</span>
      </div>
      {entry.url && (
        <a href={entry.url} target="_blank" rel="noreferrer">
          Open project ↗
        </a>
      )}
      <p>{entry.description}</p>
      {entry.stack.length > 0 && (
        <div className="room-tags">
          {entry.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      )}
      {entry.metrics.length > 0 && (
        <div className="room-tags">
          {entry.metrics.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      )}
    </details>
  );
}

const isDesk = () => location.hash === '#sophie' || location.hash === '#desk';
function meetSophie() {
  window.location.assign('#sophie');
}

export default function Workshop() {
  const [zoomCommand, setZoomCommand] = useState<ZoomCommand>({
    id: 0,
    direction: 'in',
  });
  const [mounted, setMounted] = useState(false),
    [failed, setFailed] = useState(false),
    [focus, setFocus] = useState<PlaceId | null>(null),
    [hover, setHover] = useState<PlaceId | null>(null),
    [reset, setReset] = useState(0),
    [motion, setMotion] = useState(true),
    [night, setNight] = useState(false),
    [printing, setPrinting] = useState(true),
    [pet, setPet] = useState(false),
    [windowOpen, setWindowOpen] = useState(false),
    [hatchOpen, setHatchOpen] = useState(false),
    [visible, setVisible] = useState(true),
    [ready, setReady] = useState(false),
    [plain, setPlain] = useState(false);
  const [gallery, setGallery] = useState<Shelf | null>(null),
    [search, setSearch] = useState(''),
    [shelfPage, setShelfPage] = useState(0),
    [selectedProject, setSelectedProject] = useState<Entry | null>(null),
    [hoveredProject, setHoveredProject] = useState<Entry | null>(null);
  const [rackView, setRackView] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [finding, setFinding] = useState(false);
  const [printTime, setPrintTime] = useState(0);
  const print = printPose(printTime);
  const printComplete = printTime >= PRINT_DURATION;
  useEffect(() => {
    if (
      printComplete ||
      !printing ||
      !motion ||
      !visible ||
      !ready ||
      gallery ||
      plain ||
      failed
    )
      return;
    const timer = setInterval(
      () => setPrintTime((t) => Math.min(PRINT_DURATION, t + 0.1)),
      100,
    );
    return () => clearInterval(timer);
  }, [printComplete, printing, motion, visible, ready, gallery, plain, failed]);
  const shelf = gallery ? shelves[gallery] : null;
  const query = normalizeShelfSearch(search);
  const shelfItems = (shelf?.entries ?? []).filter((entry) =>
    normalizeShelfSearch(
      [entry.title, entry.description, ...entry.stack].join(' '),
    ).includes(query),
  );
  const pageItems = shelfItems.slice(
    shelfPage * pageSize,
    (shelfPage + 1) * pageSize,
  );
  const root = useRef<HTMLElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    menu = useRef<HTMLDetailsElement>(null),
    petTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showShelf = useCallback((id: Shelf | null) => {
    if (menu.current) menu.current.open = false;
    setGallery(id);
    requestAnimationFrame(() =>
      heading.current?.focus({ preventScroll: true }),
    );
    setSearch('');
    setShelfPage(0);
    setSelectedProject(null);
    setHoveredProject(null);
    setFocus(null);
    setRackView(false);
    setPortrait(false);
    setHover(null);
  }, []);
  useEffect(() => {
    // Browser preferences and WebGL are deliberately enabled after SSR hydration.
    // oxlint-disable-next-line react/react-compiler
    setMounted(true);
    setPlain(new URLSearchParams(location.search).get('view') === 'plain');
    const syncShelf = () => {
      if (location.hash === '#homelab' || isDesk()) {
        if (menu.current) menu.current.open = false;
        setPlain(false);
        setGallery(null);
        setSelectedProject(null);
        setHoveredProject(null);
        setHover(null);
        setRackView(false);
        setPortrait(location.hash === '#sophie');
        setFocus(isDesk() ? 'desk' : 'homelab');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      setPortrait(false);
      setFocus((current) =>
        current === 'homelab' || current === 'desk' ? null : current,
      );
      const id = shelfIds.find((key) => location.hash === '#shelf-' + key);
      if (id || location.hash === '#room' || !location.hash) {
        showShelf(id ?? null);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    if (
      location.hash.startsWith('#shelf-') ||
      location.hash === '#homelab' ||
      isDesk()
    )
      syncShelf();
    const dismissMenu = (event: Event) => {
      const panel = menu.current;
      if (
        panel?.open &&
        event.target instanceof Node &&
        !panel.contains(event.target)
      )
        panel.open = false;
    };
    const escapeMenu = (event: KeyboardEvent) => {
      const panel = menu.current;
      if (panel?.open && event.key === 'Escape') {
        panel.open = false;
        panel.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissMenu);
    document.addEventListener('focusin', dismissMenu);
    document.addEventListener('keydown', escapeMenu);
    window.addEventListener('hashchange', syncShelf);
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    setMotion(!preference.matches);
    const onMotion = () => setMotion(!preference.matches);
    preference.addEventListener('change', onMotion);
    const observer = new IntersectionObserver(
      ([e]) => setVisible(e.isIntersecting),
      { threshold: 0.05 },
    );
    if (root.current) observer.observe(root.current);
    return () => {
      window.removeEventListener('hashchange', syncShelf);
      document.removeEventListener('pointerdown', dismissMenu);
      document.removeEventListener('focusin', dismissMenu);
      document.removeEventListener('keydown', escapeMenu);
      preference.removeEventListener('change', onMotion);
      observer.disconnect();
      if (petTimer.current) clearTimeout(petTimer.current);
    };
  }, [showShelf]);
  const onReady = useCallback(() => setReady(true), []),
    onFail = useCallback(() => {
      setFailed(true);
      setReady(false);
    }, []);
  const onHatchToggle = useCallback(() => setHatchOpen((v) => !v), []);
  const onWindowToggle = useCallback(() => setWindowOpen((v) => !v), []);
  const onPet = useCallback(() => {
    setPet(true);
    if (petTimer.current) clearTimeout(petTimer.current);
    petTimer.current = setTimeout(() => setPet(false), 2200);
  }, []);
  const select = useCallback((id: PlaceId) => {
    if (menu.current) menu.current.open = false;
    if (id === 'homelab' || id === 'desk') {
      window.location.assign('#' + id);
      return;
    }
    if (id === 'work' || id === 'projects') {
      location.hash = id === 'work' ? 'shelf-work' : 'shelf-hobby';
      return;
    }
    if (location.hash.startsWith('#shelf-'))
      history.replaceState(null, '', '#room');
    setGallery(null);
    setSelectedProject(null);
    setHoveredProject(null);
    setHover(null);
    setFocus(id);
  }, []);
  const back = () => {
    showShelf(null);
    setReset((r) => r + 1);
    setPlain(false);
    const url = new URL(location.href);
    url.searchParams.delete('view');
    url.hash = 'room';
    history.replaceState(null, '', url);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const closePanel = () => {
    if (location.hash === '#homelab' || isDesk())
      history.replaceState(null, '', '#room');
    setPortrait(false);
    setRackView(false);
    setFocus(null);
    setSelectedProject(null);
    setReset((r) => r + 1);
  };
  const inspecting = !!focus && !failed;
  const panelLink =
    selectedProject?.id === 'p-homelab' && !failed
      ? { href: '#homelab', label: 'Explore my 3D homelab' }
      : selectedProject?.id === 'm-microsoft-it-bot'
        ? {
            href: '#m-microsoft-it-bot',
            label: 'See this project in my timeline',
          }
        : selectedProject?.kind === 'ongoing'
          ? { href: '#responsibilities', label: 'See my responsibilities' }
          : gallery === 'work' || focus === 'desk' || focus === 'repair'
            ? { href: '#journey', label: 'See my work experience' }
            : { href: '#projects', label: 'See all personal projects' };
  const searchButton = (
    <button
      type="button"
      className="cv-search-button"
      aria-label="Search CV"
      aria-haspopup="dialog"
      onClick={() => setFinding(true)}
    >
      <Search size={18} aria-hidden="true" />
      <span>Search CV</span>
    </button>
  );
  const chosen = focus ? roomCopy[focus] : null;
  const entries = chosen
    ? chosen.ids
        .map((id) =>
          [...projects, ...milestones, ...ongoing].find((p) => p.id === id),
        )
        .filter((e): e is Entry => !!e)
    : [];
  return (
    <div
      className={
        'experience' +
        (night ? ' night' : '') +
        (plain ? ' plain-experience' : '')
      }
    >
      <a className="skip-link" href="#cv">
        Skip to my CV
      </a>
      <section
        ref={root}
        id="room"
        className={
          'workshop' +
          (gallery ? ' gallery-open' : '') +
          (inspecting ? ' inspecting' : '') +
          (failed ? ' no-3d' : '')
        }
        aria-label="Sophie's interactive attic"
      >
        <header className="room-topbar">
          <a
            className="room-brand"
            aria-label="Sophie’s attic"
            href="#room"
            onClick={back}
          >
            <span className="room-mark" aria-hidden="true">
              s<span>w</span>.
            </span>
            <span>Sophie’s attic</span>
          </a>
          <nav aria-label="Portfolio views">
            <a href="#journey">Experience</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a className="room-contact" href="https://github.com/Sophie97x">
              GitHub <ArrowUpRight size={14} />
            </a>
          </nav>
          {searchButton}
          <a className="read-cv" href="#cv">
            Read my CV <ArrowDown size={15} />
          </a>
          <button
            className="theme-toggle"
            onClick={() => setNight((v) => !v)}
            aria-label={night ? 'Use light mode' : 'Use dark mode'}
            aria-pressed={night}
          >
            {night ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>
        {!shelf && (
          <div className="welcome">
            <div className="welcome-copy">
              <p className="room-eyebrow">Senior Helpdesk Technician</p>
              <h1 tabIndex={-1} ref={heading}>
                Sophie Wilson<span>.</span>
              </h1>
              <p>
                I help people get back to work when tech gets in the way. Here’s
                what I build, on the helpdesk and at home.
              </p>
            </div>
            <nav
              className="shelf-links"
              aria-label="Explore my room and projects"
            >
              {shelfIds.map((id) => {
                const { label, summary, Icon } = shelves[id];
                return (
                  <a
                    href={'#shelf-' + id}
                    key={id}
                    className={'shelf-link shelf-' + id}
                  >
                    <span className="shelf-icon">
                      <Icon size={21} />
                    </span>
                    <span>
                      <strong>{label}</strong>
                      <small>{summary}</small>
                    </span>
                    <ArrowRight size={17} />
                  </a>
                );
              })}
              <a
                href="#homelab"
                className="shelf-link shelf-homelab"
                aria-haspopup="dialog"
              >
                <span className="shelf-icon">
                  <Server size={21} />
                </span>
                <span>
                  <strong>Homelab</strong>
                  <small>Explore the laptop and server rack</small>
                </span>
                <ArrowRight size={17} />
              </a>
            </nav>
          </div>
        )}
        {shelf && (
          <div className="shelf-intro">
            <button onClick={back}>
              <Home size={15} /> Back to my room
            </button>
            <h1 tabIndex={-1} ref={heading} id={'shelf-' + gallery}>
              {shelf.title}
            </h1>
            <nav className="shelf-tabs" aria-label="Choose a shelf">
              {shelfIds.map((id) => (
                <a
                  key={id}
                  href={'#shelf-' + id}
                  aria-current={gallery === id ? 'page' : undefined}
                >
                  {shelves[id].label}
                </a>
              ))}
            </nav>
            <label className="shelf-search">
              <Search size={17} />
              <input
                type="search"
                placeholder={'Search ' + shelf.title.toLowerCase()}
                aria-label={'Search ' + shelf.title.toLowerCase()}
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setShelfPage(0);
                  setHoveredProject(null);
                }}
              />
            </label>
          </div>
        )}
        <div
          className="world-shell"
          style={{ cursor: hover ? 'pointer' : 'grab' }}
          aria-label={
            gallery
              ? '3D shelf. Pick an object or use the list to read its details.'
              : 'Interactive 3D room. Drag to rotate. Shift-drag or use two fingers to move. Scroll or pinch to zoom.'
          }
        >
          {mounted && !failed && !plain && !gallery && (
            <World
              zoomCommand={zoomCommand}
              focus={focus}
              rackView={rackView}
              portrait={portrait}
              onPortrait={meetSophie}
              reset={reset}
              motion={motion && visible}
              night={night}
              printing={printing}
              printTime={printTime}
              onSelect={select}
              onHover={setHover}
              onPet={onPet}
              loved={pet}
              hatchOpen={hatchOpen}
              onHatchToggle={onHatchToggle}
              windowOpen={windowOpen}
              onWindowToggle={onWindowToggle}
              onReady={onReady}
              onFail={onFail}
            />
          )}
          {mounted && !failed && !plain && gallery && pageItems.length > 0 && (
            <ProjectShelf
              zoomCommand={zoomCommand}
              entries={pageItems}
              startIndex={shelfPage * pageSize}
              hobby={gallery === 'hobby'}
              motion={motion && visible}
              onSelect={setSelectedProject}
              onHover={setHoveredProject}
              onFail={onFail}
            />
          )}
          {!gallery && (!ready || failed) && (
            <output className="room-loading">
              {failed
                ? '3D is unavailable. You can still browse every shelf or read my CV.'
                : 'Loading the attic…'}
            </output>
          )}
        </div>
        {shelf && (
          <aside className="shelf-index" aria-label="Projects on this shelf">
            <div className="shelf-results" aria-live="polite">
              {pageItems.length ? (
                pageItems.map((p, i) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProject(p)}
                    className={
                      hoveredProject?.id === p.id ? 'highlighted' : undefined
                    }
                  >
                    <span>
                      {String(shelfPage * pageSize + i + 1).padStart(2, '0')}
                    </span>
                    {p.title}
                    <ArrowUpRight size={15} />
                  </button>
                ))
              ) : (
                <p>
                  No matches on this shelf.{' '}
                  <button onClick={() => setSearch('')}>Clear search</button>
                </p>
              )}
            </div>
            {shelfItems.length > pageSize && (
              <div className="shelf-pagination">
                <button
                  disabled={shelfPage === 0}
                  onClick={() => {
                    setShelfPage((p) => p - 1);
                    setHoveredProject(null);
                  }}
                >
                  ← Previous
                </button>
                <span aria-live="polite">
                  {shelfPage * pageSize + 1}–
                  {Math.min((shelfPage + 1) * pageSize, shelfItems.length)} of{' '}
                  {shelfItems.length}
                </span>
                <button
                  disabled={(shelfPage + 1) * pageSize >= shelfItems.length}
                  onClick={() => {
                    setShelfPage((p) => p + 1);
                    setHoveredProject(null);
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </aside>
        )}
        {gallery && hoveredProject && (
          <div className="room-hover">
            <strong>{hoveredProject.title}</strong>
            <span>{statusLabel(hoveredProject.status)}</span>
          </div>
        )}
        <details ref={menu} className="room-menu">
          <summary aria-label="Explore and settings">
            <Settings2 size={18} />
          </summary>
          <div className="room-menu-content">
            {places.map((p) => (
              <button key={p.id} onClick={() => select(p.id)}>
                {p.label}
              </button>
            ))}
            <hr />
            <button onClick={onHatchToggle} aria-pressed={hatchOpen}>
              {hatchOpen ? 'Close attic hatch' : 'Open attic hatch'}
            </button>
            <button onClick={onWindowToggle} aria-pressed={windowOpen}>
              {windowOpen ? 'Close window' : 'Open window'}
            </button>
            <button
              onClick={() =>
                setZoomCommand((c) => ({ id: c.id + 1, direction: 'in' }))
              }
            >
              <ZoomIn size={16} /> Zoom in
            </button>
            <button
              onClick={() =>
                setZoomCommand((c) => ({ id: c.id + 1, direction: 'out' }))
              }
            >
              <ZoomOut size={16} /> Zoom out
            </button>
            <button onClick={() => setMotion((v) => !v)}>
              {motion ? <Pause size={16} /> : <Play size={16} />}{' '}
              {motion ? 'Pause motion' : 'Resume motion'}
            </button>
            <button onClick={back}>Reset view</button>
            <a href={sitePath('edit/')}>
              <Sparkles size={15} /> Make your own room
            </a>
          </div>
        </details>
        {hover && (
          <div className="room-hover">
            <strong>{places.find((p) => p.id === hover)?.label}</strong>
            <span>{places.find((p) => p.id === hover)?.hint}</span>
          </div>
        )}
        {pet && (
          <output className="pet-message">
            <Heart size={18} fill="currentColor" /> A little love for the quail.{' '}
            <span>+1 morale</span>
          </output>
        )}
        {!gallery && !failed && (
          <div className="room-hint">
            <span className="hint-dot" />
            <span>
              Pick an object to explore · Drag to turn · Scroll or pinch to zoom
            </span>
          </div>
        )}
      </section>
      <div className="reading-banner">
        <button className="back-to-attic" onClick={back}>
          <Home size={16} />
          <span className="cv-wide">
            {plain ? 'Explore my room' : 'Back to my room'}
          </span>
          <span className="cv-short">Room</span>
        </button>
        <a href="#cv" className="cv-wide">
          <ArrowUp size={16} /> CV overview
        </a>
        <a href="#cv-sections" className="cv-short">
          Sections
        </a>
        {searchButton}
        <button
          className="cv-theme"
          onClick={() => setNight((v) => !v)}
          aria-label={night ? 'Use light mode for CV' : 'Use dark mode for CV'}
          aria-pressed={night}
        >
          {night ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="cv-print" onClick={() => window.print()}>
          <Printer size={16} />{' '}
          <span className="cv-wide">Print / save PDF</span>
          <span className="cv-short">Print / PDF</span>
        </button>
      </div>
      {finding && <CvSearch onClose={() => setFinding(false)} />}
      <div className="reading-area">
        <Portfolio plain={plain} />
      </div>
      <Sheet
        open={!!focus || !!selectedProject}
        onOpenChange={(open) => {
          if (!open) closePanel();
        }}
      >
        <SheetContent
          className={'room-panel' + (night ? ' panel-night' : '')}
          data-inspecting={inspecting || undefined}
          showCloseButton={false}
        >
          <div className="room-panel-top">
            <span>
              {selectedProject
                ? shelf?.title
                : focus && places.find((p) => p.id === focus)?.label}
            </span>
            <button onClick={closePanel} aria-label="Close room details">
              <X size={20} />
            </button>
          </div>
          {inspecting && (focus === 'homelab' || focus === 'desk') && (
            <div className="lab-controls">
              {focus === 'desk' ? (
                <button
                  onClick={() => {
                    history.replaceState(
                      null,
                      '',
                      portrait ? '#desk' : '#sophie',
                    );
                    setPortrait(!portrait);
                  }}
                >
                  {portrait ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
                  {portrait ? 'View full desk' : 'Meet Sophie'}
                </button>
              ) : (
                <button onClick={() => setRackView((v) => !v)}>
                  {rackView ? <ZoomIn size={16} /> : <ZoomOut size={16} />}
                  {rackView ? 'View code' : 'View full rack'}
                </button>
              )}
              <button onClick={() => setMotion((v) => !v)}>
                {motion ? <Pause size={15} /> : <Play size={15} />}
                {motion ? 'Pause motion' : 'Resume motion'}
              </button>
            </div>
          )}
          <SheetTitle className="room-panel-title">
            {selectedProject?.title ?? chosen?.title}
          </SheetTitle>
          <SheetDescription className="room-panel-description">
            {selectedProject?.description ?? chosen?.intro}
          </SheetDescription>
          {chosen && (
            <div className="room-tags">
              {chosen.tags.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          )}
          {focus === 'printer' && (
            <div className="print-control">
              <div>
                <strong>
                  {print.phase === 'Complete'
                    ? 'Your little bunny is ready!'
                    : `${!printing || !motion ? 'Printer paused' : print.phase} · ${Math.round(print.progress * 100)}%`}
                </strong>
                <span>
                  Bambu Lab A1 Combo · {PRINT_DURATION}-second bunny print
                </span>
              </div>
              <button
                onClick={() => {
                  if (printComplete) setPrintTime(0);
                  if (printComplete || !motion || !printing) {
                    setMotion(true);
                    setPrinting(true);
                  } else setPrinting(false);
                }}
                aria-label={
                  printTime >= PRINT_DURATION
                    ? 'Print another bunny'
                    : printing && motion
                      ? 'Pause printer animation'
                      : 'Start printer animation'
                }
              >
                {motion && printing && !printComplete ? (
                  <Pause size={17} />
                ) : (
                  <Play size={17} />
                )}
              </button>
            </div>
          )}
          <div className="room-panel-entries">
            {selectedProject && (
              <div className="project-facts">
                <p>{statusLabel(selectedProject.status)}</p>
                <div className="room-tags">
                  {[...selectedProject.stack, ...selectedProject.metrics].map(
                    (s) => (
                      <span key={s}>{s}</span>
                    ),
                  )}
                </div>
                {selectedProject.url && (
                  <a
                    href={selectedProject.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit project <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
            )}
            {entries.map((e) => (
              <EntryDetail key={e.id} entry={e} />
            ))}
          </div>
          <a
            className="room-panel-link"
            href={panelLink.href}
            onClick={(event) => {
              if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              // Closing changes the link's destination before native navigation.
              event.preventDefault();
              closePanel();
              window.location.assign(panelLink.href);
            }}
          >
            {panelLink.label}
            <ArrowUpRight size={16} />
          </a>
        </SheetContent>
      </Sheet>
      <noscript>
        <style>
          {
            '.workshop{display:none!important}.reading-area .portfolio{display:block!important}'
          }
        </style>
      </noscript>
    </div>
  );
}
