'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Keep showing the last data while refetching: never blank, never spin.
            placeholderData: (prev: unknown) => prev,
            refetchOnWindowFocus: true,
            refetchIntervalInBackground: false,
            retry: 2,
            staleTime: 3000,
          },
        },
      }),
  )
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
