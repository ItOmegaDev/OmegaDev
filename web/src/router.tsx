import { createBrowserRouter } from 'react-router';
import { lazy, Suspense } from 'react';

const App = lazy(() => import('./App'));
const CasePage = lazy(() => import('./routes/CasePage'));
const NotFound = lazy(() => import('./routes/NotFound'));

// Fallback shown while CasePage chunk loads (CSR)
function CasePageFallback() {
  return (
    <article className="case-page" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="case-hero">
        <div className="case-hero-media" style={{ aspectRatio: '16/9', background: 'var(--surface-2)' }} />
        <div className="case-hero-meta">
          <span className="case-index mono">--</span>
          <h1>Loading…</h1>
        </div>
      </article>
    );
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
  },
  {
    path: '/work/:id',
    Component: CasePage,
    // Fallback while lazy chunk loads — no Router hooks here
    lazy: async () => {
      const { default: CasePage } = await import('./routes/CasePage');
      return { Component: CasePage };
    },
    // Error boundary for this route
    errorElement: (
      <section className="not-found" data-reveal>
        <h1 className="not-found-code mono">404</h1>
        <p className="not-found-text">Case study not found</p>
        <a href="/" className="case-link">Back home</a>
      </section>
    ),
  },
  {
    path: '*',
    Component: NotFound,
  },
]);