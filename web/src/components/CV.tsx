import { useEffect, useRef, useState } from 'react';
import { T } from './T';
import { cv, type CVEntry } from '../content';

interface CVProps {
  cv: typeof cv;
}

export default function CV({ cv: cvData }: CVProps) {
  const [reduced, setReduced] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set());

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reduced || !timelineRef.current) return;
    const items = timelineRef.current.querySelectorAll<HTMLElement>('.cv-timeline-item');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            const index = Number(target.dataset.index);
            setVisibleItems((prev) => new Set([...prev, index]));
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -20% 0px', threshold: 0.1 },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <>
      <SectionHead index="06" title={cvData.title} note={cvData.note} />

      <div className="cv-content">
        <div className="cv-timeline" ref={timelineRef} data-reveal>
          {cvData.timeline.map((entry, index) => (
            <CVTimelineItem key={entry.year} entry={entry} index={index} visible={visibleItems.has(index) || reduced} />
          ))}
        </div>

        <aside className="cv-aside">
          <div className="cv-identity" data-reveal>
            <h3>{cvData.identity.name}</h3>
            <p className="cv-title">
              <T value={cvData.identity.title} />
            </p>
            <p className="cv-subtitle">
              <T value={cvData.identity.subtitle} />
            </p>
            <dl className="cv-meta">
              <div>
                <dt>
                  <T value={{ uk: 'Локація', en: 'Location' }} />
                </dt>
                <dd>
                  <T value={cvData.identity.location} />
                </dd>
              </div>
              <div>
                <dt>
                  <T value={{ uk: 'Вік', en: 'Age' }} />
                </dt>
                <dd>{cvData.identity.age}</dd>
              </div>
              <div>
                <dt>
                  <T value={{ uk: 'Статус', en: 'Status' }} />
                </dt>
                <dd>
                  <span className="status-dot status-dot--small" aria-hidden="true" />
                  <T value={cvData.identity.status} />
                </dd>
              </div>
            </dl>
          </div>

          <div className="cv-stack-section" data-reveal>
            <h4>
              <T value={{ uk: 'Стек', en: 'Stack' }} />
            </h4>
            <div className="cv-stack-cloud">
              {cvData.stack.map((item) => (
                <span key={item} className="cv-stack-chip">{item}</span>
              ))}
            </div>
          </div>

          <div className="cv-education" data-reveal>
            <h4>
              <T value={{ uk: 'Освіта', en: 'Education' }} />
            </h4>
            <p>
              <T value={cvData.education} />
            </p>
          </div>

          <div className="cv-facts" data-reveal>
            {cvData.facts.map((fact) => (
              <div key={fact.label.en} className="cv-fact">
                <dt>{fact.value}</dt>
                <dd>
                  <T value={fact.label} />
                </dd>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

function CVTimelineItem({ entry, index, visible }: { entry: CVEntry; index: number; visible: boolean }) {
  return (
    <article
      className={`cv-timeline-item ${visible ? 'is-visible' : ''}`}
      data-index={index}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      <div className="cv-timeline-marker" aria-hidden="true">
        <span className="cv-timeline-dot" />
        <span className="cv-timeline-line" />
      </div>
      <div className="cv-timeline-content">
        <header className="cv-timeline-header">
          <span className="cv-timeline-year mono">{entry.year}</span>
          <h4>
            <T value={entry.role} />
          </h4>
        </header>
        <p className="cv-timeline-org">
          <T value={entry.org} />
        </p>
        <p className="cv-timeline-description">
          <T value={entry.description} />
        </p>
        <div className="cv-timeline-stack">
          {entry.stack.map((item) => (
            <span key={item} className="cv-stack-chip">{item}</span>
          ))}
        </div>
      </div>
    </article>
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