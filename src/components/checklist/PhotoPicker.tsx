import { useRef } from "react";
import { Camera } from "lucide-react";
import toast from "react-hot-toast";
import { useUploadPhoto } from "@/hooks/useUploadPhoto";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { PhotoThumbnail } from "./PhotoThumbnail";
import { Spinner } from "@/components/ui/Spinner";

interface PhotoPickerProps {
  photoKeys: string[];
  minRequired: number;
  onChange: (keys: string[]) => void;
}

export function PhotoPicker({ photoKeys, minRequired, onChange }: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isOnline = useOnlineStatus();
  const uploadPhoto = useUploadPhoto();

  const handleFile = async (file: File) => {
    try {
      const result = await uploadPhoto.mutateAsync(file);
      onChange([...photoKeys, result.key]);
    } catch (err) {
      toast.error((err as { message?: string })?.message ?? "Photo upload failed");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {photoKeys.map((key) => (
          <PhotoThumbnail
            key={key}
            photoKey={key}
            onRemove={() => onChange(photoKeys.filter((k) => k !== key))}
          />
        ))}

        <button
          type="button"
          disabled={!isOnline || uploadPhoto.isPending}
          onClick={() => inputRef.current?.click()}
          className="flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-input border-2 border-dashed border-gray-300 text-gray-500 disabled:opacity-50"
        >
          {uploadPhoto.isPending ? (
            <Spinner className="h-5 w-5" />
          ) : (
            <>
              <Camera className="h-5 w-5" />
              <span className="text-[10px]">Add</span>
            </>
          )}
        </button>
      </div>

      {!isOnline && (
        <p className="mt-1 text-xs text-warning">Connect to the internet to add photos.</p>
      )}
      {photoKeys.length < minRequired && (
        <p className="mt-1 text-xs text-gray-500">
          {minRequired - photoKeys.length} more photo(s) needed.
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
    </div>
  );
}
