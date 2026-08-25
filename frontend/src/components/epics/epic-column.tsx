"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { EpicDto, FeatureDto } from "@deneyap/shared-types";
import { featuresApi } from "@/lib/api/features.api";
import { Button } from "@/components/ui/button";
import { CreateFeatureDialog } from "@/components/features/create-feature-dialog";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { SortableFeatureCard } from "@/components/features/sortable-feature-card";
import { FeatureDetailSheet } from "@/components/features/feature-detail-sheet";
import { useSession } from "@/components/auth/session-provider";
import { Role } from "@deneyap/shared-types";

interface EpicColumnProps {
  epic: EpicDto;
}

export function EpicColumn({ epic }: EpicColumnProps) {
  const [selectedFeature, setSelectedFeature] = useState<FeatureDto | null>(null);
  const user = useSession();

  const { data: features, isLoading } = useQuery({
    queryKey: ["features", { epicId: epic.id }],
    queryFn: () => featuresApi.findAll(epic.id),
  });

  const { setNodeRef } = useDroppable({
    id: epic.id,
    data: {
      type: "Epic",
      epic,
    },
  });

  return (
    <div className="w-80 shrink-0 flex flex-col rounded-xl bg-card border text-card-foreground shadow-sm max-h-full">
      <div className="flex items-center justify-between border-b px-4 py-3 bg-muted/30 rounded-t-xl">
        <h3 className="font-semibold text-sm">{epic.title}</h3>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground">
          {features?.length || 0}
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3" ref={setNodeRef}>
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-primary/40" />
          </div>
        ) : features?.length === 0 ? (
          <div className="py-8 text-center border-2 border-dashed rounded-lg border-muted">
            <p className="text-xs text-muted-foreground">Henüz feature yok</p>
          </div>
        ) : (
          <SortableContext
            items={(features || []).map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            {features?.map((feature) => (
              <SortableFeatureCard
                key={feature.id}
                feature={feature}
                onClick={(f) => setSelectedFeature(f)}
              />
            ))}
          </SortableContext>
        )}
      </div>

      {user.role === Role.MERKEZ_OPERASYON && (
        <div className="p-3 border-t bg-muted/10 rounded-b-xl">
          <CreateFeatureDialog epicId={epic.id}>
            <Button 
              variant="outline" 
              className="w-full justify-start text-xs h-8 text-muted-foreground border-dashed bg-transparent hover:bg-muted/50"
            >
              <Plus className="mr-2 h-3 w-3" /> Feature Ekle
            </Button>
          </CreateFeatureDialog>
        </div>
      )}

      <FeatureDetailSheet
        feature={selectedFeature}
        open={!!selectedFeature}
        onOpenChange={(open) => {
          if (!open) setSelectedFeature(null);
        }}
      />
    </div>
  );
}
