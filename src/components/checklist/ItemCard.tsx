import { Camera } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { StatusPicker } from "./StatusPicker";
import { PhotoPicker } from "./PhotoPicker";
import type { InspectionItemResponse, TemplateItem } from "@/types/inspection.types";

const NOTABLE_STATUSES = new Set(["warning", "critical", "damaged"]);

interface ItemCardProps {
  item: TemplateItem;
  response: InspectionItemResponse | undefined;
  isComplete: boolean;
  onChange: (patch: Partial<InspectionItemResponse>) => void;
}

export function ItemCard({ item, response, isComplete, onChange }: ItemCardProps) {
  const flagged = !!response?.status && NOTABLE_STATUSES.has(response.status);

  return (
    <div
      className={cn(
        "rounded-card border bg-white p-4",
        flagged ? "border-warning/50" : "border-gray-200"
      )}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-charcoal">{item.label}</p>
          {item.guidance && <p className="mt-0.5 text-xs text-gray-500">{item.guidance}</p>}
        </div>
        <span
          className={cn(
            "mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full",
            isComplete ? "bg-success" : "bg-gray-300"
          )}
        />
      </div>

      {item.type === "status_select" && (
        <StatusPicker
          allowedStatuses={item.allowedStatuses}
          value={response?.status}
          onChange={(status) => onChange({ status })}
        />
      )}

      {item.type === "number_input" && (
        <input
          type="number"
          inputMode="decimal"
          value={response?.numberValue ?? ""}
          onChange={(e) =>
            onChange({ numberValue: e.target.value === "" ? undefined : Number(e.target.value) })
          }
          className="h-11 w-full rounded-input border border-gray-300 px-3 outline-none focus:border-primary"
          placeholder="Enter value"
        />
      )}

      {item.type === "text_area" && (
        <textarea
          value={response?.textValue ?? ""}
          onChange={(e) => onChange({ textValue: e.target.value })}
          className="w-full rounded-input border border-gray-300 p-3 outline-none focus:border-primary"
          rows={3}
          placeholder="Enter details"
        />
      )}

      {item.type === "composite" && (
        <div className="space-y-3">
          {item.subItems.map((sub) => {
            const current = response?.subItemValues?.[sub.id];
            const setSub = (value: string | number) =>
              onChange({ subItemValues: { ...response?.subItemValues, [sub.id]: value } });
            return (
              <div key={sub.id}>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  {sub.label}
                </label>
                {sub.type === "number_input" ? (
                  <input
                    type="number"
                    inputMode="decimal"
                    value={current ?? ""}
                    onChange={(e) => setSub(Number(e.target.value))}
                    className="h-10 w-full rounded-input border border-gray-300 px-3 outline-none focus:border-primary"
                  />
                ) : sub.options.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {sub.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSub(opt)}
                        className={cn(
                          "h-9 rounded-full border px-3 text-xs font-medium",
                          current === opt
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-gray-200 text-gray-600"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    value={current ?? ""}
                    onChange={(e) => setSub(e.target.value)}
                    className="h-10 w-full rounded-input border border-gray-300 px-3 outline-none focus:border-primary"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {item.photoRequired && (
        <div className="mt-3 flex items-center gap-1 text-xs font-medium text-gray-500">
          <Camera className="h-3.5 w-3.5" />
          Photo required
        </div>
      )}
      {item.photoRequired && (
        <div className="mt-2">
          <PhotoPicker
            photoKeys={response?.photoKeys ?? []}
            minRequired={item.photoCountMin}
            onChange={(photoKeys) => onChange({ photoKeys })}
          />
        </div>
      )}

      {flagged && (
        <textarea
          value={response?.note ?? ""}
          onChange={(e) => onChange({ note: e.target.value })}
          className="mt-3 w-full rounded-input border border-warning/40 bg-warning/5 p-3 text-sm outline-none focus:border-warning"
          rows={2}
          placeholder="Add a note about this finding…"
        />
      )}
    </div>
  );
}
