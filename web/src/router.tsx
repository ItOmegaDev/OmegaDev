import { createBrowserRouter } from 'react-router';
import { lazy } from 'react';

const App = lazy(() => import('./App'));
const CasePage = lazy(() => import('./routes/CasePage'));
const NotFound = lazy(() => import('./routes/NotFound'));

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