import { cn } from "@/lib/utils/cn";
import type { InspectionItemStatus } from "@/types/inspection.types";

const STATUS_LABEL: Record<InspectionItemStatus, string> = {
  normal: "Normal",
  warning: "Warning",
  critical: "Critical",
  repainted: "Repainted",
  replaced: "Replaced",
  damaged: "Damaged",
  not_checked: "Not checked",
};

const STATUS_CLASSES: Record<InspectionItemStatus, string> = {
  normal: "border-success text-success bg-success/10",
  warning: "border-warning text-warning bg-warning/10",
  critical: "border-danger text-danger bg-danger/10",
  damaged: "border-danger text-danger bg-danger/10",
  repainted: "border-primary text-primary bg-primary/10",
  replaced: "border-primary text-primary bg-primary/10",
  not_checked: "border-gray-300 text-gray-500 bg-gray-50",
};

interface StatusPickerProps {
  allowedStatuses: InspectionItemStatus[];
  value?: InspectionItemStatus;
  onChange: (status: InspectionItemStatus) => void;
}

export function StatusPicker({ allowedStatuses, value, onChange }: StatusPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {allowedStatuses.map((status) => {
        const selected = value === status;
        return (
          <button
            key={status}
            type="button"
            onClick={() => onChange(status)}
            className={cn(
              "h-10 rounded-full border-2 px-4 text-sm font-medium transition-colors",
              selected ? STATUS_CLASSES[status] : "border-gray-200 bg-white text-gray-600"
            )}
          >
            {STATUS_LABEL[status]}
          </button>
        );
      })}
    </div>
  );
}
