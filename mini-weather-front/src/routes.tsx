import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { PageSkeleton } from '@/components/weather/Skeletons';

/** Chaque page est chargée à la demande (code splitting). */
const page = (loader: () => Promise<{ default: React.ComponentType }>) => ({
  lazy: async () => ({ Component: (await loader()).default }),
});

export const weatherRoute = createBrowserRouter([
  {
    element: <AppShell />,
    // Affiché pendant le chargement initial des pages à la demande.
    hydrateFallbackElement: <PageSkeleton label="…" />,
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
