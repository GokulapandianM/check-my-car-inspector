import { useQuery } from "@tanstack/react-query";
import { inspectionsApi } from "@/lib/api/inspections.api";

// `start` is idempotent (returns the existing inspection if one already
// exists for this booking), so it doubles as "get or create" — no need for
// a separate getByBooking round trip before this.
export function useInspectionQuery(bookingId: string | undefined) {
  return useQuery({
    queryKey: ["inspections", "by-booking", bookingId],
    queryFn: () => inspectionsApi.start(bookingId!),
    enabled: !!bookingId,
    // Persisted to localStorage (see providers.tsx) so a reload while
    // offline still shows the last-known checklist state rather than a
    // blank/error screen. staleTime Infinity stops a window-refocus or
    // other passive trigger from refetching mid-edit (the checklist page's
    // own seeding effect is what decides whether to trust new data, not
    // this), but refetchOnMount forces a real attempt on every page load —
    // without it, a reload after edits had already synced would just
    // replay the stale pre-edit snapshot from the persisted cache and look
    // like the checklist reset, even though the server copy was fine.
    staleTime: Infinity,
    refetchOnMount: "always",
  });
}
