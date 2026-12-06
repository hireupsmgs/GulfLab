import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { createQueryClient } from '@/app/queryClient';

interface AppProvidersProps {
  children: ReactNode;
  /** Shared with the router so route loaders can prefetch into the same cache. */
  client?: QueryClient;
}

/** App-wide context providers. Locale and router providers join here in later steps. */
export function AppProviders({ children, client }: AppProvidersProps) {
  // Without a client prop, one is created per mount, so tests never share a cache.
  const [queryClient] = useState(() => client ?? createQueryClient());
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
