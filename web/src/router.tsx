import { createBrowserRouter } from 'react-router';
import { lazy } from 'react';
import CasePage from './routes/CasePage';

const App = lazy(() => import('./App'));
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