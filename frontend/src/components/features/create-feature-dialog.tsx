"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { featuresApi } from "@/lib/api/features.api";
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
  title: z.string().min(3, "Feature adı en az 3 karakter olmalıdır."),
  description: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface CreateFeatureDialogProps {
  epicId: string;
  children: React.ReactNode;
}

export function CreateFeatureDialog({ epicId, children }: CreateFeatureDialogProps) {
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
      featuresApi.create({ ...data, epicId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features", { epicId }] });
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
          <DialogTitle>Yeni Feature Ekle</DialogTitle>
          <DialogDescription>
            Bu Epic'in altına yeni bir alt görev grubu (Feature) ekleyin.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Feature Adı</Label>
            <Input
              id="title"
              placeholder="Örn: Login Ekranı Tasarımı"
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
