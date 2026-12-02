import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { FALLBACK_PROFILE } from './fallback';
import type { Lang, Localized, Profile } from './types';

const Scene = lazy(() => import('./Scene'));

const LANG_KEY = 'omega.lang';
const THEME_KEY = 'omega.theme';
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

type Theme = 'dark' | 'light';

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

/**
 * Runs a DOM swap through the View Transitions API when it is available, so
 * theme and language changes cross-fade instead of snapping. Falls back to a
 * plain swap plus a CSS colour fade, and respects reduced motion.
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

  // A transition is already running: swap immediately, never queue.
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
    // Commit synchronously so the new snapshot is guaranteed to be the new UI.
    flushSync(update);
  });

  const cleanup = () => {
    delete root.dataset.transition;
  };

  // `finished` can stay pending if the transition is skipped (rapid clicks),
  // so a timer guarantees the flag never sticks.
  transition.ready.catch(() => undefined);
  transition.finished.finally(cleanup);
  window.setTimeout(cleanup, 1400);
}

function Mark({ className = 'brand-mark' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M32 12.5 48.5 22.1v19.8L32 51.5 15.5 41.9V22.1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="5.4" fill="var(--accent-2)" />
    </svg>
  );
}

function readLang(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === 'uk' || stored === 'en') return stored;
  } catch {
    // storage may be blocked
  }
  return 'uk';
}

function readTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // storage may be blocked
  }
  return 'dark';
}

const UI = {
  uk: {
    navWork: 'Роботи',
    navAbout: 'Про мене',
    navServices: 'Послуги',
    navContact: 'Контакт',
    hire: 'Найняти',
    available: 'Відкритий до проєктів',
    heroRole: 'Software Engineer / Full-Stack & Infrastructure',
    heroNote: 'Проєктую, будую й деплою системи - від інтерфейсу до сервера.',
    ctaWork: 'Дивитись роботи',
    ctaTalk: 'Написати в Telegram',
    scroll: 'Скроль',
    aboutLabel: 'Про мене',
    aboutTitle: "П'ятнадцять. І вже в продакшені.",
    aboutLead:
      'Мені лише 15 - і я доводжу системи до стану, коли ними користуються щодня. Так, я знаю, що гарний. Це бонус, а не технічна вимога.',
    statAge: 'років',
    statProjects: 'проєктів',
    statTech: 'технологій',
    statDomains: 'напрямки',
    directionsLabel: 'Напрямки',
    workLabel: 'Роботи',
    workTitle: 'Обрані роботи',
    workHint: 'Скроль - галерея їде',
    workCount: (n: number) => `${n} проєктів`,
    servicesLabel: 'Послуги',
    servicesTitle: 'Що можу зробити',
    servicesLead: 'Від сторінки до інфраструктури. Фіксована ціна, зрозумілі терміни.',
    from: 'від',
    perMonth: '/міс',
    termsTitle: 'Умови',
    stackLabel: 'Стек',
    stackTitle: 'Інструменти',
    contactLabel: 'Контакт',
    contactTitle: 'Збудуймо щось живе',
    contactLead: 'Відкритий до проєктів, колаборацій і цікавих задач. Відповідаю швидко.',
    communityTitle: 'Спільнота',
    footerBuilt: 'Зроблено вручну. Three.js, React і трохи зухвалості.',
    rights: 'Усі права захищено.',
    theme: 'Тема',
    statusLive: 'Працює',
    statusDev: 'В розробці',
    statusAbandoned: 'Покинуто',
    statusMvp: 'MVP',
    statusProto: 'Прототип',
    ageChip: '15 років',
    nowChip: 'Зараз',
  },
  en: {
    navWork: 'Work',
    navAbout: 'About',
    navServices: 'Services',
    navContact: 'Contact',
    hire: 'Hire me',
    available: 'Available for work',
    heroRole: 'Software Engineer / Full-Stack & Infrastructure',
    heroNote: 'I design, build and ship systems - from the interface down to the server.',
    ctaWork: 'View work',
    ctaTalk: 'Message on Telegram',
    scroll: 'Scroll',
    aboutLabel: 'About',
    aboutTitle: 'Fifteen. Already in production.',
    aboutLead:
      "I'm only 15 - and I take systems to the point where people rely on them daily. Yes, I know I'm good-looking. It's a bonus, not a requirement.",
    statAge: 'years old',
    statProjects: 'projects',
    statTech: 'technologies',
    statDomains: 'domains',
    directionsLabel: 'Directions',
    workLabel: 'Work',
    workTitle: 'Selected work',
    workHint: 'Scroll - the gallery moves',
    workCount: (n: number) => `${n} projects`,
    servicesLabel: 'Services',
    servicesTitle: 'What I can build',
    servicesLead: 'From a page to the infrastructure. Fixed price, clear timelines.',
    from: 'from',
    perMonth: '/mo',
    termsTitle: 'Terms',
    stackLabel: 'Stack',
    stackTitle: 'Tools',
    contactLabel: 'Contact',
    contactTitle: "Let's build something alive",
    contactLead: "Open to projects, collaborations and interesting problems. I reply fast.",
    communityTitle: 'Community',
    footerBuilt: 'Built by hand. Three.js, React and a little audacity.',
    rights: 'All rights reserved.',
    theme: 'Theme',
    statusLive: 'Live',
    statusDev: 'In development',
    statusAbandoned: 'Abandoned',
    statusMvp: 'MVP',
    statusProto: 'Prototype',
    ageChip: '15 y.o.',
    nowChip: 'Now',
  },
} as const;

function statusLabel(status: Localized, ui: (typeof UI)['uk'] | (typeof UI)['en']): string {
  const value = status.uk.toLowerCase();
  if (value.includes('покинуто') || value.includes('abandoned')) return ui.statusAbandoned;
  if (value.includes('розробці') || value.includes('development')) return ui.statusDev;
  if (value.includes('mvp')) return ui.statusMvp;
  if (value.includes('прототип') || value.includes('prototype')) return ui.statusProto;
  return ui.statusLive;
}

function statusClass(status: Localized): string {
  const value = status.uk.toLowerCase();
  if (value.includes('покинуто') || value.includes('abandoned')) return 'is-abandoned';
  if (value.includes('розробці') || value.includes('development')) return 'is-dev';
  return 'is-live';
}

function useTypewriter(text: string, speed: number, enabled: boolean) {
  const [displayed, setDisplayed] = useState(enabled ? '' : text);
  const [done, setDone] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(text);
      setDone(true);
      return;
    }
    setDisplayed('');
    setDone(false);
    let index = 0;
    const interval = window.setInterval(() => {
      if (index < text.length) {
        setDisplayed(text.slice(0, index + 1));
        index += 1;
      } else {
        setDone(true);
        window.clearInterval(interval);
      }
    }, speed);
    return () => window.clearInterval(interval);
  }, [text, speed, enabled]);

  return { displayed, done };
}

function Typewriter({ text, speed = 28, className = '' }: { text: string; speed?: number; className?: string }) {
  const reduce = useReducedMotion() ?? false;
  const { displayed, done } = useTypewriter(text, speed, !reduce);
  return (
    <span className={className}>
      {displayed}
      {!done && <span className="type-cursor" aria-hidden="true" />}
    </span>
  );
}

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({
  index,
  label,
  title,
  lead,
}: {
  index: string;
  label: string;
  title: string;
  lead?: string;
}) {
  return (
    <Reveal className="section-head">
      <p className="section-index">
        <span>{index}</span>
        {label}
      </p>
      <h2 className="section-title">{title}</h2>
      {lead && <p className="section-lead">{lead}</p>}
    </Reveal>
  );
}

const spotlight = (event: ReactMouseEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
};

function Projects({
  profile,
  ui,
  t,
}: {
  profile: Profile;
  ui: (typeof UI)['uk'] | (typeof UI)['en'];
  t: (value: Localized) => string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    if (reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wrap = wrapRef.current;
    const trackElement = trackRef.current;
    if (!wrap || !trackElement) return;

    let frame = 0;

    const layout = () => {
      if (window.innerWidth < 900) {
        wrap.style.height = '';
        trackElement.style.transform = '';
        return;
      }
      const distance = Math.max(0, trackElement.scrollWidth - window.innerWidth + 24);
      wrap.style.height = `${window.innerHeight + distance}px`;
    };

    const update = () => {
      frame = 0;
      if (window.innerWidth < 900) return;
      const rect = wrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const distance = Math.max(0, trackElement.scrollWidth - window.innerWidth + 24);
      trackElement.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.02, progress)})`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    layout();
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', layout);
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', layout);
      window.removeEventListener('resize', onScroll);
      wrap.style.height = '';
      trackElement.style.transform = '';
    };
  }, [reduce]);

  return (
    <section id="projects" className="band band--projects">
      <div ref={wrapRef} className="projects-scroll">
        <div className="projects-pin">
          <div className="container projects-head">
            <Reveal>
              <p className="section-index">
                <span>02</span>
                {ui.workLabel}
              </p>
              <div className="projects-headline">
                <h2 className="section-title">{ui.workTitle}</h2>
                <div className="projects-head-meta">
                  <span>{ui.workCount(profile.projects.length)}</span>
                  <span className="projects-hint">{ui.workHint}</span>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="projects-viewport">
            <div ref={trackRef} className="projects-track">
              {profile.projects.map((project, index) => (
                <article
                  key={project.id}
                  className="work-card"
                  onMouseMove={spotlight}
                >
                  <div className="work-card-top">
                    <span className="work-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="work-year">{project.year}</span>
                  </div>
                  <div className="work-card-body">
                    <p className="work-cat">{t(project.category)}</p>
                    <h3 className="work-name">{project.name}</h3>
                    <p className="work-summary">{t(project.summary)}</p>
                    <ul className="work-points">
                      {project.highlights.map((point) => (
                        <li key={point.uk}>{t(point)}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="work-card-foot">
                    <span className={`work-status ${statusClass(project.status)}`}>
                      <i aria-hidden="true" />
                      {statusLabel(project.status, ui)}
                    </span>
                    <div className="work-stack">
                      {project.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
              <div className="work-endcap" aria-hidden="true">
                <span>END</span>
                <span className="work-endcap-line" />
              </div>
            </div>
          </div>

          <div className="container projects-progress">
            <span ref={barRef} className="projects-progress-fill" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readLang);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [profile, setProfile] = useState<Profile>(FALLBACK_PROFILE);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const reduce = useReducedMotion() ?? false;
  const t = useCallback((value: Localized) => value[lang] ?? value.uk, [lang]);
  const ui = UI[lang];
  const age = profile.age ?? 15;

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    fetch('/api/profile', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<Profile>;
      })
      .then((data) => {
        if (!cancelled) setProfile({ ...FALLBACK_PROFILE, ...data });
      })
      .catch(() => {
        // keep the bundled copy
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = document.documentElement;
    const onMove = (event: PointerEvent) => {
      root.style.setProperty('--sx', `${event.clientX}px`);
      root.style.setProperty('--sy', `${event.clientY}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const stackLine = useMemo(
    () => profile.stack.flatMap((group) => group.items).slice(0, 7),
    [profile.stack],
  );

  const techCount = useMemo(() => {
    const unique = new Set<string>();
    profile.stack.forEach((group) => group.items.forEach((item) => unique.add(item)));
    profile.projects.forEach((project) => project.stack.forEach((item) => unique.add(item)));
    return unique.size;
  }, [profile.stack, profile.projects]);

  const telegram = profile.contacts.find((contact) => contact.id === 'telegram');
  const github = profile.contacts.find((contact) => contact.id === 'github');
  const channel = profile.contacts.find((contact) => contact.id === 'channel');

  const toggleTheme = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    runViewTransition(
      'theme',
      () => setTheme((previous) => (previous === 'dark' ? 'light' : 'dark')),
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    );
  };
  const toggleLang = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    runViewTransition(
      'lang',
      () => setLang((previous) => (previous === 'uk' ? 'en' : 'uk')),
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    );
  };

  return (
    <div className="app">
      <Suspense fallback={null}>
        <Scene theme={theme} reducedMotion={reduce} />
      </Suspense>
      <div className="ambient" aria-hidden="true">
        <div className="ambient-orb ambient-orb--one" />
        <div className="ambient-orb ambient-orb--two" />
        <div className="ambient-orb ambient-orb--three" />
      </div>
      <div className="grid-floor" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true">
        <div ref={progressRef} className="scroll-progress-fill" />
      </div>

      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="nav-inner">
          <a href="#top" className="nav-brand" aria-label={profile.brand}>
            <span className="nav-mark" aria-hidden="true">
              <Mark />
            </span>
            <span className="nav-word">{profile.brand.toLowerCase()}</span>
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#projects">{ui.navWork}</a>
            <a href="#about">{ui.navAbout}</a>
            <a href="#services">{ui.navServices}</a>
            <a href="#contact">{ui.navContact}</a>
          </nav>
          <div className="nav-actions">
            <button type="button" className="ghost-btn" onClick={toggleLang} aria-label="Switch language">
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={ui.theme}
              aria-pressed={theme === 'light'}
            >
              {theme === 'dark' ? (
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path
                    d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
            {telegram && (
              <a className="nav-cta" href={telegram.url} target="_blank" rel="noopener noreferrer">
                {ui.hire}
              </a>
            )}
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-copy">
              <motion.p
                className="hero-kicker"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={reduce ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <span className="pulse-dot" aria-hidden="true" />
                {age} · {ui.heroRole}
              </motion.p>

              <h1 className="hero-title" aria-label={profile.brand}>
                {Array.from(profile.brand.toUpperCase()).map((letter, index) => (
                  <span className="hero-letter-mask" key={`${letter}-${index}`}>
                    <motion.span
                      className={`hero-letter ${index === profile.brand.length - 1 ? 'is-outline' : ''}`}
                      initial={reduce ? false : { y: '115%', rotate: 4 }}
                      animate={reduce ? undefined : { y: 0, rotate: 0 }}
                      transition={{ duration: 0.95, delay: 0.05 * index, ease: EASE }}
                    >
                      {letter}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <div className="hero-role">
                <Typewriter text={t(profile.subtitle)} speed={34} />
              </div>

              <motion.p
                className="hero-note"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={reduce ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
              >
                {ui.heroNote}
              </motion.p>

              <motion.div
                className="hero-actions"
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={reduce ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
              >
                <a className="btn btn--solid" href="#projects">
                  <span>{ui.ctaWork}</span>
                  <span aria-hidden="true">↓</span>
                </a>
                {telegram && (
                  <a className="btn btn--line" href={telegram.url} target="_blank" rel="noopener noreferrer">
                    <span>{ui.ctaTalk}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </motion.div>

              <motion.div
                className="hero-meta"
                initial={reduce ? false : { opacity: 0 }}
                animate={reduce ? undefined : { opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7 }}
              >
                <span>{t(profile.location)}</span>
                <span className="hero-meta-sep" aria-hidden="true" />
                <span>{stackLine.slice(0, 4).join(' · ')}</span>
              </motion.div>
            </div>

            <motion.div
              className="hero-portrait"
              initial={reduce ? false : { opacity: 0, scale: 0.9, rotate: -3 }}
              animate={reduce ? undefined : { opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.25, ease: EASE }}
            >
              <div className="portrait-orbit" aria-hidden="true" />
              <div className="portrait-frame">
                <img src="/avatar.jpg" alt={profile.brand} width={320} height={320} />
              </div>
              <span className="portrait-chip portrait-chip--age">{ui.ageChip}</span>
              <span className="portrait-chip portrait-chip--status">
                <span className="pulse-dot" aria-hidden="true" />
                {ui.available}
              </span>
            </motion.div>
          </div>

          <div className="hero-foot container">
            <span className="hero-scroll">
              <span className="hero-scroll-line" aria-hidden="true" />
              {ui.scroll}
            </span>
            <span className="hero-code mono">// build · ship · repeat</span>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div className="marquee-group" key={copy}>
                {[...stackLine, 'Three.js', 'Arch Linux'].map((item, index) => (
                  <span className="marquee-item" key={`${copy}-${item}-${index}`}>
                    {item}
                    <i />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section id="about" className="band">
          <div className="container">
            <SectionHead index="01" label={ui.aboutLabel} title={ui.aboutTitle} />
            <div className="about-layout">
              <Reveal className="about-quote">
                <span className="about-age" aria-hidden="true">
                  {age}
                </span>
                <p className="about-lead">{ui.aboutLead}</p>
                {profile.about.paragraphs.map((paragraph) => (
                  <p className="about-text" key={paragraph.uk}>
                    {t(paragraph)}
                  </p>
                ))}
                <p className="about-meta">{t(profile.meta)}</p>
              </Reveal>

              <div className="about-side">
                <Reveal delay={0.05}>
                  <div className="stat-grid">
                    <div className="stat">
                      <span className="stat-value">{age}</span>
                      <span className="stat-label">{ui.statAge}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">{String(profile.projects.length).padStart(2, '0')}</span>
                      <span className="stat-label">{ui.statProjects}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">{techCount}+</span>
                      <span className="stat-label">{ui.statTech}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">
                        {String(profile.about.directions.length).padStart(2, '0')}
                      </span>
                      <span className="stat-label">{ui.statDomains}</span>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={0.1}>
                  <p className="side-label">{ui.directionsLabel}</p>
                  <ul className="direction-list">
                    {profile.about.directions.map((direction, index) => (
                      <li className="direction-item" key={direction.title.uk}>
                        <span className="direction-index">{String(index + 1).padStart(2, '0')}</span>
                        <div>
                          <p className="direction-title">{t(direction.title)}</p>
                          <p className="direction-text">{t(direction.text)}</p>
                          <div className="direction-tech">
                            {direction.tech.map((tech) => (
                              <span key={tech}>{tech}</span>
                            ))}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        <Projects profile={profile} ui={ui} t={t} />

        <section id="services" className="band">
          <div className="container">
            <SectionHead
              index="03"
              label={ui.servicesLabel}
              title={ui.servicesTitle}
              lead={ui.servicesLead}
            />

            <div className="service-grid">
              {profile.services.map((service, index) => (
                <Reveal delay={(index % 3) * 0.05} key={service.id}>
                  <article className="service-card" onMouseMove={spotlight}>
                    <div className="service-top">
                      <span className="service-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="service-term">{t(service.term)}</span>
                    </div>
                    <h3 className="service-name">{t(service.name)}</h3>
                    <p className="service-desc">{t(service.description)}</p>
                    <div className="service-foot">
                      <span className="service-price">
                        {ui.from} ${service.price}
                        {service.monthly ? <em>{ui.perMonth}</em> : null}
                      </span>
                      <span className="service-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1} className="terms-block">
              <p className="side-label">{ui.termsTitle}</p>
              <ul className="terms-list">
                {profile.engagement.map((item) => (
                  <li key={item.uk}>{t(item)}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="stack" className="band band--stack">
          <div className="container">
            <SectionHead index="04" label={ui.stackLabel} title={ui.stackTitle} />
            <div className="stack-grid">
              {profile.stack.map((group, index) => (
                <Reveal delay={index * 0.04} key={group.group}>
                  <div className="stack-group">
                    <p className="stack-group-title">{group.group}</p>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="band band--contact">
          <div className="container">
            <Reveal>
              <p className="section-index">
                <span>05</span>
                {ui.contactLabel}
              </p>
              <h2 className="contact-title">
                <span className="contact-title-line">{ui.contactTitle}</span>
              </h2>
              <p className="contact-lead">{ui.contactLead}</p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="contact-actions">
                {telegram && (
                  <a className="btn btn--solid btn--big" href={telegram.url} target="_blank" rel="noopener noreferrer">
                    <span>Telegram</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                {github && (
                  <a className="btn btn--line btn--big" href={github.url} target="_blank" rel="noopener noreferrer">
                    <span>GitHub</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <ul className="contact-list">
                {profile.contacts.map((contact, index) => (
                  <li key={contact.id}>
                    <a
                      className="contact-row"
                      href={contact.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseMove={spotlight}
                    >
                      <span className="contact-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="contact-name">{contact.label}</span>
                      <span className="contact-handle">{contact.handle}</span>
                      <span className="contact-note">{t(contact.note)}</span>
                      <span className="contact-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>

            {channel && (
              <Reveal delay={0.16}>
                <div className="community">
                  <div>
                    <p className="side-label">{ui.communityTitle}</p>
                    <p className="community-title">{t(profile.community.title)}</p>
                    <p className="community-text">{t(profile.community.text)}</p>
                  </div>
                  <a className="btn btn--line" href={channel.url} target="_blank" rel="noopener noreferrer">
                    <span>{channel.handle}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="nav-mark" aria-hidden="true">
              <Mark />
            </span>
            <div>
              <p>{profile.brand}</p>
              <span>{t(profile.title)}</span>
            </div>
          </div>
          <p className="footer-built">{ui.footerBuilt}</p>
          <p className="footer-copy">
            © {new Date().getFullYear()} {profile.brand} · {ui.rights}
          </p>
        </div>
      </footer>
    </div>
  );
}
