"use client";

import { useState } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { Toaster } from "react-hot-toast";
import { ServiceWorkerRegistration } from "@/components/layout/ServiceWorkerRegistration";

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            // A field inspector's connection drops constantly — don't let
            // a background refetch fail loudly and bounce them to an
            // error screen while they're mid-checklist.
            networkMode: "offlineFirst",
          },
          mutations: { networkMode: "offlineFirst" },
        },
      })
  );

  const [persister] = useState(() =>
    createSyncStoragePersister({
      storage: typeof window !== "undefined" ? window.localStorage : noopStorage,
      key: "inspector-query-cache",
    })
  );

  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
      <ServiceWorkerRegistration />
      {children}
      <Toaster position="top-center" />
    </PersistQueryClientProvider>
  );
}
