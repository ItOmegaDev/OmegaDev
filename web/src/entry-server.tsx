import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { Writable } from 'stream';
import App from './App';

/**
 * Build-time render for static export using renderToPipeableStream.
 *
 * ONLY the home page (/) is prerendered with React.
 * Case study pages (/work/:id) are served as static HTML by Express
 * and hydrated client-side via partial hydration (no SSR for CasePage).
 */
export function render(url = '/'): Promise<string> {
  if (url !== '/') {
    // Only prerender home page. Other routes served statically by Express.
    return Promise.resolve('');
  }

  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    const writable = new Writable({
      write(chunk: Buffer | string, _encoding: BufferEncoding, callback: (error?: Error | null) => void) {
        chunks.push(chunk.toString());
        callback();
      },
    });

    const stream = renderToPipeableStream(
      <StrictMode>
        <MemoryRouter initialEntries={[url]}>
          <App />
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