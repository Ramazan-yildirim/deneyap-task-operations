"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { FeatureDto } from "@deneyap/shared-types";

interface SortableFeatureCardProps {
  feature: FeatureDto;
  onClick?: (feature: FeatureDto) => void;
}

export function SortableFeatureCard({ feature, onClick }: SortableFeatureCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: feature.id,
    data: {
      type: "Feature",
      feature,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-[72px] rounded-lg border-2 border-dashed border-primary/50 bg-primary/5 opacity-50"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group flex flex-col gap-2 rounded-lg border bg-background p-3 shadow-sm hover:border-primary/30 transition-colors"
      onClick={() => onClick?.(feature)}
    >
      <div className="flex items-start gap-2">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-0.5 -ml-1 mt-0.5 rounded text-muted-foreground/30 hover:text-foreground hover:bg-muted"
          onClick={(e) => {
            // Sürükleme ikonuna basıldığında tıklamayı panele iletmemek için
            e.stopPropagation();
          }}
        >
          <GripVertical className="h-4 w-4" />
        </div>
        
        <div className="flex-1 min-w-0 cursor-pointer">
          <p className="text-sm font-medium leading-tight">{feature.title}</p>
          {feature.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {feature.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
