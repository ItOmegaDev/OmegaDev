import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { Writable } from 'node:stream';
import RootLayout from './routes/RootLayout';
import Home from './routes/Home';
import CasePage from './routes/CasePage';
import NotFound from './routes/NotFound';
import { projects } from './content';

export const caseRoutes = projects.map((project) => ({
  id: project.id,
  name: project.name,
  summary: project.summary.uk,
}));

/**
 * Build-time render. The component tree matches router.tsx exactly so the
 * prerendered HTML hydrates without mismatches on every route.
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
          <Routes>
            <Route element={<RootLayout />}>
              <Route index element={<Home />} />
              <Route path="work/:id" element={<CasePage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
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
