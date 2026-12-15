import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

/** On ne réessaie pas sur une erreur définitive ou un quota (429) : cela l'aggraverait. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false;
  if (error instanceof ApiError) {
    if (error.code === 'config' || error.code === 'bad_request' || error.code === 'not_found') return false;
    if (error.status === 429 || error.code === 'rate_limited' || error.code === 'upstream_rate_limited') return false;
  }
  return true;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: shouldRetry,
    },
  },
});
