import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-sans/700.css';
import '@fontsource/geist-mono/400.css';
import '@fontsource/geist-mono/500.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './router';
import './styles.css';
import './styles-v3.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element not found');
}

const tree = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

// Production HTML is prerendered, so it hydrates. The dev server has an empty
// root, so it mounts from scratch and React picks the right path per build.
if (container.childElementCount > 0) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}