import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { uploadsApi } from "@/lib/api/uploads.api";

interface PhotoThumbnailProps {
  photoKey: string;
  onRemove: () => void;
}

export function PhotoThumbnail({ photoKey, onRemove }: PhotoThumbnailProps) {
  // Presigned URLs expire — fetched fresh on render rather than relying on
  // whatever URL was returned at upload time, which may be long gone by
  // the time this item is revisited.
  const { data } = useQuery({
    queryKey: ["upload-url", photoKey],
    queryFn: () => uploadsApi.getUrl(photoKey),
    staleTime: 30 * 60 * 1000,
  });

  return (
    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-input border border-gray-200 bg-gray-100">
      {data?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.url} alt="Inspection photo" className="h-full w-full object-cover" />
      )}
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"
        aria-label="Remove photo"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
