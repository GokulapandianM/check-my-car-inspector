import { cn } from "@/lib/utils/cn";
import type { TemplateSection } from "@/types/inspection.types";

interface SectionTabsProps {
  sections: TemplateSection[];
  activeId: string;
  completedCounts: Record<string, number>;
  onSelect: (sectionId: string) => void;
}

export function SectionTabs({ sections, activeId, completedCounts, onSelect }: SectionTabsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-3">
      {sections.map((section) => {
        const done = completedCounts[section.id] ?? 0;
        const total = section.items.length;
        const complete = done === total;
        const active = section.id === activeId;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section.id)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap",
              active
                ? "border-primary bg-primary text-white"
                : complete
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-gray-200 bg-white text-gray-600"
            )}
          >
            {section.name}
            <span className={cn("ml-1.5 text-xs", active ? "text-white/80" : "text-gray-400")}>
              {done}/{total}
            </span>
          </button>
        );
      })}
    </div>
  );
}
