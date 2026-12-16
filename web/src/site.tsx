import {
  createContext,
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
import { brand, contact, contacts, nav, ui } from './content';
import {
  CHANNEL_CODE,
  CHANNEL_LABEL,
  MODES,
  setChannel,
  signal,
  type Channel,
} from './signal/engine';
import { openPalette } from './signal/Palette';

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
  transition.finished.catch(() => undefined);
  transition.finished.finally(cleanup);
  window.setTimeout(cleanup, 1400);
}

/* Context ------------------------------------------------------------------ */

interface SiteState {
  theme: Theme;
  lang: Lang;
  reduced: boolean;
  channel: Channel;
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
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('uk');
  const [channel, setActiveChannel] = useState<Channel>('hero');
  const reduced = usePrefersReducedMotion();
  const { pathname } = useLocation();

  useEffect(() => {
    setTheme(readTheme());
    setLang(readLang());
  }, []);

  // Keep the engine in sync with the document, not with React state.
  useEffect(() => {
    signal.theme = theme;
  }, [theme]);

  useEffect(() => {
    signal.reduced = reduced;
  }, [reduced]);

  // One scroll reader for the whole site: writes the mutable engine store and
  // the two chrome readouts through refs, so scrolling never re-renders React.
  useEffect(() => {
    let frame = 0;
    let previous = window.scrollY;
    let previousTime = performance.now();

    const read = () => {
      const now = performance.now();
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const delta = y - previous;
      const dt = Math.max(8, now - previousTime);
      signal.scrollY = y;
      signal.velocity = signal.velocity * 0.82 + (delta / dt) * 60 * 0.18;
      signal.progress = max > 0 ? Math.min(1, y / max) : 0;
      previous = y;
      previousTime = now;
      document.documentElement.style.setProperty('--scroll-progress', signal.progress.toFixed(4));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        read();
      });
    };

    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // The section under the middle of the viewport owns the waveform.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-channel]'));
    if (!sections.length) return;
    setChannel('hero');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const next = entry.target.getAttribute('data-channel') as Channel | null;
          if (next) {
            setChannel(next);
            setActiveChannel(next);
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  const toggleTheme = useCallback((event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    runViewTransition(
      'theme',
      () => {
        applyTheme(next);
        signal.theme = next;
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
    () => ({ theme, lang, reduced, channel, toggleTheme, toggleLang }),
    [theme, lang, reduced, channel, toggleTheme, toggleLang],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/* Reveal hook -------------------------------------------------------------- */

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

/* Clock -------------------------------------------------------------------- */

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

/* Chrome ------------------------------------------------------------------- */

export function SiteHeader() {
  const { theme, lang, channel, toggleTheme, toggleLang } = useSite();
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const clock = useClock();
  const barRef = useRef<HTMLSpanElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        if (pctRef.current) {
          pctRef.current.textContent = `${String(Math.round(progress * 100)).padStart(3, '0')}%`;
        }
        setScrolled(window.scrollY > 24);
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

  const mode = MODES[channel];

  return (
    <>
      <header className={`bezel${scrolled ? ' bezel--solid' : ''}`}>
        <div className="bezel-row">
          {onHome ? (
            <span className="bezel-brand" aria-label="Omega">
              <span className="bezel-word">{brand.toUpperCase()}</span>
              <span className="bezel-mark" aria-hidden="true" />
            </span>
          ) : (
            <Link className="bezel-brand" to="/" aria-label="Omega">
              <span className="bezel-word">{brand.toUpperCase()}</span>
              <span className="bezel-mark" aria-hidden="true" />
            </Link>
          )}

          <div className="bezel-channel mono" aria-live="polite">
            <span className="bezel-ch">CH.{CHANNEL_CODE[channel]}</span>
            <span className="bezel-ch-name">{CHANNEL_LABEL[channel]}</span>
          </div>

          <div className="bezel-actions">
            <button
              type="button"
              className="bezel-key mono"
              onClick={openPalette}
              aria-label={lang === 'uk' ? 'Відкрити командний рядок' : 'Open command palette'}
            >
              <span className="bezel-key-mod" aria-hidden="true">
                ⌘
              </span>
              <span className="bezel-key-mod bezel-key-mod--touch" aria-hidden="true">
                ⌕
              </span>
              <span className="bezel-key-k" aria-hidden="true">
                K
              </span>
            </button>
            <button
              type="button"
              className="bezel-btn mono"
              onClick={toggleLang}
              aria-label={ui.language[lang]}
            >
              {lang === 'uk' ? 'UA' : 'EN'}
            </button>
            <button
              type="button"
              className="bezel-btn"
              onClick={toggleTheme}
              aria-label={ui.theme[lang]}
              aria-pressed={theme === 'light'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              type="button"
              className="bezel-btn bezel-btn--menu"
              aria-expanded={menuOpen}
              aria-controls="overlay-menu"
              aria-label={menuOpen ? ui.close[lang] : ui.menu[lang]}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        </div>

        <div className="bezel-tape mono" aria-hidden="true">
          <span className="bezel-tape-cell">
            <span className="bezel-tape-k">TRC</span> {Math.round(mode.traces)}
          </span>
          <span className="bezel-tape-cell">
            <span className="bezel-tape-k">AMP</span> {mode.amp.toFixed(2)}
          </span>
          <span className="bezel-tape-cell">
            <span className="bezel-tape-k">FRQ</span> {Math.round(mode.freq * 1000)}
          </span>
          <span className="bezel-tape-cell bezel-tape-cell--grow">
            <span className="bezel-tape-k">SCAN</span>
            <span className="bezel-meter">
              <span className="bezel-meter-fill" ref={barRef} />
            </span>
          </span>
          <span className="bezel-tape-cell">
            <span ref={pctRef}>000%</span>
          </span>
        </div>
      </header>

      <ChannelRail />

      <div id="overlay-menu" className="overlay" hidden={!menuOpen}>
        <nav className="overlay-nav" aria-label="Mobile">
          {nav.map((item) =>
            onHome ? (
              <a
                key={item.href}
                href={item.href}
                data-cursor="GO"
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-num mono">{item.index}</span>
                <T value={item.label} />
                <Arrow />
              </a>
            ) : (
              <Link
                key={item.href}
                to={`/${item.href}`}
                data-cursor="GO"
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-num mono">{item.index}</span>
                <T value={item.label} />
                <Arrow />
              </Link>
            ),
          )}
        </nav>
        <div className="overlay-foot mono">
          <a href="https://github.com/ItOmegaDev" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://t.me/ItOmega" target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
          <span>{clock || '--:--'} KYIV</span>
        </div>
      </div>
    </>
  );
}

function ChannelRail() {
  const { channel } = useSite();
  const { pathname } = useLocation();
  const onHome = pathname === '/';

  return (
    <nav className="rail" aria-label="Channels">
      <span className="rail-cap mono" aria-hidden="true">
        CH
      </span>
      {nav.map((item) => {
        const id = item.href.slice(1) as Channel;
        const active = onHome && channel === id;
        const label = CHANNEL_LABEL[id];
        return onHome ? (
          <a
            key={item.href}
            href={item.href}
            className={`rail-item${active ? ' is-active' : ''}`}
            aria-current={active ? 'true' : undefined}
            data-cursor="JUMP"
          >
            <span className="rail-tick" aria-hidden="true" />
            <span className="rail-num mono">{item.index}</span>
            <span className="rail-label mono">{label}</span>
          </a>
        ) : (
          <Link
            key={item.href}
            to={`/${item.href}`}
            className="rail-item"
            data-cursor="JUMP"
          >
            <span className="rail-tick" aria-hidden="true" />
            <span className="rail-num mono">{item.index}</span>
            <span className="rail-label mono">{label}</span>
          </Link>
        );
      })}
      <span className="rail-cap mono" aria-hidden="true">
        {String(nav.length).padStart(2, '0')}
      </span>
    </nav>
  );
}

export function SiteFooter() {
  const clock = useClock();
  return (
    <footer className="plate">
      <div className="plate-mark" aria-hidden="true">
        {brand.toUpperCase()}
      </div>

      <div className="plate-grid">
        <div className="plate-col">
          <span className="plate-k mono">CHANNELS</span>
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} data-cursor="GO">
                  <span className="mono">{item.index}</span>
                  <T value={item.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="plate-col">
          <span className="plate-k mono">UPLINK</span>
          <ul>
            {contacts.map((item) => (
              <li key={item.id}>
                <a href={item.url} target="_blank" rel="noopener noreferrer" data-cursor="OPEN">
                  <span className="mono">{item.label}</span>
                  <span className="plate-handle">{item.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="plate-col plate-col--meta">
          <span className="plate-k mono">LOCAL</span>
          <p className="plate-meta">
            <span className="mono">{clock || '--:--'} EET</span>
            <span className="mono">
              <T value={ui.local} />
            </span>
            <span className="mono">
              <T value={ui.available} />
            </span>
          </p>
          <a
            className="plate-top mono"
            href="#top"
            data-cursor="TOP"
            onClick={(event) => {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <T value={contact.backTop} /> ↑
          </a>
        </div>
      </div>

      <div className="plate-foot mono">
        <span>
          © {new Date().getFullYear()} {brand.toUpperCase()}
        </span>
        <span>
          <T value={contact.rights} />
        </span>
        <span>
          <T value={contact.footer} />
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

export { Arrow, contacts };
