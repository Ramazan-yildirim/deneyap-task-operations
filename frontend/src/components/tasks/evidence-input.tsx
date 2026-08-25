"use client";

import { ExternalLink, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EvidenceInputProps {
  value: string;
  onChange: (val: string) => void;
  error?: string;
}

/**
 * İl sorumlusu görevi "Tamamlandı" yapacağında zorunlu kanıt linki alanı.
 * Drive, Docs veya herhangi bir URL kabul edilir.
 */
export function EvidenceInput({ value, onChange, error }: EvidenceInputProps) {
  return (
    <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-amber-500 shrink-0" />
        <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
          Tamamlama Kanıtı Zorunludur
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        Görevi tamamlandı olarak işaretlemek için bir kanıt linki eklemeniz gerekmektedir.
        Google Drive, Docs, Sheets veya benzeri bir bağlantı girebilirsiniz.
      </p>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="evidenceUrl" className="text-sm">
          Kanıt Linki <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <ExternalLink className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="evidenceUrl"
            type="url"
            placeholder="https://drive.google.com/..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="pl-9"
          />
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        {value && !error && (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            Linki önizle
          </a>
        )}
      </div>
    </div>
  );
}
