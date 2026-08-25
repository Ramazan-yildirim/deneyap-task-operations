"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { demandsApi } from "@/lib/api/demands.api";
import { epicsApi } from "@/lib/api/epics.api";
import { featuresApi } from "@/lib/api/features.api";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CreateEpicDialog } from "@/components/epics/create-epic-dialog";
import { EpicColumn } from "@/components/epics/epic-column";
import { useSession } from "@/components/auth/session-provider";
import { Role } from "@deneyap/shared-types";
import {
  DndContext,
  DragEndEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";

export default function DemandBoardPage() {
  const params = useParams();
  const demandId = params.id as string;
  const user = useSession();

  const { data: demand, isLoading: isDemandLoading } = useQuery({
    queryKey: ["demands", demandId],
    queryFn: () => demandsApi.findOne(demandId),
  });

  const { data: epics, isLoading: isEpicsLoading } = useQuery({
    queryKey: ["epics", { demandId }],
    queryFn: () => epicsApi.findAll(demandId),
  });

  const queryClient = useQueryClient();

  const updateFeatureMutation = useMutation({
    mutationFn: ({ id, epicId }: { id: string; epicId: string }) =>
      featuresApi.update(id, { epicId }),
    onSuccess: (_, variables) => {
      // Her iki epic'in (eski ve yeni) feature'larını yeniden çekmek en kolayıdır:
      // Şimdilik genel features cache'ini invalidate edelim:
      queryClient.invalidateQueries({ queryKey: ["features"] });
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Tıklamalarla sürüklemeyi karıştırmamak için 5px hareket bekler
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeFeatureId = active.id as string;
    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === "Feature") {
      // Bir Epic (Sütun) üzerine bırakıldıysa
      if (overData?.type === "Epic") {
        const targetEpicId = over.id as string;
        // Eğer zaten kendi içinde bulunduğu sütuna bırakılmadıysa güncelleyelim
        if (activeData.feature.epicId !== targetEpicId) {
          updateFeatureMutation.mutate({ id: activeFeatureId, epicId: targetEpicId });
        }
      } 
      // Bir Feature'ın üzerine bırakıldıysa (Sıralama vb.)
      else if (overData?.type === "Feature") {
        const targetEpicId = overData.feature.epicId;
        if (activeData.feature.epicId !== targetEpicId) {
          updateFeatureMutation.mutate({ id: activeFeatureId, epicId: targetEpicId });
        }
      }
    }
  };

  if (isDemandLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
      </div>
    );
  }

  if (!demand) {
    return (
      <div className="flex h-full items-center justify-center flex-col gap-4">
        <h2 className="text-xl font-bold">Proje bulunamadı</h2>
        <Link href="/talepler">
          <Button variant="outline">Geri Dön</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-8 py-6">
        <div className="mb-4">
          <Link
            href="/talepler"
            className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="mr-1 h-3 w-3" />
            Tüm Projeler
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{demand.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{demand.description}</p>
          </div>
          {user.role === Role.MERKEZ_OPERASYON && (
            <CreateEpicDialog demandId={demand.id}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Yeni Epic Ekle
              </Button>
            </CreateEpicDialog>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-8">
        <div className="flex gap-6 h-full items-start">
          {/* Sütunlar (Epic'ler veya Durumlar) buraya gelecek */}
          {isEpicsLoading ? (
             <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
          ) : epics?.length === 0 ? (
            <div className="flex h-64 w-full flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30">
              <p className="text-sm text-muted-foreground">Bu projede henüz bir Epic yok.</p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragEnd={handleDragEnd}
            >
              {epics?.map((epic) => (
                <EpicColumn key={epic.id} epic={epic} />
              ))}
            </DndContext>
          )}
        </div>
      </div>
    </div>
  );
}
