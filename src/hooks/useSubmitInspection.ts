import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inspectionsApi } from "@/lib/api/inspections.api";
import { useOfflineQueueStore } from "@/lib/store/offlineQueueStore";

export function useSubmitInspection(inspectionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      // Force a final flush first — submitting against a stale server-side
      // copy would run the completeness check against data that doesn't
      // include whatever's still sitting in the local queue.
      await useOfflineQueueStore.getState().flush(inspectionId);
      if (useOfflineQueueStore.getState().getPendingCount(inspectionId) > 0) {
        throw new Error(
          "Some changes haven't synced yet. Check your connection and try again."
        );
      }
      return inspectionsApi.submit(inspectionId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["inspections", inspectionId] });
      void queryClient.invalidateQueries({ queryKey: ["inspections", "queue"] });
    },
  });
}
