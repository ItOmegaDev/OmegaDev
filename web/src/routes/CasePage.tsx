import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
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

const ITEM_WIDTH = 320;
const ITEM_GAP = 16;

interface GalleryImage {
  src: string;
  alt: Localized;
}

function useCase(id: string | undefined, navigate: ReturnType<typeof useNavigate>) {
  const project = id ? projects.find((item) => item.id === id) : undefined;
  const study = id ? caseStudies[id] : undefined;

  useEffect(() => {
    if (id && (!project || !study)) {
      // Unknown case id: send the visitor back to the work section.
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
  const [index, setIndex] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, translate: 0 });
  const pressed = useRef(false);
  const suppressClick = useRef(false);

  const gallery: GalleryImage[] = study ? study.gallery.filter((item) => item.src) : [];
  const step = ITEM_WIDTH + ITEM_GAP;

  const clampIndex = useCallback(
    (next: number) => Math.max(0, Math.min(Math.max(0, gallery.length - 1), next)),
    [gallery.length],
  );

  const goTo = useCallback(
    (next: number) => {
      const clamped = clampIndex(next);
      setIndex(clamped);
      setTranslateX(-clamped * step);
    },
    [clampIndex, step],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || gallery.length < 2) return;
    // Do not capture the pointer here: capturing on pointerdown steals the
    // click from the image button. Capture only once a real drag starts.
    pressed.current = true;
    suppressClick.current = false;
    dragStart.current = { x: event.clientX, translate: translateX };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pressed.current) return;
    const delta = event.clientX - dragStart.current.x;
    if (!dragging) {
      if (Math.abs(delta) < 8) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
      suppressClick.current = true;
    }
    const min = -(gallery.length - 1) * step;
    setTranslateX(Math.max(min, Math.min(0, dragStart.current.translate + delta)));
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    pressed.current = false;
    if (!dragging) return;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const delta = event.clientX - dragStart.current.x;
    const threshold = ITEM_WIDTH * 0.22;
    if (delta < -threshold) goTo(index + 1);
    else if (delta > threshold) goTo(index - 1);
    else goTo(index);
    // The click that follows a drag must not open the lightbox.
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
  };

  const onGalleryKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(index + 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(index - 1);
    }
  };

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const openLightbox = (next: number) => {
    if (suppressClick.current) return;
    setLightboxIndex(next);
  };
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
      <CaseView
        project={project}
        study={study}
        gallery={gallery}
        lang={lang}
        reduced={reduced}
        index={index}
        translateX={translateX}
        dragging={dragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onGalleryKeyDown={onGalleryKeyDown}
        goTo={goTo}
        openLightbox={openLightbox}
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

interface CaseViewProps {
  project: Project;
  study: CaseStudy;
  gallery: GalleryImage[];
  lang: 'uk' | 'en';
  reduced: boolean;
  index: number;
  translateX: number;
  dragging: boolean;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onGalleryKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  goTo: (next: number) => void;
  openLightbox: (next: number) => void;
}

function CaseView({
  project,
  study,
  gallery,
  lang,
  reduced,
  index,
  translateX,
  dragging,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onGalleryKeyDown,
  goTo,
  openLightbox,
}: CaseViewProps) {
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const heroImage = project.images[0];

  return (
    <article className="case-page" data-case-id={project.id} lang={lang}>
      <header className="case-hero">
        <div className="case-hero-media">
          {heroImage ? (
            <img src={heroImage} alt={project.name} loading="eager" fetchPriority="high" />
          ) : null}
          <span className="case-hero-index mono" aria-hidden="true">
            {project.index}
          </span>
        </div>

        <div className="case-hero-meta">
          <div className="case-hero-top mono">
            <Link to="/#work" className="case-back">
              <Arrow />
              <T value={ui.work} />
            </Link>
            <span className="case-year">{project.year}</span>
          </div>

          <h1>{project.name}</h1>

          <div className="case-hero-meta-row">
            <span className="case-status">
              <span className="status-dot status-dot--small" aria-hidden="true" />
              <T value={project.status} />
            </span>
          </div>

          <div className="case-stack" aria-label="Stack">
            {project.stack.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </header>

      <main id="main" className="case-body">
        <div className="case-intro">
          <p className="case-summary">
            <T value={project.summary} />
          </p>
          {study.metrics.length > 0 ? (
            <dl className="case-metrics">
              {study.metrics.map((metric) => (
                <div key={metric.label.en} className="case-metric">
                  <dt>
                    <T value={metric.label} />
                  </dt>
                  <dd className="mono">{metric.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <section className="case-section" data-reveal>
          <span className="case-section-num mono">01</span>
          <div className="case-section-body">
            <h2>
              <T value={workCopy.problem} />
            </h2>
            <p>
              <T value={study.problem} />
            </p>
          </div>
        </section>

        <section className="case-section" data-reveal>
          <span className="case-section-num mono">02</span>
          <div className="case-section-body">
            <h2>
              <T value={{ uk: 'Підхід', en: 'Approach' }} />
            </h2>
            <p>
              <T value={study.approach} />
            </p>
          </div>
        </section>

        <section className="case-section" data-reveal>
          <span className="case-section-num mono">03</span>
          <div className="case-section-body">
            <h2>
              <T value={{ uk: 'Результат', en: 'Result' }} />
            </h2>
            <p>
              <T value={study.result} />
            </p>
          </div>
        </section>

        {gallery.length > 0 ? (
          <section className="case-section case-gallery-section" data-reveal>
            <span className="case-section-num mono">04</span>
            <div className="case-section-body">
              <h2>
                <T value={{ uk: 'Інтерфейс', en: 'Interface' }} />
              </h2>

              <div
                className="drag-gallery"
                role="region"
                aria-roledescription="carousel"
                aria-label={`${project.name} gallery`}
                tabIndex={0}
                onKeyDown={onGalleryKeyDown}
              >
                <div
                  className="drag-gallery-viewport"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  <div
                    className="drag-gallery-track"
                    style={{
                      transform: `translate3d(${translateX}px, 0, 0)`,
                      transition:
                        reduced || dragging
                          ? 'none'
                          : 'transform 0.5s cubic-bezier(0.22, 0.61, 0.36, 1)',
                    }}
                  >
                    {gallery.map((image, i) => (
                      <figure key={image.src} className="drag-gallery-item">
                        <button
                          type="button"
                          className="drag-gallery-open"
                          onClick={() => openLightbox(i)}
                          aria-label={`${lang === 'uk' ? 'Відкрити зображення' : 'Open image'} ${i + 1}`}
                        >
                          <img
                            src={image.src}
                            alt={image.alt[lang] || image.alt.uk}
                            loading={i === 0 ? 'eager' : 'lazy'}
                            draggable={false}
                          />
                        </button>
                      </figure>
                    ))}
                  </div>
                </div>

                {gallery.length > 1 ? (
                  <div className="drag-gallery-controls">
                    <div className="drag-gallery-dots">
                      {gallery.map((image, i) => (
                        <button
                          key={image.src}
                          type="button"
                          className={`drag-gallery-dot${i === index ? ' active' : ''}`}
                          onClick={() => goTo(i)}
                          aria-label={`${lang === 'uk' ? 'Зображення' : 'Image'} ${i + 1}`}
                          aria-current={i === index ? 'true' : undefined}
                        />
                      ))}
                    </div>
                    <div className="drag-gallery-arrows">
                      <button
                        type="button"
                        className="drag-gallery-arrow"
                        onClick={() => goTo(index - 1)}
                        disabled={index === 0}
                        aria-label={lang === 'uk' ? 'Попереднє' : 'Previous'}
                      >
                        <Arrow />
                      </button>
                      <button
                        type="button"
                        className="drag-gallery-arrow"
                        onClick={() => goTo(index + 1)}
                        disabled={index === gallery.length - 1}
                        aria-label={lang === 'uk' ? 'Наступне' : 'Next'}
                      >
                        <Arrow />
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="case-footer">
        <div className="case-footer-actions">
          {project.url ? (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="case-link primary">
              <T value={workCopy.open} />
              <Arrow />
            </a>
          ) : null}
          <Link to="/#work" className="case-link">
            <Arrow />
            <T value={{ uk: 'Усі роботи', en: 'All work' }} />
          </Link>
        </div>

        <Link to={`/work/${nextProject.id}`} className="case-next">
          <span className="mono case-next-label">
            {lang === 'uk' ? 'Наступний кейс' : 'Next case'}
          </span>
          <span className="case-next-name">{nextProject.name}</span>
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
