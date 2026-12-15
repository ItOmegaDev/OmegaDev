import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation } from 'react-router';
import { T } from './components/T';
import { brand, contact, nav, ui } from './content';
import SceneSSR from './SceneSSR';

const Scene = lazy(() => import('./Scene'));

const THEME_KEY = 'omega.theme';
const LANG_KEY = 'omega.lang';

export type Theme = 'dark' | 'light';
export type Lang = 'uk' | 'en';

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
  try {
    window.localStorage.setItem(LANG_KEY, next);
  } catch {
    // Storage is optional, the DOM is the source of truth.
  }
}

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

/* Context ------------------------------------------------------------------ */

interface SiteState {
  theme: Theme;
  lang: Lang;
  reduced: boolean;
  toggleTheme: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  toggleLang: (event: ReactMouseEvent<HTMLButtonElement>) => void;
}

const SiteContext = createContext<SiteState | null>(null);

export function useSite(): SiteState {
  const value = useContext(SiteContext);
  if (!value) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return value;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  // Start from the values baked into the prerendered HTML so hydration matches.
  // The theme-init script has already moved <html> to the stored theme/lang; we
  // only sync React state after mount, never during the first render.
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('uk');
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    setTheme(readTheme());
    setLang(readLang());
  }, []);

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

  const toggleLang = useCallback((event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next: Lang = readLang() === 'uk' ? 'en' : 'uk';
    runViewTransition(
      'lang',
      () => {
        applyLang(next);
        setLang(next);
      },
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    );
  }, []);

  const value = useMemo<SiteState>(
    () => ({ theme, lang, reduced, toggleTheme, toggleLang }),
    [theme, lang, reduced, toggleTheme, toggleLang],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/** Observes [data-reveal] nodes on every route and flips them on as they enter. */
export function useReveal(reduced: boolean) {
  const { pathname } = useLocation();
  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'),
    );
    if (!targets.length) return;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((target) => target.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [reduced, pathname]);
}

/* Scene -------------------------------------------------------------------- */

export function SceneStage() {
  const { theme, reduced } = useSite();
  const [live, setLive] = useState(false);

  useEffect(() => {
    // Defer WebGL to the next frame so it never blocks hydration or LCP.
    const id = window.requestAnimationFrame(() => setLive(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      {live ? (
        <Suspense fallback={<SceneSSR theme={theme} reducedMotion={reduced} />}>
          <Scene theme={theme} reducedMotion={reduced} />
        </Suspense>
      ) : (
        <SceneSSR theme={theme} reducedMotion={reduced} />
      )}
      <div className="stage-noise" />
    </div>
  );
}

/* Icons -------------------------------------------------------------------- */

function Arrow() {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M4.5 13.5 13.5 4.5M5.5 4.5h8v8" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <circle cx="9" cy="9" r="3.2" />
      <path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.7 3.7l1.4 1.4M12.9 12.9l1.4 1.4M14.3 3.7l-1.4 1.4M5.1 12.9l-1.4 1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M15.2 11.3A6.4 6.4 0 0 1 6.7 2.8a6.5 6.5 0 1 0 8.5 8.5Z" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      {open ? <path d="M4 4l10 10M14 4 4 14" /> : <path d="M2.5 5.5h13M2.5 9h13M2.5 12.5h13" />}
    </svg>
  );
}

/* Chrome ------------------------------------------------------------------- */

export function useClock(): string {
  const [clock, setClock] = useState('');
  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Europe/Kyiv',
        hour12: false,
      }).format(new Date());
    setClock(format());
    const timer = window.setInterval(() => setClock(format()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  return clock;
}

export function SiteHeader() {
  const { theme, lang, toggleTheme, toggleLang } = useSite();
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [progress, setProgress] = useState(0);
  const clock = useClock();
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      frame = window.requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        setScrolled(window.scrollY > 32);
        const lift = Math.min(window.scrollY, window.innerHeight) * 0.16;
        document.documentElement.style.setProperty('--hero-lift', `${lift.toFixed(1)}px`);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!onHome) {
      setActiveSection('');
      return;
    }
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveSection(entry.target.id === 'top' ? '' : entry.target.id);
        });
      },
      { rootMargin: '-42% 0px -56% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />

      <header className={`nav${scrolled ? ' nav--solid' : ''}${onHome ? '' : ' nav--page'}`}>
        {onHome ? (
          <a className="nav-brand" href="#top" aria-label="Omega">
            <span className="nav-brand-word">{brand.toUpperCase()}</span>
            <span className="nav-brand-mark" aria-hidden="true" />
          </a>
        ) : (
          <Link className="nav-brand" to="/" aria-label="Omega">
            <span className="nav-brand-word">{brand.toUpperCase()}</span>
            <span className="nav-brand-mark" aria-hidden="true" />
          </Link>
        )}

        <nav className="nav-links" aria-label="Sections">
          {nav.map((item) => {
            const id = item.href.slice(1);
            const className = activeSection === id ? 'is-active' : undefined;
            const current = activeSection === id ? 'location' : undefined;
            return onHome ? (
              <a key={item.href} href={item.href} className={className} aria-current={current}>
                <span className="nav-num">{item.index}</span>
                <T value={item.label} />
              </a>
            ) : (
              <Link key={item.href} to={`/${item.href}`} className={className}>
                <span className="nav-num">{item.index}</span>
                <T value={item.label} />
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="ctrl ctrl--text"
            onClick={toggleLang}
            aria-label={lang === 'uk' ? ui.language.uk : ui.language.en}
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            className="ctrl"
            onClick={toggleTheme}
            aria-label={lang === 'uk' ? ui.theme.uk : ui.theme.en}
            aria-pressed={theme === 'light'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            type="button"
            className="ctrl ctrl--menu"
            aria-expanded={menuOpen}
            aria-controls="overlay-menu"
            aria-label={menuOpen ? ui.close.en : ui.menu.en}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </header>

      <div id="overlay-menu" className="overlay" hidden={!menuOpen} ref={menuRef}>
        <nav className="overlay-nav" aria-label="Mobile">
          {nav.map((item) =>
            onHome ? (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                <span className="nav-num">{item.index}</span>
                <T value={item.label} />
                <Arrow />
              </a>
            ) : (
              <Link key={item.href} to={`/${item.href}`} onClick={() => setMenuOpen(false)}>
                <span className="nav-num">{item.index}</span>
                <T value={item.label} />
                <Arrow />
              </Link>
            ),
          )}
        </nav>
        <div className="overlay-foot">
          <a href="https://github.com/ItOmegaDev" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://t.me/ItOmega" target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <span className="mono">{clock || '--:--'} KYIV</span>
        </div>
      </div>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <span className="footer-brand">{brand.toUpperCase()}</span>
      <span className="footer-copy">
        <T value={contact.footer} />
      </span>
      <div className="footer-meta mono">
        <a href="#top" onClick={(event) => {
          // On inner routes there is no #top anchor: scroll the window instead.
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}>
          <T value={contact.backTop} />
        </a>
        <span>© {new Date().getFullYear()}</span>
        <span>
          <T value={contact.rights} />
        </span>
      </div>
    </footer>
  );
}

export function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export { Arrow };
