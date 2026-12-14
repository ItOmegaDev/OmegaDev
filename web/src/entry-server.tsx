import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { Writable } from 'stream';
import App from './App';
import CasePage from './routes/CasePage';
import NotFound from './routes/NotFound';

/**
 * Build-time render for static export using renderToPipeableStream.
 *
 * Uses MemoryRouter to provide router context for hooks like useNavigate.
 * Supports Suspense boundaries for lazy-loaded components.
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

    const stream = renderToPipeableStream(
      <StrictMode>
        <MemoryRouter initialEntries={[url]}>
          {url === '/' ? <App /> : url.startsWith('/work/') ? <CasePage initialParams={{ id: url.split('/work/')[1] }} /> : <NotFound />}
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