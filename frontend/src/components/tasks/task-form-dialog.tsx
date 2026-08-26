"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles, X } from "lucide-react";
import { Priority, PRIORITY_LABELS } from "@deneyap/shared-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProvinceResponsibles } from "@/hooks/use-users";
import { useTerms } from "@/hooks/use-terms";
import { useCreateTask } from "@/hooks/use-tasks";
import { useGenerateTaskDescription } from "@/hooks/use-ai";

const taskSchema = z.object({
  title: z.string().min(3, "Başlık en az 3 karakter olmalı."),
  description: z.string().optional(),
  assigneeId: z.string().min(1, "Sorumlu seçilmelidir."),
  termId: z.string().min(1, "Dönem seçilmelidir."),
  priority: z.enum(Priority),
  dueDate: z.string().min(1, "Termin tarihi seçilmelidir."),
});

type TaskFormValues = z.infer<typeof taskSchema>;

export interface TaskFormDialogProps {
  defaultFeatureId?: string;
  trigger?: React.ReactNode;
}

export function TaskFormDialog({ defaultFeatureId, trigger }: TaskFormDialogProps = {}) {
  const [open, setOpen] = useState(false);
  const { data: responsibles } = useProvinceResponsibles();
  const { data: terms } = useTerms();
  const createTask = useCreateTask();
  const generateAiDescription = useGenerateTaskDescription();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: { priority: Priority.NORMAL },
  });

  const titleValue = watch("title");

  async function handleAiGenerate(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    const currentTitle = getValues("title") || titleValue;
    if (!currentTitle || currentTitle.trim().length < 3) return;
    try {
      const generated = await generateAiDescription.mutateAsync(currentTitle.trim());
      if (generated) {
        setValue("description", generated, { shouldValidate: true, shouldDirty: true });
      }
    } catch (err) {
      console.error("AI Description Error:", err);
    }
  }

  async function onSubmit(values: TaskFormValues) {
    const assignee = responsibles?.find((r) => r.id === values.assigneeId);
    if (!assignee?.province) return;

    await createTask.mutateAsync({
      title: values.title,
      description: values.description || undefined,
      assigneeId: values.assigneeId,
      provinceId: assignee.province.id,
      termId: values.termId,
      featureId: defaultFeatureId,
      priority: values.priority,
      dueDate: new Date(values.dueDate).toISOString(),
    });

    reset();
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        {trigger || <Button>Yeni Görev</Button>}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-md border border-border bg-card p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-base font-semibold">Yeni Görev Oluştur</Dialog.Title>
            <Dialog.Close asChild>
              <button className="rounded-md p-1 hover:bg-muted" aria-label="Kapat">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">Başlık</Label>
              <Input id="title" {...register("title")} />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="description">Açıklama</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleAiGenerate}
                  disabled={!titleValue || titleValue.trim().length < 3 || generateAiDescription.isPending}
                  className="h-7 gap-1 px-2 text-xs font-semibold text-primary hover:text-primary/80"
                  title="Başlığa göre yapay zeka ile otomatik açıklama üretin"
                >
                  <Sparkles className={`h-3.5 w-3.5 ${generateAiDescription.isPending ? "animate-spin text-amber-500" : "text-primary"}`} />
                  {generateAiDescription.isPending ? "Oluşturuluyor..." : "YZ ile Açıklama Yaz"}
                </Button>
              </div>
              <textarea
                id="description"
                rows={3}
                className="rounded-md border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("description")}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="assigneeId">Sorumlu (İl Sorumlusu)</Label>
                <select
                  id="assigneeId"
                  className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                  {...register("assigneeId")}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Seçin
                  </option>
                  {responsibles?.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.fullName} — {r.province?.name}
                    </option>
                  ))}
                </select>
                {errors.assigneeId && (
                  <p className="text-xs text-destructive">{errors.assigneeId.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="termId">Dönem</Label>
                <select
                  id="termId"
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

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="priority">Öncelik</Label>
                <select
                  id="priority"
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

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dueDate">Termin Tarihi</Label>
                <Input id="dueDate" type="date" {...register("dueDate")} />
                {errors.dueDate && (
                  <p className="text-xs text-destructive">{errors.dueDate.message}</p>
                )}
              </div>
            </div>

            <div className="mt-2 flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button variant="outline">Vazgeç</Button>
              </Dialog.Close>
              <Button type="submit" disabled={createTask.isPending}>
                {createTask.isPending ? "Oluşturuluyor..." : "Görevi Oluştur"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
