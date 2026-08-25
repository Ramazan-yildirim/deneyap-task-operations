"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { epicsApi } from "@/lib/api/epics.api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const formSchema = z.object({
  title: z.string().min(3, "Epic adı en az 3 karakter olmalıdır."),
  description: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface CreateEpicDialogProps {
  demandId: string;
  children: React.ReactNode;
}

export function CreateEpicDialog({ demandId, children }: CreateEpicDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      epicsApi.create({ ...data, demandId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["epics", { demandId }] });
      setOpen(false);
      reset();
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Yeni Epic Ekle</DialogTitle>
          <DialogDescription>
            Bu projeye ait yeni bir Epic (ana iş paketi veya sütun) oluşturun.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Epic Adı</Label>
            <Input
              id="title"
              placeholder="Örn: Kullanıcı Yönetimi"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-[10px] text-red-500">{errors.title.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Açıklama (İsteğe Bağlı)</Label>
            <Input
              id="description"
              placeholder="Kısa bir açıklama..."
              {...register("description")}
            />
          </div>
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={mutation.isPending}
            >
              İptal
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Oluştur
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
