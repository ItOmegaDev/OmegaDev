import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { Writable } from 'stream';
import App from './App';
import NotFound from './routes/NotFound';

/**
 * Build-time render for static export using renderToPipeableStream.
 *
 * Home page (/) is fully prerendered with React.
 * Case study pages (/work/:id) get a static HTML shell — the interactive
 * CasePage is rendered client-side only (CSR) to avoid hydration mismatches
 * with React Router context.
 */
function CasePageShell({ id }: { id: string }) {
  // Minimal static shell for SEO — no React hooks, no interactivity
  return (
    <article className="case-page" data-case-id={id}>
      <header className="case-hero">
        <div className="case-hero-media">
          <img src={`/work/${id}/hero.webp`} alt={id} loading="eager" fetchPriority="high" />
        </div>
        <div className="case-hero-meta">
          <span className="case-index mono">--</span>
          <h1>Loading…</h1>
        </div>
      </header>
      <main className="case-body">
        <section className="case-section" data-reveal>
          <h2>Loading case study…</h2>
        </section>
      </main>
    </article>
  );
}

/**
 * Build-time render for static export using renderToPipeableStream.
 */
export function render(url = '/'): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    const writable = new Writable({
      write(chunk: Buffer | string, _encoding: BufferEncoding, callback: (error?: Error | null) => void) {
        chunks.push(chunk.toString());
        callback();
      },
    });

    let element: React.ReactElement;
    if (url === '/') {
      element = <App />;
    } else if (url.startsWith('/work/')) {
      const id = url.split('/work/')[1];
      element = <CasePageShell id={id} />;
    } else {
      element = <NotFound />;
    }

    const stream = renderToPipeableStream(
      <StrictMode>
        <MemoryRouter initialEntries={[url]}>
          {element}
        </MemoryRouter>
      </StrictMode>,
      {
        onShellReady() {
          writable.on('finish', () => {
            resolve(chunks.join(''));
          });
          stream.pipe(writable);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          console.error('SSR error:', error);
        },
      },
    );
  });
}