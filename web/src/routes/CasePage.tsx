import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { T } from '../components/T';
import { projects, caseStudies, workCopy, ui } from '../content';

interface CasePageProps {
  initialParams?: { id: string };
}

export default function CasePage({ initialParams }: CasePageProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [id, setId] = useState<string | undefined>(initialParams?.id);
  const [navigate, setNavigate] = useState<ReturnType<typeof useNavigate> | null>(null);

  const _reduced = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const currentLang = typeof document !== 'undefined' ? (document.documentElement.lang as 'uk' | 'en') : 'uk';

  // Client-only: init router hooks after hydration
  useEffect(() => {
    setIsClient(true);
    const nav = useNavigate();
    setNavigate(nav);
    const params = useParams<{ id: string }>();
    if (params.id) setId(params.id);
  }, []);

  // Find project and case study synchronously for SSR (uses initialParams.id)
  // On client, id will be updated by useParams in the effect above
  const foundProject = id ? projects.find((proj) => proj.id === id) : undefined;
  const foundCaseStudy = id ? caseStudies[id] : undefined;

  useEffect(() => {
    if (!isClient || !navigate) return;
    if (!id) return;
    if (!foundProject || !foundCaseStudy) {
      navigate('/');
      return;
    }
    if (typeof document !== 'undefined') {
      document.title = `${foundProject.name} — ${titleByLang[document.documentElement.lang as 'uk' | 'en']}`;
    }
  }, [id, navigate, foundProject, isClient]);

  if (!foundProject || !foundCaseStudy) {
    return <NotFoundContent />;
  }

  const project = foundProject;
  const caseStudy = foundCaseStudy;

  const galleryImages = caseStudy.gallery.filter((g) => g.src);

  // SSR-safe static render (no hooks, no event listeners)
  if (!isClient) {
    return (
      <article className="case-page" data-case-id={project.id}>
        <header className="case-hero">
          <div className="case-hero-media">
            <img
              src={project.images[0]}
              alt={project.name}
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <div className="case-hero-meta">
            <span className="case-index mono">{project.index}</span>
            <h1>{project.name}</h1>
            <div className="case-hero-meta-row">
              <span className="case-status">
                <span className="status-dot status-dot--small" aria-hidden="true" />
                <T value={project.status} />
              </span>
              <span className="case-year mono">{project.year}</span>
            </div>
            <div className="case-stack" aria-label="Stack">
              {project.stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </header>

        <main className="case-body">
          <section className="case-section" data-reveal>
            <h2><T value={caseStudy.problem} /></h2>
          </section>

          <section className="case-section" data-reveal>
            <h2><T value={caseStudy.approach} /></h2>
          </section>

          <section className="case-section" data-reveal>
            <h2><T value={caseStudy.result} /></h2>
            {caseStudy.metrics.length > 0 && (
              <div className="case-metrics">
                {caseStudy.metrics.map((m, i) => (
                  <div key={i} className="case-metric">
                    <dt><T value={m.label} /></dt>
                    <dd className="mono">{m.value}</dd>
                  </div>
                ))}
              </div>
            )}
          </section>

          {galleryImages.length > 0 && (
            <section className="case-section case-gallery-section" data-reveal>
              <h2><T value={ui.work} /></h2>
              <div className="drag-gallery" role="region" aria-label="Project gallery">
                <div className="drag-gallery-track" style={{ transform: 'translateX(0px)' }}>
                  {galleryImages.map((img, i) => (
                    <figure key={img.src} className="drag-gallery-item">
                      <img
                        src={img.src}
                        alt={img.alt.uk}
                        loading={i === 0 ? 'eager' : 'lazy'}
                      />
                    </figure>
                  ))}
                </div>
                {galleryImages.length > 1 && (
                  <div className="drag-gallery-dots" aria-hidden="true">
                    {galleryImages.map((_, i) => (
                      <button
                        key={i}
                        className={`drag-gallery-dot ${i === 0 ? 'active' : ''}`}
                        aria-label={`Go to image ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>

        <footer className="case-footer">
          {project.url && (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="case-link">
              <T value={workCopy.open} />
              <Arrow />
            </a>
          )}
          <a href="/" className="case-link case-link--back">
            <Arrow /> <T value={ui.work} />
          </a>
        </footer>
      </article>
    );
  }

  // ===== CLIENT-SIDE INTERACTIVE RENDER =====
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startTranslate, setStartTranslate] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemWidth = 320;

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(galleryImages.length - 1, index));
    setCurrentIndex(clamped);
    if (!_reduced) {
      setTranslateX(-clamped * itemWidth);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (_reduced) return;
    setIsDragging(true);
    setStartX(e.clientX);
    setStartTranslate(translateX);
    trackRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging || _reduced) return;
    const delta = e.clientX - startX;
    const maxTranslate = -(galleryImages.length - 1) * itemWidth;
    const nextTranslate = Math.max(maxTranslate, Math.min(0, startTranslate + delta));
    setTranslateX(nextTranslate);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    trackRef.current?.releasePointerCapture(e.pointerId);
    const delta = e.clientX - startX;
    const threshold = itemWidth * 0.25;
    if (delta < -threshold) goTo(currentIndex + 1);
    else if (delta > threshold) goTo(currentIndex - 1);
    else goTo(currentIndex);
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener('pointermove', onPointerMove as any);
    track.addEventListener('pointerup', onPointerUp as any);
    track.addEventListener('pointercancel', onPointerUp as any);
    track.addEventListener('pointerleave', onPointerUp as any);
    return () => {
      track.removeEventListener('pointermove', onPointerMove as any);
      track.removeEventListener('pointerup', onPointerUp as any);
      track.removeEventListener('pointercancel', onPointerUp as any);
      track.removeEventListener('pointerleave', onPointerUp as any);
    };
  }, [isDragging]);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = '';
  };

  const nextImage = () => {
    setLightboxIndex((i) => (i + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setLightboxIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const currentImage = galleryImages[lightboxIndex];

  return (
    <>
      <article className="case-page" data-case-id={project.id}>
        <header className="case-hero">
          <div className="case-hero-media">
            <img
              src={project.images[0]}
              alt={project.name}
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <div className="case-hero-meta">
            <span className="case-index mono">{project.index}</span>
            <h1>{project.name}</h1>
            <div className="case-hero-meta-row">
              <span className="case-status">
                <span className="status-dot status-dot--small" aria-hidden="true" />
                <T value={project.status} />
              </span>
              <span className="case-year mono">{project.year}</span>
            </div>
            <div className="case-stack" aria-label="Stack">
              {project.stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </header>

        <main className="case-body">
          <section className="case-section" data-reveal>
            <h2><T value={caseStudy.problem} /></h2>
          </section>

          <section className="case-section" data-reveal>
            <h2><T value={caseStudy.approach} /></h2>
          </section>

          <section className="case-section" data-reveal>
            <h2><T value={caseStudy.result} /></h2>
            {caseStudy.metrics.length > 0 && (
              <div className="case-metrics">
                {caseStudy.metrics.map((m, i) => (
                  <div key={i} className="case-metric">
                    <dt><T value={m.label} /></dt>
                    <dd className="mono">{m.value}</dd>
                  </div>
                ))}
              </div>
            )}
          </section>

          {galleryImages.length > 0 && (
            <section className="case-section case-gallery-section" data-reveal>
              <h2><T value={ui.work} /></h2>
              <div className="drag-gallery" role="region" aria-label="Project gallery">
                <div
                  ref={trackRef}
                  className="drag-gallery-track"
                  style={{
                    transform: `translateX(${translateX}px)`,
                    transition: _reduced || isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.22, 0.61, 0.36, 1)',
                  }}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onPointerLeave={onPointerUp}
                >
                  {galleryImages.map((img, i) => (
                    <figure key={img.src} className="drag-gallery-item">
                      <img
                        src={img.src}
                        alt={img.alt[currentLang] || img.alt.uk}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        onClick={() => openLightbox(i)}
                      />
                    </figure>
                  ))}
                </div>
                {galleryImages.length > 1 && (
                  <div className="drag-gallery-dots" aria-hidden="true">
                    {galleryImages.map((_, i) => (
                      <button
                        key={i}
                        className={`drag-gallery-dot ${i === currentIndex ? 'active' : ''}`}
                        onClick={() => goTo(i)}
                        aria-label={`Go to image ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>

        <footer className="case-footer">
          {project.url && (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="case-link">
              <T value={workCopy.open} />
              <Arrow />
            </a>
          )}
          <Link to="/" className="case-link case-link--back">
            <Arrow /> <T value={ui.work} />
          </Link>
        </footer>
      </article>

      {lightboxOpen && currentImage && (
        <Lightbox
          image={currentImage}
          onClose={closeLightbox}
          onNext={nextImage}
          onPrev={prevImage}
          index={lightboxIndex}
          total={galleryImages.length}
          lang={currentLang}
        />
      )}
    </>
  );
}

function Arrow() {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M4.5 13.5 13.5 4.5M5.5 4.5h8v8" />
    </svg>
  );
}

function NotFoundContent() {
  return (
    <section className="not-found" data-reveal>
      <h1 className="not-found-code mono">404</h1>
      <p className="not-found-text">
        <T value={{ uk: 'Сторінку не знайдено', en: 'Page not found' }} />
      </p>
      <a href="/" className="case-link">
        <T value={{ uk: 'На головну', en: 'Back home' }} />
        <Arrow />
      </a>
    </section>
  );
}

function Lightbox({
  image,
  onClose,
  onNext,
  onPrev,
  index,
  total,
  lang,
}: {
  image: { src: string; alt: Localized };
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  index: number;
  total: number;
  lang: 'uk' | 'en';
}) {
  const handleKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowRight') onNext();
    if (e.key === 'ArrowLeft') onPrev();
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer">
      <button className="lightbox-close" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
      {total > 1 && (
        <>
          <button className="lightbox-nav lightbox-nav--prev" onClick={onPrev} aria-label="Previous">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button className="lightbox-nav lightbox-nav--next" onClick={onNext} aria-label="Next">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </>
      )}
      <figure className="lightbox-figure">
        <img
          src={image.src}
          alt={image.alt[lang] || image.alt.uk}
        />
        <figcaption className="lightbox-caption mono">
          {index + 1} / {total}
        </figcaption>
      </figure>
    </div>
  );
}

import type { Localized } from '../content';
const titleByLang = {
  uk: 'OMEGA - Software, and everything under it',
  en: 'OMEGA - Software, and everything under it',
};