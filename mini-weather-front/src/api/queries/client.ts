import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 600 * 1000, // 1 minute - data is considered fresh
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
            retry: 1, 
            retryDelay: 1000, 
        },
        mutations: {
            retry: 1,
            retryDelay: 1000,
        }
    }
});