import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';

/** Chaque page est chargée à la demande (code splitting). */
const page = (loader: () => Promise<{ default: React.ComponentType }>) => ({
  lazy: async () => ({ Component: (await loader()).default }),
});

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, ...page(() => import('@/pages/Home')) },
      { path: 'weather/today', ...page(() => import('@/pages/Today')) },
      { path: 'weather/hourly', ...page(() => import('@/pages/Hourly')) },
      { path: 'weather/daily', ...page(() => import('@/pages/Daily')) },
      { path: 'home', element: <Navigate to="/" replace /> },
      { path: '*', ...page(() => import('@/pages/NotFound')) },
    ],
  },
]);
