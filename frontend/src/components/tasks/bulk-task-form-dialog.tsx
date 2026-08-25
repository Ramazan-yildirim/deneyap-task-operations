"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layers, X } from "lucide-react";
import { Priority, PRIORITY_LABELS } from "@deneyap/shared-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProvinceMultiSelect } from "./province-multi-select";
import { useTerms } from "@/hooks/use-terms";
import { useBulkCreateTask } from "@/hooks/use-tasks";

const bulkTaskSchema = z.object({
  provinceIds: z.array(z.string()).min(1, "En az bir il seçilmelidir."),
  title: z.string().min(3, "Başlık en az 3 karakter olmalı."),
  description: z.string().optional(),
  termId: z.string().min(1, "Dönem seçilmelidir."),
  priority: z.enum(Priority),
  dueDate: z.string().min(1, "Termin tarihi seçilmelidir."),
});

type BulkTaskFormValues = z.infer<typeof bulkTaskSchema>;

export interface BulkTaskFormDialogProps {
  trigger?: React.ReactNode;
}

export function BulkTaskFormDialog({ trigger }: BulkTaskFormDialogProps = {}) {
  const [open, setOpen] = useState(false);
  const { data: terms } = useTerms();
  const bulkCreate = useBulkCreateTask();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<BulkTaskFormValues>({
    resolver: zodResolver(bulkTaskSchema),
    defaultValues: { priority: Priority.NORMAL, provinceIds: [] },
  });

  async function onSubmit(values: BulkTaskFormValues) {
    await bulkCreate.mutateAsync({
      provinceIds: values.provinceIds,
      title: values.title,
      description: values.description || undefined,
      termId: values.termId,
      priority: values.priority,
      dueDate: new Date(values.dueDate).toISOString(),
    });

    reset();
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        {trigger || (
          <Button variant="outline" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Toplu Görev Ata
          </Button>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-xl max-h-[90vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-6 shadow-2xl">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <Dialog.Title className="text-base font-semibold flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Toplu Görev Oluştur
              </Dialog.Title>
              <p className="text-xs text-muted-foreground mt-0.5">
                Seçilen tüm illere aynı görevi atayın.
              </p>
            </div>
            <Dialog.Close asChild>
              <button className="rounded-md p-1.5 hover:bg-muted transition-colors" aria-label="Kapat">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* İl Seçimi */}
            <div className="flex flex-col gap-1.5">
              <Label>
                Sorumlu İller <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="provinceIds"
                control={control}
                render={({ field }) => (
                  <ProvinceMultiSelect
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="İl seçin veya bölge butonlarını kullanın..."
                    error={errors.provinceIds?.message}
                  />
                )}
              />
            </div>

            {/* Başlık */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bulk-title">
                Görev Başlığı <span className="text-destructive">*</span>
              </Label>
              <Input id="bulk-title" placeholder="Görev başlığını girin..." {...register("title")} />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* Açıklama */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bulk-desc">Açıklama</Label>
              <textarea
                id="bulk-desc"
                rows={3}
                placeholder="Opsiyonel açıklama..."
                className="rounded-md border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("description")}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              {/* Dönem */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bulk-termId">
                  Dönem <span className="text-destructive">*</span>
                </Label>
                <select
                  id="bulk-termId"
                  className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                  {...register("termId")}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Seçin
                  </option>
                  {terms?.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {errors.termId && (
                  <p className="text-xs text-destructive">{errors.termId.message}</p>
                )}
              </div>

              {/* Öncelik */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bulk-priority">Öncelik</Label>
                <select
                  id="bulk-priority"
                  className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                  {...register("priority")}
                >
                  {Object.values(Priority).map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Termin */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bulk-dueDate">
                  Termin Tarihi <span className="text-destructive">*</span>
                </Label>
                <Input id="bulk-dueDate" type="date" {...register("dueDate")} />
                {errors.dueDate && (
                  <p className="text-xs text-destructive">{errors.dueDate.message}</p>
                )}
              </div>
            </div>

            <div className="mt-2 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="outline">Vazgeç</Button>
              </Dialog.Close>
              <Button type="submit" disabled={bulkCreate.isPending}>
                {bulkCreate.isPending ? "Oluşturuluyor..." : "Toplu Oluştur"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
