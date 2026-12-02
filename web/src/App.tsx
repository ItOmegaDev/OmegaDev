import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { T } from './components/T';
import {
  about,
  activity,
  contact,
  contacts,
  experience,
  hero,
  infra,
  projectCopy,
  projects,
  stack,
  titleByLang,
  ui,
  type Project,
} from './content';

const Scene = lazy(() => import('./Scene'));

const THEME_KEY = 'omega.theme';
const LANG_KEY = 'omega.lang';

type Theme = 'dark' | 'light';
type Lang = 'uk' | 'en';

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

function readTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function readLang(): Lang {
  return document.documentElement.dataset.lang === 'en' ? 'en' : 'uk';
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // Private mode can reject storage; the theme still applies for this page.
  }
}

function applyLang(next: Lang) {
  document.documentElement.dataset.lang = next;
  document.documentElement.lang = next;
  document.title = titleByLang[next];
  try {
    window.localStorage.setItem(LANG_KEY, next);
  } catch {
    // Same as above: storage is optional, the DOM is the source of truth.
  }
}

/**
 * Theme wipes in as a circle from the control that was pressed; language
 * cross-fades. Both use the View Transitions API when present. Without it the
 * swap is instant, with a CSS colour fade for the theme.
 */
function runViewTransition(
  kind: 'theme' | 'lang',
  update: () => void,
  origin?: { x: number; y: number },
) {
  const root = document.documentElement;
  const doc = document as TransitionDocument;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || typeof doc.startViewTransition !== 'function') {
    if (!reduced) {
      const fallbackClass = kind === 'theme' ? 'theme-fading' : 'lang-fading';
      root.classList.add(fallbackClass);
      window.setTimeout(() => root.classList.remove(fallbackClass), 640);
    }
    update();
    return;
  }

  if (root.dataset.transition) {
    update();
    return;
  }

  root.dataset.transition = kind;
  if (origin) {
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    );
    root.style.setProperty('--vt-x', `${origin.x}px`);
    root.style.setProperty('--vt-y', `${origin.y}px`);
    root.style.setProperty('--vt-radius', `${radius}px`);
  }

  const transition = doc.startViewTransition(() => {
    flushSync(update);
  });

  const cleanup = () => {
    delete root.dataset.transition;
  };

  transition.ready.catch(() => undefined);
  transition.finished.finally(cleanup);
  window.setTimeout(cleanup, 1400);
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return reduced;
}

function ArrowUpRight() {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="3.4" />
      <path d="M10 2.2v2.1M10 15.7v2.1M2.2 10h2.1M15.7 10h2.1M4.5 4.5l1.5 1.5M14 14l1.5 1.5M15.5 4.5 14 6M6 14l-1.5 1.5" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M16.5 12.4A6.8 6.8 0 0 1 7.6 3.5a6.9 6.9 0 1 0 8.9 8.9Z" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M3 6h14M3 10h14M3 14h14" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

/** Small schematics: each project gets its own, not a shared placeholder. */
function ProjectVisual({ kind }: { kind: Project['visual'] }) {
  if (kind === 'rings') {
    return (
      <svg className="viz" viewBox="0 0 220 140" aria-hidden="true" focusable="false">
        <circle cx="110" cy="70" r="52" />
        <circle cx="110" cy="70" r="34" />
        <circle cx="110" cy="70" r="16" />
        <path className="viz-accent" d="M60 92a58 58 0 0 1 96-40" />
        <circle className="viz-solid" cx="162" cy="52" r="4" />
      </svg>
    );
  }

  if (kind === 'grid') {
    return (
      <svg className="viz" viewBox="0 0 220 140" aria-hidden="true" focusable="false">
        <path d="M30 25h160M30 55h160M30 85h160M30 115h160" />
        <path d="M30 25v90M70 25v90M110 25v90M150 25v90M190 25v90" />
        <rect className="viz-accent" x="70" y="55" width="40" height="30" />
        <path className="viz-solid-line" d="M110 55v30" />
      </svg>
    );
  }

  if (kind === 'nodes') {
    return (
      <svg className="viz" viewBox="0 0 220 140" aria-hidden="true" focusable="false">
        <path d="M45 100 90 55l45 30 40-45" />
        <circle cx="45" cy="100" r="5" />
        <circle cx="90" cy="55" r="5" />
        <circle cx="135" cy="85" r="5" />
        <circle className="viz-accent" cx="175" cy="40" r="6" />
        <path className="viz-dashed" d="M45 100h130M90 55v45" />
      </svg>
    );
  }

  return (
    <svg className="viz" viewBox="0 0 220 140" aria-hidden="true" focusable="false">
      <path d="M25 70h40M95 70h30M155 70h40" />
      <rect x="65" y="52" width="30" height="36" rx="3" />
      <rect className="viz-accent" x="125" y="52" width="30" height="36" rx="3" />
      <path className="viz-dashed" d="M95 40v60M155 40v60" />
      <circle className="viz-solid" cx="25" cy="70" r="3.5" />
      <circle className="viz-solid" cx="195" cy="70" r="3.5" />
    </svg>
  );
}

function SectionHead({
  index,
  label,
  title,
  note,
}: {
  index: string;
  label: { uk: string; en: string };
  title: { uk: string; en: string };
  note?: { uk: string; en: string };
}) {
  return (
    <div className="section-head">
      <p className="section-label mono">
        <span>{index}</span>
        <T value={label} />
      </p>
      <h2 className="section-title">
        <T value={title} />
      </h2>
      {note ? (
        <p className="section-note">
          <T value={note} />
        </p>
      ) : null}
    </div>
  );
}

function HealthPanel({
  health,
  labels,
}: {
  health: { status: 'checking' | 'ok' | 'down'; db: 'up' | 'down' | 'unknown' };
  labels: typeof infra;
}) {
  const statusLabel =
    health.status === 'ok'
      ? labels.status.ok
      : health.status === 'down'
        ? labels.status.down
        : labels.status.checking;
  const dbLabel =
    health.db === 'up'
      ? labels.status.ok
      : health.db === 'down'
        ? labels.status.down
        : labels.status.checking;

  return (
    <div className="health">
      <div className="health-row">
        <span className="mono">
          <T value={labels.statusLabel} />
        </span>
        <span className={`health-value health-value--${health.status}`}>
          <span className="dot" aria-hidden="true" />
          <T value={statusLabel} />
        </span>
      </div>
      <div className="health-row">
        <span className="mono">
          <T value={labels.dbLabel} />
        </span>
        <span className={`health-value health-value--${health.db === 'up' ? 'ok' : health.db}`}>
          <span className="dot" aria-hidden="true" />
          <T value={dbLabel} />
        </span>
      </div>
      <p className="health-note mono">
        {health.status === 'down' ? 'GET /api/health · offline' : 'GET /api/health'}
      </p>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('uk');
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [activeNode, setActiveNode] = useState('edge');
  const [health, setHealth] = useState<{
    status: 'checking' | 'ok' | 'down';
    db: 'up' | 'down' | 'unknown';
  }>({ status: 'checking', db: 'unknown' });

  const reduced = usePrefersReducedMotion();

  // The pre-paint script already set theme and language on <html>; sync state
  // to it after hydration so aria attributes match the visible UI.
  useEffect(() => {
    setTheme(readTheme());
    setLang(readLang());
    setReady(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((response) => response.json())
      .then((data: { status?: string; db?: string }) => {
        if (cancelled) return;
        setHealth({
          status: data.status === 'ok' ? 'ok' : 'down',
          db: data.db === 'up' ? 'up' : data.db === 'down' ? 'down' : 'unknown',
        });
      })
      .catch(() => {
        if (!cancelled) setHealth({ status: 'down', db: 'unknown' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const toggleTheme = useCallback((event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    runViewTransition(
      'theme',
      () => {
        applyTheme(next);
        setTheme(next);
      },
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    );
  }, []);

  const toggleLang = useCallback(() => {
    const next: Lang = readLang() === 'uk' ? 'en' : 'uk';
    runViewTransition('lang', () => {
      applyLang(next);
      setLang(next);
    });
  }, []);

  const node = infra.nodes.find((item) => item.id === activeNode) ?? infra.nodes[1];

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        <T value={ui.skip} />
      </a>

      <header className="nav">
        <div className="nav-inner">
          <a className="brand" href="#top" aria-label="Omega">
            <span className="brand-word">OMEGA</span>
            <span className="brand-dot" aria-hidden="true" />
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#work">
              <T value={ui.work} />
            </a>
            <a href="#infra">
              <T value={ui.infra} />
            </a>
            <a href="#about">
              <T value={ui.about} />
            </a>
            <a href="#contact">
              <T value={ui.contact} />
            </a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="ctrl"
              onClick={toggleLang}
              aria-label={lang === 'uk' ? ui.language.uk : ui.language.en}
            >
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              className="ctrl ctrl--icon"
              onClick={toggleTheme}
              aria-label={lang === 'uk' ? ui.theme.uk : ui.theme.en}
              aria-pressed={theme === 'light'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <a className="btn btn--small nav-cta" href="#contact">
              <T value={contact.cta} />
              <ArrowUpRight />
            </a>
            <button
              type="button"
              className="burger"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <div id="mobile-menu" className="mobile-menu" hidden={!menuOpen}>
          <nav aria-label="Mobile">
            {[
              { href: '#work', label: ui.work },
              { href: '#infra', label: ui.infra },
              { href: '#about', label: ui.about },
              { href: '#contact', label: ui.contact },
            ].map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                <T value={item.label} />
                <ArrowUpRight />
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow mono">
                <span className="status-dot" aria-hidden="true" />
                <T value={hero.eyebrow} />
              </p>

              <h1 className="hero-title">
                <span className="hero-line">
                  <T value={hero.titleLines[0]} />
                </span>
                <span className="hero-line hero-line--accent">
                  <T value={hero.titleLines[1]} />
                </span>
              </h1>

              <p className="hero-lead">
                <T value={hero.lead} />
              </p>

              <div className="hero-actions">
                <a className="btn" href="#work">
                  <T value={hero.primary} />
                  <ArrowUpRight />
                </a>
                <a className="btn btn--ghost" href="#contact">
                  <T value={hero.secondary} />
                </a>
              </div>

              <ul className="hero-tech mono" aria-label="Core stack">
                {hero.tech.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="hero-visual">
              <div className="orbital">
                {ready ? (
                  <Suspense fallback={null}>
                    <Scene theme={theme} reducedMotion={reduced} />
                  </Suspense>
                ) : null}
                <span className="orbital-label">OMEGA</span>
              </div>
            </div>
          </div>

          <div className="container hero-foot mono">
            <span className="hero-status">
              <span className="status-dot" aria-hidden="true" />
              <T value={ui.available} />
            </span>
            <a className="scroll-hint" href="#work">
              <T value={hero.scroll} />
              <span className="scroll-line" aria-hidden="true" />
            </a>
            <span>01 / 08</span>
          </div>
        </section>

        <section className="section" id="work">
          <div className="container">
            <SectionHead
              index="02"
              label={projectCopy.label}
              title={projectCopy.title}
              note={projectCopy.note}
            />

            <div className="projects">
              {projects.map((project) => (
                <article className="project" key={project.id}>
                  <div className="project-index mono">{project.index}</div>

                  <div className="project-main">
                    <div className="project-head">
                      <h3>{project.name}</h3>
                      <span className="project-status mono">
                        <span className="status-dot status-dot--small" aria-hidden="true" />
                        <T value={project.status} />
                      </span>
                      <span className="mono project-year">{project.year}</span>
                    </div>

                    <p className="project-summary">
                      <T value={project.summary} />
                    </p>

                    <dl className="project-meta">
                      <div>
                        <dt className="mono">
                          <T value={projectCopy.roleLabel} />
                        </dt>
                        <dd>
                          <T value={project.role} />
                        </dd>
                      </div>
                      <div>
                        <dt className="mono">
                          <T value={projectCopy.stackLabel} />
                        </dt>
                        <dd className="chips">
                          {project.stack.map((item) => (
                            <span key={item} className="chip mono">
                              {item}
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>

                    {project.url ? (
                      <a
                        className="text-link"
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <T value={projectCopy.open} />
                        <ArrowUpRight />
                      </a>
                    ) : null}
                  </div>

                  <div className="project-visual">
                    <ProjectVisual kind={project.visual} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="infra">
          <div className="container">
            <SectionHead
              index="03"
              label={infra.label}
              title={infra.title}
              note={infra.note}
            />

            <div className="infra-board" data-active={node.id}>
              <div className="infra-flow">
                {infra.nodes.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className="flow-node"
                    aria-pressed={item.id === node.id}
                    onClick={() => setActiveNode(item.id)}
                  >
                    <span className="flow-index mono">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="flow-body">
                      <strong>{item.title}</strong>
                      <span className="mono flow-role">
                        <T value={item.role} />
                      </span>
                    </span>
                    <span className="flow-mark" aria-hidden="true" />
                  </button>
                ))}
                <div className="infra-health">
                  <HealthPanel health={health} labels={infra} />
                </div>
              </div>

              <aside className="infra-detail" aria-live="polite">
                <p className="mono detail-kicker">
                  <T value={node.role} />
                </p>
                <h3>{node.title}</h3>
                <p className="detail-body">
                  <T value={node.body} />
                </p>

                <div className="detail-block">
                  <p className="mono">
                    <T value={infra.techLabel} />
                  </p>
                  <ul className="chips">
                    {node.tech.map((item) => (
                      <li key={item} className="chip mono">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {node.id === 'monitoring' ? (
                  <HealthPanel health={health} labels={infra} />
                ) : null}

                {node.link ? (
                  <a
                    className="text-link"
                    href={node.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <T value={infra.open} />: {node.link.label}
                    <ArrowUpRight />
                  </a>
                ) : null}
              </aside>
            </div>
          </div>
        </section>

        <section className="section" id="stack">
          <div className="container">
            <SectionHead index="04" label={stack.label} title={stack.title} note={stack.note} />

            <div className="stack-list">
              {stack.groups.map((group) => (
                <div className="stack-row" key={group.group.en}>
                  <div className="stack-group">
                    <h3 className="mono">
                      <T value={group.group} />
                    </h3>
                    <p>
                      <T value={group.desc} />
                    </p>
                  </div>
                  <ul className="stack-items">
                    {group.items.map((item) => (
                      <li className="mono" key={item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="activity">
          <div className="container">
            <SectionHead
              index="05"
              label={activity.label}
              title={activity.title}
              note={activity.note}
            />

            <div className="repos">
              {activity.repos.map((repo) => (
                <a
                  className="repo"
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="repo-name">{repo.name}</span>
                  <span className="repo-desc">
                    <T value={repo.desc} />
                  </span>
                  <span className="repo-lang mono">
                    <span className="lang-dot" aria-hidden="true" />
                    {repo.lang}
                  </span>
                  <time className="repo-date mono" dateTime={repo.date}>
                    {repo.date}
                  </time>
                  <ArrowUpRight />
                </a>
              ))}
            </div>

            <div className="activity-foot">
              <span className="mono">
                <T value={activity.count} />
              </span>
              <a
                className="text-link"
                href="https://github.com/ItOmegaDev"
                target="_blank"
                rel="noopener noreferrer"
              >
                <T value={activity.all} />
                <ArrowUpRight />
              </a>
            </div>
          </div>
        </section>

        <section className="section" id="experience">
          <div className="container">
            <SectionHead
              index="06"
              label={experience.label}
              title={experience.title}
              note={experience.note}
            />

            <div className="experience">
              {experience.items.map((item, index) => (
                <article className="experience-row" key={item.title.en}>
                  <span className="mono experience-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>
                    <T value={item.title} />
                  </h3>
                  <p>
                    <T value={item.text} />
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="container">
            <SectionHead index="07" label={about.label} title={about.title} />

            <div className="about-grid">
              <div className="about-aside">
                <figure className="portrait">
                  <img
                    src="/avatar.jpg"
                    alt="Omega"
                    width="320"
                    height="320"
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
                <dl className="facts">
                  {about.facts.map((fact) => (
                    <div key={fact.label.en}>
                      <dt className="mono">{fact.value}</dt>
                      <dd>
                        <T value={fact.label} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="about-body">
                {about.paragraphs.map((paragraph) => (
                  <p key={paragraph.en}>
                    <T value={paragraph} />
                  </p>
                ))}

                <div className="principles">
                  {about.principles.map((principle) => (
                    <div className="principle" key={principle.title.en}>
                      <h3>
                        <T value={principle.title} />
                      </h3>
                      <p>
                        <T value={principle.text} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section section--contact" id="contact">
          <div className="container">
            <p className="section-label mono">
              <span>08</span>
              <T value={contact.label} />
            </p>
            <h2 className="contact-title">
              <T value={contact.title} />
              <br />
              <span className="contact-accent">
                <T value={contact.title2} />
              </span>
            </h2>
            <p className="contact-lead">
              <T value={contact.lead} />
            </p>

            <div className="contact-links">
              {contacts.map((item) => (
                <a
                  className="contact-link"
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="contact-label">
                    <T value={{ uk: item.label, en: item.label }} />
                  </span>
                  <span className="contact-handle mono">{item.handle}</span>
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="brand-word">OMEGA</span>
            <span className="mono">
              <T value={contact.footer} />
            </span>
          </div>
          <div className="footer-meta mono">
            <a href="#top">Back to top</a>
            <span>© {new Date().getFullYear()} Omega</span>
            <span>
              <T value={contact.rights} />
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
