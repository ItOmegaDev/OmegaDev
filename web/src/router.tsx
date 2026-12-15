import { createBrowserRouter } from 'react-router';
import { lazy } from 'react';

const App = lazy(() => import('./App'));
const CasePage = lazy(() => import('./routes/CasePage'));
const NotFound = lazy(() => import('./routes/NotFound'));

// CasePage is CSR-only. The static HTML is served by Express (work/:id.html)
// and React mounts into it via partial hydration (no SSR for this route).
export const router = createBrowserRouter([
  {
    path: '/',
    Component: App,
  },
  {
    path: '/work/:id',
    Component: CasePage,
  },
  {
    path: '*',
    Component: NotFound,
  },
]);