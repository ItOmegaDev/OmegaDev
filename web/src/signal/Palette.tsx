import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { contacts, nav, projects, ui } from '../content';
import { useSite } from '../site';

export const PALETTE_EVENT = 'omega:palette';

export function openPalette() {
  window.dispatchEvent(new Event(PALETTE_EVENT));
}

interface Item {
  key: string;
  group: string;
  code: string;
  label: string;
  hint: string;
  run: () => void;
}

function fuzzy(haystack: string, needle: string): boolean {
  if (!needle) return true;
  const text = haystack.toLowerCase();
  let index = 0;
  for (const char of needle.toLowerCase()) {
    index = text.indexOf(char, index);
    if (index === -1) return false;
    index += 1;
  }
  return true;
}

/**
 * Command surface: every channel, case and contact in one field. This is the
 * keyboard entry point to the whole site, so it never depends on the mouse.
 */
export default function Palette() {
  const { lang } = useSite();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const restoreRef = useRef<Element | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setCursor(0);
  }, []);

  const goToSection = useCallback(
    (id: string) => {
      if (pathname === '/') {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        navigate(`/#${id}`);
      }
    },
    [navigate, pathname],
  );

  const items = useMemo<Item[]>(() => {
    const sectionItems = nav.map((item) => {
      const id = item.href.slice(1);
      return {
        key: `ch-${id}`,
        group: 'CHANNEL',
        code: item.index,
        label: item.label[lang],
        hint: `#${id}`,
        run: () => goToSection(id),
      };
    });

    const caseItems = projects.map((project) => ({
      key: `case-${project.id}`,
      group: 'RECORD',
      code: project.index,
      label: project.name,
      hint: project.year,
      run: () => navigate(`/work/${project.id}`),
    }));

    const contactItems = contacts.map((item) => ({
      key: `contact-${item.id}`,
      group: 'UPLINK',
      code: '>>',
      label: item.label,
      hint: item.handle,
      run: () => window.open(item.url, '_blank', 'noopener,noreferrer'),
    }));

    return [...sectionItems, ...caseItems, ...contactItems];
  }, [goToSection, lang, navigate]);

  const results = useMemo(
    () => items.filter((item) => fuzzy(`${item.label} ${item.group} ${item.hint}`, query)),
    [items, query],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => {
          if (!current) restoreRef.current = document.activeElement;
          return !current;
        });
        return;
      }
      if (event.key === 'Escape') close();
    };
    const onRequest = () => {
      restoreRef.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(PALETTE_EVENT, onRequest);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(PALETTE_EVENT, onRequest);
    };
  }, [close]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = previous;
      window.cancelAnimationFrame(id);
      const restore = restoreRef.current;
      if (restore instanceof HTMLElement) restore.focus();
    };
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  if (!open) return null;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor((current) => (results.length ? (current + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor((current) =>
        results.length ? (current - 1 + results.length) % results.length : 0,
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = results[cursor];
      if (item) {
        close();
        item.run();
      }
    } else if (event.key === 'Tab') {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'input, button:not([disabled])',
      );
      if (!focusable || focusable.length === 0) return;
      const list = Array.from(focusable);
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      className="palette"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="palette-box"
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'uk' ? 'Командний рядок' : 'Command palette'}
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <div className="palette-bar">
          <span className="palette-caret mono" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            className="palette-input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={lang === 'uk' ? 'канал, кейс, контакт...' : 'channel, case, contact...'}
            aria-label={lang === 'uk' ? 'Пошук' : 'Search'}
            aria-controls="palette-results"
            aria-activedescendant={results[cursor] ? `palette-${results[cursor].key}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="mono">ESC</kbd>
        </div>

        <ul className="palette-list" id="palette-results" role="listbox">
          {results.length === 0 ? (
            <li className="palette-empty mono">
              {lang === 'uk' ? 'немає збігів' : 'no matches'}
            </li>
          ) : (
            results.map((item, index) => (
              <li key={item.key} role="presentation">
                <button
                  type="button"
                  id={`palette-${item.key}`}
                  role="option"
                  aria-selected={index === cursor}
                  className={`palette-item${index === cursor ? ' is-active' : ''}`}
                  onMouseEnter={() => setCursor(index)}
                  onClick={() => {
                    close();
                    item.run();
                  }}
                >
                  <span className="palette-code mono">{item.code}</span>
                  <span className="palette-group mono">{item.group}</span>
                  <span className="palette-label">{item.label}</span>
                  <span className="palette-hint mono">{item.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="palette-foot mono">
          <span>↑↓ {lang === 'uk' ? 'вибір' : 'move'}</span>
          <span>↵ {lang === 'uk' ? 'перейти' : 'go'}</span>
          <span className="palette-foot-brand">
            {ui.available[lang]} · {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </div>
  );
}
