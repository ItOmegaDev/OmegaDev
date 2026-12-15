import { projects, caseStudies, workCopy } from './content';
import { T } from './components/T';

interface CasePageShellProps {
  id: string;
}

/**
 * Minimal static shell for case study pages — SEO only, no interactivity.
 * No React hooks, no Router, no event listeners.
 * Used by generate-case-pages.mjs to produce static HTML for search engines.
 */
export function CasePageShell({ id }: { id: string }) {
  const project = projects.find((p) => p.id === id);
  const caseStudy = caseStudies[id];

  if (!project || !caseStudy) {
    return (
      <article className="case-page" data-case-id={id}>
        <header className="case-hero">
          <div className="case-hero-media">
            <img src={`/work/${id}/hero.webp`} alt={id} loading="eager" fetchPriority="high" />
          </div>
          <div className="case-hero-meta">
            <span className="case-index mono">--</span>
            <h1>Case study not found</h1>
          </div>
        </header>
      </article>
    );
  }

  const galleryImages = caseStudy.gallery.filter((g) => g.src);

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
            <h2><T value={workCopy.work} /></h2>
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
          <Arrow /> <T value={workCopy.work} />
        </a>
      </footer>
    </article>
  );
}

function Arrow() {
  return (
    <svg className="icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M4.5 13.5 13.5 4.5M5.5 4.5h8v8" />
    </svg>
  );
}