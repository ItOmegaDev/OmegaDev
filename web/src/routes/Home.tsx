import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { T } from '../components/T';
import CV from '../components/CV';
import Services from '../components/Services';
import { Arrow, useClock, useSite } from '../site';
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
  type Project,
} from '../content';

function CasePlot({ kind }: { kind: Project['visual'] }) {
  if (kind === 'monolith') {
    return (
      <svg className="plot" viewBox="0 0 480 320" role="img" aria-label="EdgeProxy: gateway, tunnel and services">
        <defs>
          <linearGradient id="mx" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path className="plot-grid" d="M80 260 240 180 400 260 240 340Z" />
        <path className="plot-grid" d="M80 200 240 120 400 200 240 280Z" />
        <path className="plot-ghost" d="M80 80 240 10 400 80 240 160Z" />
        <rect className="plot-solid" x="205" y="120" width="70" height="70" transform="skewY(-24)" />
        <path className="plot-accent" d="M240 10v130M80 80l160 80M400 80l-160 80M205 155l-35 45M275 155l35 45" />
        <circle className="plot-dot" cx="240" cy="200" r="4" />
        <circle className="plot-dot" cx="205" cy="200" r="2.5" />
        <circle className="plot-dot" cx="275" cy="200" r="2.5" />
        <text className="plot-label" x="120" y="288">TUNNEL</text>
        <text className="plot-label" x="300" y="288">TCP + AUTH</text>
        <text className="plot-label" x="120" y="52">EDGE</text>
      </svg>
    );
  }

  if (kind === 'protocol') {
    return (
      <svg className="plot" viewBox="0 0 480 320" role="img" aria-label="DiscordAuth: login sequence">
        <path className="plot-grid" d="M60 40v240M200 40v240M340 40v240M440 40v240" />
        <path className="plot-accent" d="M60 80h140M200 80h140M340 80h100" />
        <path className="plot-dash" d="M60 140h300M60 200h380M60 260h240" />
        <rect className="plot-solid" x="52" y="70" width="16" height="20" />
        <circle className="plot-dot" cx="200" cy="140" r="5" />
        <circle className="plot-dot" cx="340" cy="200" r="5" />
        <text className="plot-label" x="60" y="30">CLIENT</text>
        <text className="plot-label" x="200" y="30">PROXY</text>
        <text className="plot-label" x="340" y="30">AUTH</text>
        <text className="plot-label" x="60" y="304">BCRYPT · SESSION · ONE JAR</text>
      </svg>
    );
  }

  if (kind === 'ledger') {
    return (
      <svg className="plot" viewBox="0 0 480 320" role="img" aria-label="AdminMC: permission grid and audit trail">
        <path className="plot-grid" d="M40 60h400M40 110h400M40 160h400M40 210h400M40 260h400" />
        <path className="plot-grid" d="M40 60v200M140 60v200M240 60v200M340 60v200M440 60v200" />
        <rect className="plot-solid" x="140" y="110" width="100" height="50" />
        <rect className="plot-accent-fill" x="340" y="210" width="100" height="50" />
        <path className="plot-accent" d="M140 110v50h200v50h100" />
        <text className="plot-label" x="40" y="44">ROLE</text>
        <text className="plot-label" x="340" y="44">SCOPE</text>
        <text className="plot-label" x="40" y="292">COMMAND LOG · 10:42:07</text>
      </svg>
    );
  }

  return (
    <svg className="plot" viewBox="0 0 480 320" role="img" aria-label="OmegaMC: proxy and backend topology">
      <path className="plot-grid" d="M60 160h360" />
      <path className="plot-accent" d="M240 160V60M240 160v100M240 160H120M240 160h120" />
      <rect className="plot-solid" x="222" y="142" width="36" height="36" />
      <circle className="plot-dot" cx="120" cy="160" r="4" />
      <circle className="plot-dot" cx="360" cy="160" r="4" />
      <circle className="plot-dot" cx="240" cy="60" r="4" />
      <circle className="plot-dot" cx="240" cy="260" r="4" />
      <text className="plot-label" x="96" y="196">BACKEND</text>
      <text className="plot-label" x="330" y="196">BACKEND</text>
      <text className="plot-label" x="222" y="40">PROXY</text>
      <text className="plot-label" x="200" y="292">JAVA · BEDROCK</text>
      <text className="plot-label" x="208" y="126">EDGE</text>
    </svg>
  );
}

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
  // Percentage space, drawn in a non-uniform viewBox so the wires always end on
  // the node boxes, whatever aspect the board takes on small screens.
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

function SectionHead({
  index,
  title,
  note,
}: {
  index: string;
  title: { uk: string; en: string };
  note?: { uk: string; en: string };
}) {
  return (
    <div className="section-head" data-reveal>
      <span className="section-index">{index}</span>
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



export default function Home() {
  const { lang } = useSite();
  const [activeNode, setActiveNode] = useState('edge');
  const clock = useClock();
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

  const onNodeKey = (event: ReactKeyboardEvent<HTMLButtonElement>, id: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveNode(id);
    }
  };

  const node = infra.nodes.find((item) => item.id === activeNode) ?? infra.nodes[1];

  return (
    <main id="main">
    <section className="hero" id="top">
      <div className="hero-top mono">
        <span className="status-dot" aria-hidden="true" />
        <T value={ui.available} />
        <span className="hero-top-sep" aria-hidden="true" />
        <T value={ui.local} />
        <span className="hero-top-sep" aria-hidden="true" />
        <span>{clock || '--:--'} EET</span>
      </div>

      <h1 className="hero-title">
        <span className="hero-line hero-line--1">
          <T value={hero.titleLines[0]} />
        </span>
        <span className="hero-line hero-line--2">
          <T value={hero.titleLines[1]} />
        </span>
        <span className="hero-line hero-line--3">
          <T value={hero.titleLines[2]} />
        </span>
      </h1>

      <div className="hero-bottom">
        <p className="hero-lead">
          <T value={hero.lead} />
        </p>
        <div className="hero-actions">
          <a className="hero-link" href="#work">
            <T value={hero.primary} />
            <Arrow />
          </a>
          <a className="hero-link hero-link--quiet" href="#contact">
            <T value={hero.secondary} />
          </a>
        </div>
      </div>

      <div className="hero-rail mono" aria-hidden="true">
        <span>INDEPENDENT ENGINEER</span>
        <span className="hero-rail-line" />
        <span>{hero.index}</span>
      </div>

      <a className="scroll-cue" href="#manifesto" aria-label={ui.scroll.en}>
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
              <span className="manifesto-value">{fact.value}</span>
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

    <section className="chapter work" id="work">
      <SectionHead index="01" title={workCopy.title} note={workCopy.note} />

      <div className="cases">
        {projects.map((project) => (
          <article className={`case case--${project.visual}`} key={project.id} data-reveal>
            <div className="case-head">
              <span className="case-index">{project.index}</span>
              <h3 className="case-name">{project.name}</h3>
              <span className="case-status">
                <span className="status-dot status-dot--small" aria-hidden="true" />
                <T value={project.status} />
              </span>
              <span className="case-year mono">{project.year}</span>
            </div>

            <div className="case-grid">
              <div className="case-copy">
                <p className="case-summary">
                  <T value={project.summary} />
                </p>

                <dl className="case-meta">
                  <div>
                    <dt>
                      <T value={workCopy.role} />
                    </dt>
                    <dd>
                      <T value={project.role} />
                    </dd>
                  </div>
                  <div>
                    <dt>
                      <T value={workCopy.stack} />
                    </dt>
                    <dd className="case-stack">
                      {project.stack.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </dd>
                  </div>
                </dl>

                {project.url ? (
                  <a
                    className="case-link"
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <T value={workCopy.open} />
                    <Arrow />
                  </a>
                ) : null}
                <a
                  className="case-link case-link--case"
                  href={`/work/${project.id}`}
                >
                  <T value={workCopy.viewCase} />
                  <Arrow />
                </a>
              </div>

              <div className="case-plot">
                <CasePlot kind={project.visual} />
                <span className="plot-caption mono">
                  FIG. {project.index} / {project.name.toUpperCase()}
                </span>
                {project.images[0] && (
                  <div className="case-plot-photo">
                    <img
                      src={project.images[0]}
                      alt={project.name}
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>

    <section className="chapter system" id="system">
      <SectionHead index="02" title={infra.title} note={infra.note} />

      <div className="system-board" data-reveal>
        <InfraSvg active={node.id} onSelect={setActiveNode} nodes={infra.nodes} />

        <ul className="system-list">
          {infra.nodes.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                className="system-list-node"
                aria-pressed={item.id === node.id}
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
          {node.id === 'monitoring' ? (
            <Health health={health} compact />
          ) : null}
          {node.link ? (
            <a
              className="case-link"
              href={node.link.url}
              target="_blank"
              rel="noopener noreferrer"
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

    <section className="chapter engineering" id="engineering">
      <SectionHead index="03" title={engineering.title} note={engineering.note} />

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

    <section className="chapter services" id="services">
      <Services services={services} engagement={engagement} />
    </section>

    <section className="chapter about" id="about">
      <SectionHead index="05" title={about.title} />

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

    <section className="chapter cv" id="cv">
      <CV cv={cv} />
    </section>

    <section className="chapter contact" id="contact">
      <span className="contact-index mono">07 / CONTACT</span>
      <h2 className="contact-title" data-reveal>
        {contact.lines.map((line, index) => (
          <span key={line.en} className={index === 2 ? 'contact-line contact-line--accent' : 'contact-line'}>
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
            >
              <span className="contact-link-index mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="contact-link-label">{item.label}</span>
              <span className="contact-link-handle">{item.handle}</span>
              <Arrow />
            </a>
          ))}
        </div>
      </div>
    </section>
    </main>
  );
}
