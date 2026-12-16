import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { T } from '../components/T';
import { Arrow, useSite } from '../site';
import {
  caseStudies,
  projects,
  ui,
  workCopy,
  type CaseStudy,
  type Localized,
  type Project,
} from '../content';

interface GalleryImage {
  src: string;
  alt: Localized;
}

function useCase(id: string | undefined, navigate: ReturnType<typeof useNavigate>) {
  const project = id ? projects.find((item) => item.id === id) : undefined;
  const study = id ? caseStudies[id] : undefined;

  useEffect(() => {
    if (id && (!project || !study)) {
      navigate('/', { replace: true });
    }
  }, [id, project, study, navigate]);

  useEffect(() => {
    if (project) {
      document.title = `${project.name} - Omega`;
    }
  }, [project]);

  return { project, study };
}

export default function CasePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang, reduced } = useSite();
  const { project, study } = useCase(id, navigate);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [frame, setFrame] = useState(0);

  const gallery: GalleryImage[] = study ? study.gallery.filter((item) => item.src) : [];

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const nextImage = useCallback(() => {
    setLightboxIndex((current) =>
      current === null || gallery.length === 0 ? current : (current + 1) % gallery.length,
    );
  }, [gallery.length]);
  const prevImage = useCallback(() => {
    setLightboxIndex((current) =>
      current === null || gallery.length === 0
        ? current
        : (current - 1 + gallery.length) % gallery.length,
    );
  }, [gallery.length]);

  if (!project || !study) {
    return (
      <main id="main" className="case-missing">
        <section className="not-found">
          <h1 className="not-found-code mono">404</h1>
          <p className="not-found-text">
            <T value={{ uk: 'Кейс не знайдено', en: 'Case study not found' }} />
          </p>
          <Link to="/" className="case-link">
            <T value={{ uk: 'На головну', en: 'Back home' }} />
            <Arrow />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <>
      <Film
        project={project}
        study={study}
        gallery={gallery}
        lang={lang}
        reduced={reduced}
        frame={frame}
        onFrame={setFrame}
        onOpen={setLightboxIndex}
      />

      {lightboxIndex !== null && gallery[lightboxIndex] ? (
        <Lightbox
          image={gallery[lightboxIndex]}
          lang={lang}
          index={lightboxIndex}
          total={gallery.length}
          onClose={closeLightbox}
          onNext={nextImage}
          onPrev={prevImage}
        />
      ) : null}
    </>
  );
}

interface FilmProps {
  project: Project;
  study: CaseStudy;
  gallery: GalleryImage[];
  lang: 'uk' | 'en';
  reduced: boolean;
  frame: number;
  onFrame: (index: number) => void;
  onOpen: (index: number) => void;
}

/**
 * The case is a film strip, not an article. Vertical scroll drives the strip
 * sideways; the HUD under it is a real scrubber with frame numbers.
 */
function Film({ project, study, gallery, lang, reduced, frame, onFrame, onOpen }: FilmProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrubRef = useRef<HTMLSpanElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const flat = useRef(false);

  const details = study.details;
  const frames = 4 + details.length + gallery.length + 1;
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const heroImage = project.images[0];

  const measure = useCallback(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!section || !track || !sticky) return null;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = section.offsetHeight - window.innerHeight;
    const shift = Math.max(0, track.scrollWidth - sticky.clientWidth);
    return { top, span, shift };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const scrub = scrubRef.current;
    const counter = counterRef.current;
    if (!section || !track || !scrub || !counter) return;

    const query = window.matchMedia('(max-width: 860px)');
    let frameId = 0;

    const apply = () => {
      frameId = 0;
      const isFlat = reduced || query.matches;
      if (isFlat !== flat.current) {
        flat.current = isFlat;
        track.style.transform = '';
        if (isFlat) {
          section.style.removeProperty('height');
          scrub.style.transform = 'scaleX(0)';
          counter.textContent = String(frames).padStart(2, '0');
          return;
        }
        section.style.height = `${frames * 82}svh`;
      }
      if (isFlat) return;

      const metrics = measure();
      if (!metrics) return;
      const { top, span, shift } = metrics;
      if (span <= 0) return;
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / span));
      track.style.transform = `translate3d(${(-p * shift).toFixed(2)}px, 0, 0)`;
      scrub.style.transform = `scaleX(${p.toFixed(4)})`;
      const index = Math.min(frames - 1, Math.round(p * (frames - 1)));
      counter.textContent = String(index + 1).padStart(2, '0');
      onFrame(index);
    };

    const schedule = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(apply);
    };

    if (!reduced && !query.matches) {
      section.style.height = `${frames * 82}svh`;
      flat.current = false;
    }

    apply();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    query.addEventListener('change', schedule);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      query.removeEventListener('change', schedule);
    };
  }, [frames, measure, reduced, onFrame]);

  const jumpTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = section.offsetHeight - window.innerHeight;
    if (span <= 0) {
      document.getElementById(`frame-${index}`)?.scrollIntoView({ block: 'start' });
      return;
    }
    const ratio = frames <= 1 ? 0 : index / (frames - 1);
    window.scrollTo({ top: top + span * ratio, behavior: reduced ? 'auto' : 'smooth' });
  };

  // Tabbing into an off-screen frame must bring the strip to it.
  const onFocusCapture = (event: ReactFocusEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const target = event.target as HTMLElement;
    if (!track || flat.current) return;
    const panel = target.closest<HTMLElement>('[data-frame]');
    if (!panel) return;
    const index = Number(panel.dataset.frame);
    if (Number.isFinite(index)) jumpTo(index);
  };

  const panels: Array<{ key: string; code: string; label: Localized; body: Localized | string; metrics?: boolean }> = [
    { key: 'brief', code: '01', label: { uk: 'Коротко', en: 'Brief' }, body: project.summary, metrics: true },
    { key: 'problem', code: '02', label: workCopy.problem, body: study.problem },
    { key: 'approach', code: '03', label: { uk: 'Підхід', en: 'Approach' }, body: study.approach },
    { key: 'result', code: '04', label: { uk: 'Результат', en: 'Result' }, body: study.result },
  ];

  return (
    <article className={`film${reduced ? ' film--flat' : ''}`} data-case-id={project.id} data-channel="case">
      <header className="film-head">
        <div className="film-head-top mono">
          <Link to="/#work" className="film-back" data-cursor="BACK">
            <Arrow />
            <T value={{ uk: 'Усі системи', en: 'All systems' }} />
          </Link>
          <span className="film-head-code">
            REC / {project.index} · {project.year}
          </span>
        </div>

        <div className="film-head-body">
          <div className="film-head-copy">
            <h1 className="film-title">{project.name}</h1>
            <p className="film-sub">
              <T value={project.role} />
            </p>
            <div className="film-tags">
              <span className="film-tag mono">
                <span className="status-dot status-dot--small" aria-hidden="true" />
                <T value={project.status} />
              </span>
              {project.stack.map((item) => (
                <span key={item} className="film-tag mono">
                  {item}
                </span>
              ))}
            </div>
            {project.url ? (
              <a
                className="film-link mono"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
              >
                <T value={workCopy.open} />
                <Arrow />
              </a>
            ) : null}
          </div>

          <figure className={`film-head-media${heroImage ? '' : ' film-head-media--plate'}`}>
            {heroImage ? (
              <img src={heroImage} alt={project.name} loading="eager" fetchPriority="high" />
            ) : (
              <div className="plate-chain">
                <div className="plate-head">
                  <span className="plate-fig mono">FIG. {project.index}</span>
                  <span className="plate-cap mono">DATA PATH</span>
                </div>
                <ol className="plate-chain-list">
                  {(project.chain ?? []).map((step, index) => (
                    <li key={step} className="plate-chain-row">
                      <span className="mono plate-chain-idx">{String(index + 1).padStart(2, '0')}</span>
                      <span className="plate-chain-step mono">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <figcaption className="mono">
              FIG. {project.index} / {project.name.toUpperCase()}
            </figcaption>
          </figure>
        </div>

        <div className="film-scroll-hint mono" aria-hidden="true">
          <span>SCROLL</span>
          <span className="film-scroll-line" />
          <span>STRIP</span>
        </div>
      </header>

      <section className="film-section" ref={sectionRef} aria-label={project.name}>
        <div className="film-sticky" ref={stickyRef}>
          <div
            className="film-track"
            ref={trackRef}
            onFocusCapture={onFocusCapture}
            onKeyDown={(event: ReactKeyboardEvent<HTMLDivElement>) => {
              if (event.key === 'ArrowRight') jumpTo(Math.min(frames - 1, frame + 1));
              if (event.key === 'ArrowLeft') jumpTo(Math.max(0, frame - 1));
            }}
          >
            {panels.map((panel, index) => (
              <article
                className="film-frame"
                key={panel.key}
                id={`frame-${index}`}
                data-frame={index}
              >
                <div className="frame-head mono">
                  <span>{panel.code}</span>
                  <span>{panel.label[lang]}</span>
                </div>
                <h2 className="frame-title">
                  <T value={panel.label} />
                </h2>
                <p className="frame-body">
                  <T value={panel.body as Localized} />
                </p>
                <span className="frame-num mono" aria-hidden="true">
                  {panel.code}
                </span>
                {panel.metrics && study.metrics.length > 0 ? (
                  <dl className="frame-metrics">
                    {study.metrics.map((metric) => (
                      <div key={metric.label.en}>
                        <dt>
                          <T value={metric.label} />
                        </dt>
                        <dd className="mono">{metric.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </article>
            ))}

            {details.map((detail, index) => {
              const code = String(panels.length + index + 1).padStart(2, '0');
              const frameIndex = panels.length + index;
              return (
                <article
                  className="film-frame film-frame--detail"
                  key={detail.title.en}
                  id={`frame-${frameIndex}`}
                  data-frame={frameIndex}
                >
                  <div className="frame-head mono">
                    <span>{code}</span>
                    <span>{detail.title[lang]}</span>
                  </div>
                  <h2 className="frame-title">
                    <T value={detail.title} />
                  </h2>
                  <p className="frame-body">
                    <T value={detail.body} />
                  </p>
                  <dl className="frame-rows">
                    {detail.rows.map((row) => (
                      <div key={row.key} className="frame-row">
                        <dt className="mono">{row.key}</dt>
                        <dd>
                          <T value={row.value} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <span className="frame-num mono" aria-hidden="true">
                    {code}
                  </span>
                </article>
              );
            })}

            {gallery.map((image, index) => (
              <figure
                className="film-frame film-frame--image"
                key={image.src}
                id={`frame-${panels.length + details.length + index}`}
                data-frame={panels.length + details.length + index}
              >
                <button
                  type="button"
                  className="frame-shot"
                  onClick={() => onOpen(index)}
                  aria-label={`${lang === 'uk' ? 'Відкрити зображення' : 'Open image'} ${index + 1}`}
                  data-cursor="ZOOM"
                >
                  <img src={image.src} alt={image.alt[lang] || image.alt.uk} loading="lazy" draggable={false} />
                </button>
                <figcaption className="mono frame-caption">
                  {String(panels.length + details.length + index + 1).padStart(2, '0')} /{' '}
                  {image.alt[lang] || image.alt.uk}
                </figcaption>
              </figure>
            ))}

            <article className="film-frame film-frame--next" data-frame={frames - 1} id={`frame-${frames - 1}`}>
              <div className="frame-head mono">
                <span>{String(frames).padStart(2, '0')}</span>
                <span>{lang === 'uk' ? 'Далі' : 'Next'}</span>
              </div>
              <Link to={`/work/${nextProject.id}`} className="frame-next" data-cursor="NEXT">
                <span className="frame-next-k mono">
                  {lang === 'uk' ? 'Наступний кейс' : 'Next case'}
                </span>
                <span className="frame-next-name">{nextProject.name}</span>
                <Arrow />
              </Link>
              <Link to="/#work" className="frame-back mono" data-cursor="BACK">
                <T value={{ uk: 'Повернутись до систем', en: 'Back to systems' }} />
              </Link>
            </article>
          </div>

          <div className="film-hud">
            <span className="film-hud-counter mono">
              <span ref={counterRef}>01</span> / {String(frames).padStart(2, '0')}
            </span>
            <div className="film-scrub" aria-hidden="true">
              <span className="film-scrub-fill" ref={scrubRef} />
              {Array.from({ length: frames }).map((_, index) => (
                <span
                  key={index}
                  className="film-scrub-tick"
                  style={{ left: `${frames <= 1 ? 0 : (index / (frames - 1)) * 100}%` }}
                />
              ))}
            </div>
            <div className="film-hud-nav">
              <button
                type="button"
                className="film-hud-btn"
                onClick={() => jumpTo(Math.max(0, frame - 1))}
                aria-label={lang === 'uk' ? 'Попередній кадр' : 'Previous frame'}
              >
                <Arrow />
              </button>
              <button
                type="button"
                className="film-hud-btn film-hud-btn--next"
                onClick={() => jumpTo(Math.min(frames - 1, frame + 1))}
                aria-label={lang === 'uk' ? 'Наступний кадр' : 'Next frame'}
              >
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="film-foot">
        <Link to="/#work" className="film-foot-link mono" data-cursor="BACK">
          <Arrow />
          <T value={ui.work} />
        </Link>
        <Link to={`/work/${nextProject.id}`} className="film-foot-next" data-cursor="NEXT">
          <span className="mono">
            {lang === 'uk' ? 'Наступний кейс' : 'Next case'}
          </span>
          <span>{nextProject.name}</span>
          <Arrow />
        </Link>
      </footer>
    </article>
  );
}

interface LightboxProps {
  image: GalleryImage;
  lang: 'uk' | 'en';
  index: number;
  total: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

function Lightbox({ image, lang, index, total, onClose, onNext, onPrev }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNext();
      if (event.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, onNext, onPrev]);

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'uk' ? 'Перегляд зображення' : 'Image viewer'}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox-close"
        onClick={onClose}
        aria-label={lang === 'uk' ? 'Закрити' : 'Close'}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      {total > 1 ? (
        <>
          <button
            type="button"
            className="lightbox-nav lightbox-nav--prev"
            onClick={onPrev}
            aria-label={lang === 'uk' ? 'Попереднє' : 'Previous'}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-nav--next"
            onClick={onNext}
            aria-label={lang === 'uk' ? 'Наступне' : 'Next'}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </>
      ) : null}

      <figure className="lightbox-figure">
        <img key={image.src} src={image.src} alt={image.alt[lang] || image.alt.uk} />
        <figcaption className="lightbox-caption mono">
          {index + 1} / {total}
        </figcaption>
      </figure>
    </div>
  );
}
