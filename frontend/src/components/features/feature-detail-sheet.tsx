"use client";

import { FeatureDto } from "@deneyap/shared-types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTasks } from "@/hooks/use-tasks";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { TaskTable } from "@/components/tasks/task-table";
import { useSession } from "@/components/auth/session-provider";
import { Role } from "@deneyap/shared-types";

interface FeatureDetailSheetProps {
  feature: FeatureDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FeatureDetailSheet({ feature, open, onOpenChange }: FeatureDetailSheetProps) {
  const user = useSession();
  const { data: tasks, isLoading } = useTasks({
    featureId: feature?.id,
    pageSize: 100, // Varsayılan olarak sheet içinde hepsini (veya 100 tanesini) gösterelim
  });

  if (!feature) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md md:max-w-xl w-full border-l bg-background overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-xl font-bold">{feature.title}</SheetTitle>
          <SheetDescription>
            {feature.description || "Bu feature için bir açıklama girilmemiş."}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 pb-8">
          <div className="rounded-lg border bg-card shadow-sm overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b bg-muted/20">
              <h3 className="text-sm font-medium flex items-center gap-2">
                Görevler
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                  {tasks?.items?.length || 0}
                </span>
              </h3>
              {user.role === Role.MERKEZ_OPERASYON && (
                <TaskFormDialog 
                  defaultFeatureId={feature.id} 
                  trigger={
                    <button className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 font-medium transition-colors">
                      + Yeni Görev
                    </button>
                  }
                />
              )}
            </div>
            
            <div className="p-4 overflow-x-auto">
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
                </div>
              ) : (
                <div className="-mx-4 -my-4 sm:mx-0 sm:my-0">
                  <TaskTable 
                    tasks={tasks?.items || []} 
                    basePath="/gorevler" 
                    showAssignee={true}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border bg-muted/20 p-4">
            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">Detaylar</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Oluşturan:</span>
                <span className="font-medium">{feature.creator?.fullName || "Bilinmiyor"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tarih:</span>
                <span className="font-medium">{new Date(feature.createdAt).toLocaleDateString("tr-TR")}</span>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
