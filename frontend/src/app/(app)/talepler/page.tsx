"use client";

import { useQuery } from "@tanstack/react-query";
import { demandsApi } from "@/lib/api/demands.api";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import Link from "next/link";
import { CreateDemandDialog } from "@/components/demands/create-demand-dialog";
import { useSession } from "@/components/auth/session-provider";
import { Role } from "@deneyap/shared-types";

export default function DemandsPage() {
  const user = useSession();
  const { data: demands, isLoading } = useQuery({
    queryKey: ["demands"],
    queryFn: demandsApi.findAll,
  });

  return (
    <div className="flex h-full flex-col p-8">
      <PageHeader
        title="Projeler (Talepler)"
        description="Kanban ve hiyerarşik yapı ile yönetilen projeleriniz ve talepleriniz."
        action={
          user.role === Role.MERKEZ_OPERASYON ? (
            <CreateDemandDialog>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Yeni Proje Ekle
              </Button>
            </CreateDemandDialog>
          ) : null
        }
      />

      <div className="mt-8 flex-1">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
          </div>
        ) : demands?.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30">
            <p className="text-sm text-muted-foreground">Henüz bir proje veya talep eklenmemiş.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {demands?.map((demand) => (
              <div
                key={demand.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card text-card-foreground p-5 shadow-sm transition-all hover:shadow-md"
              >
                <div>
                  <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                    {demand.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {demand.description || "Açıklama girilmemiş."}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t pt-4">
                  <div className="text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(demand.createdAt))}
                  </div>
                  <Link href={`/talepler/${demand.id}`}>
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      Panoya Git
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
