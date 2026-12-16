import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link } from 'react-router';
import { T } from '../components/T';
import CV from '../components/CV';
import Services from '../components/Services';
import { Arrow, useClock, useSite } from '../site';
import { MODES, signal, wave } from '../signal/engine';
import {
  about,
  contact,
  contacts,
  cv,
  engineering,
  hero,
  infra,
  manifesto,
  projects,
  services,
  titleByLang,
  engagement,
  ui,
  workCopy,
  type InfraNode,
  type Localized,
} from '../content';

/* Headline typography ------------------------------------------------------ */

/**
 * Splits the headline into letters and displaces each one with the same wave()
 * that draws the background signal. The waveform is the layout, not a loop of
 * decorative CSS.
 */
function WaveText({ value }: { value: Localized }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!root || still || signal.reduced) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>('[data-letter]'));
    if (!letters.length) return;

    // Letters travel less on narrow screens, otherwise the lines collide.
    let scale = window.innerWidth < 760 ? 0.5 : 1;
    const onResize = () => {
      scale = window.innerWidth < 760 ? 0.5 : 1;
    };

    let frame = 0;
    const tick = (time: number) => {
      const t = time / 1000;
      const shape = MODES[signal.channel];
      letters.forEach((letter, index) => {
        const x = index * 44;
        const y = (wave(x, t, shape, 0.6) * 13 + wave(x, t * 0.5, shape, 2.1) * 4) * scale;
        letter.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      });
      frame = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', onResize, { passive: true });
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const line = (text: string) => (
    <span className="wave-line" aria-hidden="true">
      {Array.from(text).map((char, index) =>
        char === ' ' ? (
          <span key={`space-${index}`} className="wave-space" />
        ) : (
          <span key={`${char}-${index}`} className="wave-letter" data-letter>
            {char}
          </span>
        ),
      )}
    </span>
  );

  return (
    <span className="wave" ref={ref}>
      <span className="t-uk">{line(value.uk)}</span>
      <span className="t-en">{line(value.en)}</span>
      <span className="sr-only">
        <T value={value} />
      </span>
    </span>
  );
}

/* Chapter header ----------------------------------------------------------- */

function ChapterHead({
  code,
  title,
  note,
}: {
  code: string;
  title: Localized;
  note?: Localized;
}) {
  return (
    <header className="ch-head" data-reveal>
      <div className="ch-code mono">
        <span className="ch-bullet" aria-hidden="true" />
        CH.{code}
      </div>
      <h2 className="ch-title">
        <T value={title} />
      </h2>
      {note ? (
        <p className="ch-note">
          <T value={note} />
        </p>
      ) : null}
      <div className="ch-ruler" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
    </header>
  );
}

/* Infrastructure board ----------------------------------------------------- */

function InfraSvg({
  active,
  onSelect,
  nodes,
}: {
  active: string;
  onSelect: (id: string) => void;
  nodes: InfraNode[];
}) {
  const position: Record<string, { x: number; y: number }> = {
    internet: { x: 50, y: 14 },
    edge: { x: 50, y: 34 },
    services: { x: 50, y: 56 },
    data: { x: 24, y: 82 },
    monitoring: { x: 76, y: 82 },
  };
  const links: Array<[string, string, string]> = [
    ['internet', 'edge', 'M50 18 L50 30'],
    ['edge', 'services', 'M50 38 L50 52'],
    ['services', 'data', 'M46 60 L27 78'],
    ['services', 'monitoring', 'M54 60 L73 78'],
    ['edge', 'monitoring', 'M52 38 C62 48 70 64 74 78'],
  ];
  const isHot = (from: string, to: string) => active === from || active === to;

  return (
    <div className="system-canvas">
      <svg className="system-wires" viewBox="0 0 900 620" aria-hidden="true">
        <defs>
          <pattern id="iso-grid" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <path className="wire-faint" d="M46 0H0V46" />
          </pattern>
        </defs>
        <rect className="system-ground" width="900" height="620" fill="url(#iso-grid)" />
      </svg>

      <svg
        className="system-wires system-wires--links"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {links.map(([from, to, d]) => (
          <path
            key={d}
            className={`wire${isHot(from, to) ? ' is-hot' : ''}`}
            d={d}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {links.map(([from, to, d], index) => (
          <path
            key={`pulse-${d}`}
            className={`wire-pulse${isHot(from, to) ? ' is-hot' : ''}`}
            d={d}
            vectorEffect="non-scaling-stroke"
            style={{ animationDelay: `${index * 0.9}s` }}
          />
        ))}
      </svg>

      {nodes.map((node) => {
        const point = position[node.id];
        return (
          <button
            key={node.id}
            type="button"
            className={`system-node system-node--${node.id}`}
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
            aria-pressed={node.id === active}
            data-cursor="NODE"
            onClick={() => onSelect(node.id)}
          >
            <span className="system-node-title">{node.title}</span>
            <span className="system-node-role">
              <T value={node.role} />
            </span>
            <span className="system-node-pin" aria-hidden="true" />
          </button>
        );
      })}

      <span className="system-axis system-axis--x">EDGE MESH / LOGICAL</span>
      <span className="system-axis system-axis--y">LAYER 00 - 04</span>
    </div>
  );
}

function Health({
  health,
  compact = false,
}: {
  health: { status: 'checking' | 'ok' | 'down'; db: 'up' | 'down' | 'unknown' };
  compact?: boolean;
}) {
  const api =
    health.status === 'ok'
      ? infra.status.ok
      : health.status === 'down'
        ? infra.status.down
        : infra.status.checking;
  const db =
    health.db === 'up'
      ? infra.status.ok
      : health.db === 'down'
        ? infra.status.down
        : infra.status.checking;

  return (
    <div className={`readout${compact ? ' readout--compact' : ''}`}>
      <span className="readout-label">GET /API/HEALTH</span>
      <span className={`readout-value readout-value--${health.status}`}>
        <span className="readout-dot" aria-hidden="true" />
        <T value={api} />
      </span>
      <span className="readout-label">
        <T value={infra.dbLabel} />
      </span>
      <span className={`readout-value readout-value--${health.db}`}>
        <span className="readout-dot" aria-hidden="true" />
        <T value={db} />
      </span>
    </div>
  );
}

/* Page --------------------------------------------------------------------- */

/** Hover preview: a real capture when one exists, the data path otherwise. */
type Peek =
  | { kind: 'shot'; src: string }
  | { kind: 'path'; steps: string[] };

function peekFor(project: (typeof projects)[number]): Peek | null {
  const shot = project.images[0];
  if (shot) return { kind: 'shot', src: shot };
  if (project.chain && project.chain.length > 0) return { kind: 'path', steps: project.chain };
  return null;
}

export default function Home() {
  const { lang } = useSite();
  const [activeNode, setActiveNode] = useState('edge');
  const clock = useClock();
  const [peek, setPeek] = useState<Peek | null>(null);
  const peekRef = useRef<HTMLDivElement | null>(null);
  const [health, setHealth] = useState<{
    status: 'checking' | 'ok' | 'down';
    db: 'up' | 'down' | 'unknown';
  }>({ status: 'checking', db: 'unknown' });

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
    document.title = titleByLang[lang];
  }, [lang]);

  // The case preview is glued to the pointer, painted outside React state.
  useEffect(() => {
    if (!peek) return;
    const node = peekRef.current;
    if (!node) return;
    let frame = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        node.style.transform = `translate3d(${x + 26}px, ${y - 90}px, 0)`;
      });
    };
    node.style.transform = `translate3d(${x + 26}px, ${y - 90}px, 0)`;
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [peek]);

  const onNodeKey = (event: ReactKeyboardEvent<HTMLButtonElement>, id: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveNode(id);
    }
  };

  const node = infra.nodes.find((item) => item.id === activeNode) ?? infra.nodes[1];

  return (
    <main id="main">
      <section className="hero" id="top" data-channel="hero">
        <div className="hero-readout mono">
          <span className="hero-live">
            <span className="status-dot" aria-hidden="true" />
            <T value={ui.available} />
          </span>
          <span className="hero-readout-sep" aria-hidden="true">
            /
          </span>
          <T value={ui.local} />
          <span className="hero-readout-sep" aria-hidden="true">
            /
          </span>
          <span>{clock || '--:--'} EET</span>
          <span className="hero-readout-sep" aria-hidden="true">
            /
          </span>
          <span className="hero-readout-dim">SIG.00</span>
        </div>

        <h1 className="hero-title">
          {hero.titleLines.map((line, index) => (
            <span className={`hero-line hero-line--${index + 1}`} key={line.en}>
              <WaveText value={line} />
            </span>
          ))}
        </h1>

        <div className="hero-base">
          <p className="hero-lead">
            <T value={hero.lead} />
          </p>
          <div className="hero-actions">
            <a className="hero-link" href="#work" data-cursor="CH.01">
              <T value={hero.primary} />
              <Arrow />
            </a>
            <a className="hero-link hero-link--quiet" href="#contact" data-cursor="CH.07">
              <T value={hero.secondary} />
            </a>
          </div>
        </div>

        <div className="hero-trace mono" aria-hidden="true">
          <span>FWD</span>
          <span className="hero-trace-line">
            <span className="hero-trace-fill" />
          </span>
          <span>{hero.index} / SIGNAL</span>
        </div>

        <a className="scroll-cue mono" href="#manifesto" data-cursor="SCROLL">
          <span className="scroll-cue-line" aria-hidden="true" />
          <T value={ui.scroll} />
        </a>
      </section>

      <section className="manifesto" id="manifesto">
        <div className="manifesto-inner" data-reveal>
          <p className="manifesto-line">
            <T value={manifesto.line} />
          </p>
          <div className="manifesto-facts">
            {manifesto.facts.map((fact) => (
              <div key={fact.value} className="manifesto-fact">
                <span className="manifesto-value mono">{fact.value}</span>
                <span className="manifesto-label">
                  <T value={fact.label} />
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((copy) => (
              <div className="ticker-row" key={copy}>
                {manifesto.ticker.map((word) => (
                  <span key={`${copy}-${word}`} className="ticker-word">
                    {word}
                    <span className="ticker-sep">/</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="chapter work" id="work" data-channel="work">
        <ChapterHead code="01" title={workCopy.title} note={workCopy.note} />

        <div className="records">
          {projects.map((project) => (
            <a
              key={project.id}
              className="record"
              href={`/work/${project.id}`}
              data-reveal
              data-cursor="INSPECT"
              onPointerEnter={() => setPeek(peekFor(project))}
              onPointerLeave={() => setPeek(null)}
              onFocus={() => setPeek(peekFor(project))}
              onBlur={() => setPeek(null)}
            >
              <span className="record-idx mono">{project.index}</span>
              <span className="record-main">
                <span className="record-name">{project.name}</span>
                <span className="record-summary">
                  <T value={project.summary} />
                </span>
              </span>
              <span className="record-meta">
                <span className="record-stack mono">{project.stack.join(' · ')}</span>
                <span className="record-status mono">
                  <span className="status-dot status-dot--small" aria-hidden="true" />
                  <T value={project.status} />
                </span>
              </span>
              <span className="record-year mono">{project.year}</span>
              <span className="record-go" aria-hidden="true">
                <Arrow />
              </span>
            </a>
          ))}
        </div>

        <div className="records-foot mono">
          <span>04 / RECORDS</span>
          <span>HOVER TO PREVIEW · CLICK TO INSPECT</span>
        </div>

        <div
          className={`record-peek${peek ? ' is-live' : ''}${peek?.kind === 'path' ? ' record-peek--path' : ''}`}
          ref={peekRef}
          aria-hidden="true"
        >
          {peek?.kind === 'shot' ? <img src={peek.src} alt="" loading="lazy" /> : null}
          {peek?.kind === 'path' ? (
            <div className="peek-path">
              <span className="mono peek-cap">DATA PATH</span>
              <ol className="peek-steps">
                {peek.steps.map((step, index) => (
                  <li key={step}>
                    <span className="mono peek-idx">{String(index + 1).padStart(2, '0')}</span>
                    <span className="mono peek-step">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
      </section>

      <section className="chapter system" id="system" data-channel="system">
        <ChapterHead code="02" title={infra.title} note={infra.note} />

        <div className="system-board" data-reveal>
          <InfraSvg active={node.id} onSelect={setActiveNode} nodes={infra.nodes} />

          <ul className="system-list">
            {infra.nodes.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="system-list-node"
                  aria-pressed={item.id === node.id}
                  data-cursor="NODE"
                  onClick={() => setActiveNode(item.id)}
                  onKeyDown={(event) => onNodeKey(event, item.id)}
                >
                  <span className="mono">{String(index + 1).padStart(2, '0')}</span>
                  <strong>{item.title}</strong>
                  <span>
                    <T value={item.role} />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <aside className="system-detail" aria-live="polite">
            <span className="system-detail-kicker mono">
              <T value={infra.roleLabel} /> / {node.id.toUpperCase()}
            </span>
            <h3>{node.title}</h3>
            <p>
              <T value={node.body} />
            </p>
            <div className="system-detail-tech">
              <span className="mono">
                <T value={infra.techLabel} />
              </span>
              <ul>
                {node.tech.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            {node.id === 'monitoring' ? <Health health={health} compact /> : null}
            {node.link ? (
              <a
                className="case-link"
                href={node.link.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
              >
                <T value={infra.open} /> / {node.link.label}
                <Arrow />
              </a>
            ) : null}
          </aside>
        </div>

        <div className="system-live">
          <span className="mono">
            <T value={infra.live} />
          </span>
          <Health health={health} compact />
        </div>
      </section>

      <section className="chapter engineering" id="engineering" data-channel="engineering">
        <ChapterHead code="03" title={engineering.title} note={engineering.note} />

        <div className="eng-ticker" aria-hidden="true">
          <div className="eng-ticker-track">
            {[0, 1].map((copy) => (
              <div className="eng-ticker-row" key={copy}>
                {engineering.ticker.map((word) => (
                  <span key={`${copy}-${word}`}>
                    {word}
                    <span className="ticker-sep">+</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="ledger" data-reveal>
          {engineering.groups.map((group) => (
            <div className="ledger-row" key={group.name.en}>
              <span className="ledger-index mono">{group.index}</span>
              <h3 className="ledger-name">
                <T value={group.name} />
              </h3>
              <ul className="ledger-items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <span className="ledger-note">
                <T value={group.note} />
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="chapter services" id="services" data-channel="services">
        <Services services={services} engagement={engagement} />
      </section>

      <section className="chapter about" id="about" data-channel="about">
        <ChapterHead code="05" title={about.title} />

        <div className="about-statement" data-reveal>
          <p>
            <T value={about.statement} />
          </p>
        </div>

        <div className="about-grid">
          <div className="about-copy" data-reveal>
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph.en}>
                <T value={paragraph} />
              </p>
            ))}
            <dl className="about-facts">
              {about.facts.map((fact) => (
                <div key={fact.label.en}>
                  <dt>{fact.value}</dt>
                  <dd>
                    <T value={fact.label} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="about-principles">
            {about.principles.map((principle) => (
              <div className="principle" key={principle.title.en} data-reveal>
                <span className="principle-index mono">{principle.index}</span>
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

        <div className="track-record" data-reveal>
          <span className="track-record-label mono">TRACK RECORD</span>
          <ul>
            {about.experience.map((item) => (
              <li key={item.title.en}>
                <h4>
                  <T value={item.title} />
                </h4>
                <p>
                  <T value={item.text} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="chapter cv" id="cv" data-channel="cv">
        <CV cv={cv} />
      </section>

      <section className="chapter contact" id="contact" data-channel="contact">
        <div className="contact-head mono">
          <span>CH.07 / UPLINK</span>
          <span className="contact-live">
            <span className="status-dot status-dot--small" aria-hidden="true" />
            <T value={ui.available} />
          </span>
        </div>

        <h2 className="contact-title" data-reveal>
          {contact.lines.map((line, index) => (
            <span
              key={line.en}
              className={index === 2 ? 'contact-line contact-line--accent' : 'contact-line'}
            >
              <T value={line} />
            </span>
          ))}
        </h2>

        <div className="contact-lower">
          <p className="contact-lead">
            <T value={contact.lead} />
          </p>
          <div className="contact-links">
            {contacts.map((item, index) => (
              <a
                className="contact-link"
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
              >
                <span className="contact-link-index mono">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="contact-link-label">{item.label}</span>
                <span className="contact-link-handle mono">{item.handle}</span>
                <Arrow />
              </a>
            ))}
          </div>
        </div>

        <Link className="contact-cta" to="/#work" data-cursor="CH.01">
          <span className="mono">BACK TO CH.01</span>
          <span className="contact-cta-text">
            <T value={workCopy.title} />
          </span>
          <Arrow />
        </Link>
      </section>
    </main>
  );
}
