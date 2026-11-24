import { useQuery } from "@tanstack/react-query";
import { inspectionsApi } from "@/lib/api/inspections.api";

export function useQueueQuery() {
  return useQuery({
    queryKey: ["inspections", "queue"],
    queryFn: () => inspectionsApi.queue(),
    staleTime: 30_000,
  });
}
