import { useMutation, useQueryClient } from "@tanstack/react-query";
import { inspectionsApi } from "@/lib/api/inspections.api";

export function useStartInspection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => inspectionsApi.start(bookingId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["inspections", "queue"] });
    },
  });
}
