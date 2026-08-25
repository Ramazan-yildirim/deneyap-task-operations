"use client";

import { useMemo } from "react";
import ReactSelect, { MultiValue, StylesConfig } from "react-select";
import { useProvinces } from "@/hooks/use-provinces";

// Türkiye'nin 7 coğrafi bölgesi ve içerdikleri iller (plaka kodu bazlı)
const BOLGE_HARITASI: Record<string, number[]> = {
  "Marmara Bölgesi": [10, 16, 22, 39, 41, 59, 77, 34, 67],
  "Ege Bölgesi": [9, 20, 35, 43, 45, 48, 64],
  "Akdeniz Bölgesi": [1, 7, 31, 32, 33, 46, 70],
  "İç Anadolu Bölgesi": [6, 26, 42, 51, 60, 66, 68, 71, 13, 38],
  "Karadeniz Bölgesi": [5, 15, 23, 28, 36, 37, 52, 55, 57, 61, 62, 74, 78, 80, 81],
  "Doğu Anadolu Bölgesi": [4, 14, 21, 24, 25, 30, 44, 49, 65, 76],
  "Güneydoğu Anadolu Bölgesi": [2, 11, 27, 47, 50, 63, 72, 73, 79, 69, 84, 86],
};

interface Option {
  value: string;
  label: string;
}

interface ProvinceMultiSelectProps {
  value: string[];
  onChange: (provinceIds: string[]) => void;
  placeholder?: string;
  error?: string;
}

const customStyles: StylesConfig<Option, true> = {
  control: (base, state) => ({
    ...base,
    background: "hsl(var(--card))",
    borderColor: state.isFocused ? "hsl(var(--ring))" : "hsl(var(--border))",
    borderRadius: "6px",
    minHeight: "36px",
    boxShadow: state.isFocused ? "0 0 0 2px hsl(var(--ring))" : "none",
    "&:hover": { borderColor: "hsl(var(--ring))" },
  }),
  menu: (base) => ({
    ...base,
    background: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: "8px",
    zIndex: 60,
  }),
  option: (base, state) => ({
    ...base,
    background: state.isSelected
      ? "hsl(var(--primary))"
      : state.isFocused
        ? "hsl(var(--muted))"
        : "transparent",
    color: state.isSelected ? "hsl(var(--primary-foreground))" : "hsl(var(--foreground))",
    fontSize: "14px",
  }),
  multiValue: (base) => ({
    ...base,
    background: "hsl(var(--primary) / 0.15)",
    borderRadius: "4px",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "hsl(var(--foreground))",
    fontSize: "12px",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "hsl(var(--muted-foreground))",
    "&:hover": { background: "hsl(var(--destructive))", color: "white" },
  }),
  input: (base) => ({ ...base, color: "hsl(var(--foreground))" }),
  placeholder: (base) => ({ ...base, color: "hsl(var(--muted-foreground))", fontSize: "14px" }),
  noOptionsMessage: (base) => ({ ...base, color: "hsl(var(--muted-foreground))" }),
};

export function ProvinceMultiSelect({
  value,
  onChange,
  placeholder = "İl seçin...",
  error,
}: ProvinceMultiSelectProps) {
  const { data: provinces = [] } = useProvinces();

  const options: Option[] = useMemo(
    () =>
      provinces.map((p) => ({
        value: p.id,
        label: `${p.code}. ${p.name}`,
      })),
    [provinces],
  );

  const selectedOptions = options.filter((o) => value.includes(o.value));

  function handleChange(newValue: MultiValue<Option>) {
    onChange(newValue.map((o) => o.value));
  }

  function selectAll() {
    onChange(provinces.map((p) => p.id));
  }

  function selectBolge(bolgeAdi: string) {
    const codes = BOLGE_HARITASI[bolgeAdi] ?? [];
    const ids = provinces
      .filter((p) => codes.includes(p.code))
      .map((p) => p.id);
    // Mevcut seçimlere bölge illerini ekle (zaten seçiliyse tekrar ekleme)
    const combined = Array.from(new Set([...value, ...ids]));
    onChange(combined);
  }

  function clearAll() {
    onChange([]);
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Hızlı seçim butonları */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={selectAll}
          className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
        >
          Tüm İller ({provinces.length})
        </button>
        {Object.keys(BOLGE_HARITASI).map((bolge) => (
          <button
            key={bolge}
            type="button"
            onClick={() => selectBolge(bolge)}
            className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground transition-colors"
          >
            {bolge.replace(" Bölgesi", "")}
          </button>
        ))}
        {value.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="rounded-md bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/20 transition-colors"
          >
            Temizle ({value.length})
          </button>
        )}
      </div>

      <ReactSelect
        isMulti
        options={options}
        value={selectedOptions}
        onChange={handleChange}
        placeholder={placeholder}
        styles={customStyles}
        noOptionsMessage={() => "İl bulunamadı"}
        closeMenuOnSelect={false}
        classNamePrefix="province-select"
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
