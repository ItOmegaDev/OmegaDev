import { createBrowserRouter } from 'react-router';
import RootLayout from './routes/RootLayout';
import Home from './routes/Home';
import CasePage from './routes/CasePage';
import NotFound from './routes/NotFound';

// Every route is prerendered at build time (scripts/prerender.mjs) from the
// same component tree, so the client hydrates instead of mounting from scratch.
export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: Home },
      { path: 'work/:id', Component: CasePage },
      { path: '*', Component: NotFound },
    ],
  },
]);
