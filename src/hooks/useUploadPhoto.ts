import { useMutation } from "@tanstack/react-query";
import { uploadsApi } from "@/lib/api/uploads.api";

// Photo capture needs a live connection at upload time — unlike text/status
// fields, a photo's binary data isn't queued for offline retry in this
// version (that would need local blob storage, e.g. IndexedDB, which is a
// meaningfully bigger feature than queuing small JSON edits). Offline, the
// UI should disable the capture button rather than let this fail silently.
export function useUploadPhoto() {
  return useMutation({
    mutationFn: (file: File) => uploadsApi.uploadPhoto(file),
  });
}
