"use client";

import React, { useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import { Tooltip as ReactTooltip } from "react-tooltip";
import { useMapStats, MapStatItem } from "@/hooks/use-map-stats";

const GEO_URL = "/turkey.geojson";

/** Choropleth renk skalası */
function getProvinceColor(successRate: number): string {
  if (successRate < 0) return "hsl(220 9% 46%)"; // nötr gri — görev yok
  if (successRate <= 30) return "hsl(0 84% 60%)"; // kırmızı — kritik
  if (successRate <= 70) return "hsl(38 92% 50%)"; // turuncu/sarı — gelişmeli
  return "hsl(142 71% 45%)"; // yeşil — başarılı
}

function getHoverColor(successRate: number): string {
  if (successRate < 0) return "hsl(220 9% 36%)";
  if (successRate <= 30) return "hsl(0 84% 50%)";
  if (successRate <= 70) return "hsl(38 92% 40%)";
  return "hsl(142 71% 35%)";
}

interface LegendItemProps {
  color: string;
  label: string;
}

function LegendItem({ color, label }: LegendItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-3 w-5 rounded-sm shrink-0" style={{ background: color }} />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export function TurkeyMap() {
  const { data: mapStats = [], isLoading } = useMapStats();

  const statsMap = useMemo(() => {
    const map: Record<string, MapStatItem> = {};
    for (const s of mapStats) {
      map[s.provinceName.toLocaleUpperCase("tr-TR")] = s;
    }
    return map;
  }, [mapStats]);

  function findStat(geoName: string): MapStatItem | null {
    const normalized = geoName.toLocaleUpperCase("tr-TR");
    return (
      statsMap[normalized] ??
      statsMap[geoName.toUpperCase()] ??
      null
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative w-full select-none">
      {/* Harita */}
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 2400, center: [35, 39] }}
        width={900}
        height={420}
        style={{ width: "100%", height: "auto" }}
      >
        <ZoomableGroup zoom={1} minZoom={0.8} maxZoom={5}>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const geoName: string = geo.properties.name ?? "";
                const stat = findStat(geoName) || {
                  provinceId: geoName,
                  provinceName: geoName,
                  totalTasks: 0,
                  completedTasks: 0,
                  delayedTasks: 0,
                  successRate: -1,
                };
                const successRate = stat.successRate;
                const fill = getProvinceColor(successRate);
                const hoverFill = getHoverColor(successRate);

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={fill}
                    stroke="hsl(var(--background))"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none", transition: "fill 0.15s ease" },
                      hover: { fill: hoverFill, outline: "none", cursor: "pointer" },
                      pressed: { fill: hoverFill, outline: "none" },
                    }}
                    data-tooltip-id="map-tooltip"
                    data-tooltip-content={geoName}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {/* React Tooltip (Dinamik İçerik ile) */}
      <ReactTooltip
        id="map-tooltip"
        float
        className="!bg-card !text-foreground !border !border-border !shadow-xl !rounded-lg !p-0 !opacity-100"
        style={{ zIndex: 50 }}
        render={({ content: rawContent }) => {
          const geoName = typeof rawContent === "string" ? rawContent : "";
          if (!geoName) return null;
          
          const hoveredStat = findStat(geoName) || {
            provinceId: geoName,
            provinceName: geoName,
            totalTasks: 0,
            completedTasks: 0,
            delayedTasks: 0,
            successRate: -1,
          };

          return (
            <div className="px-4 py-3 min-w-[180px] text-sm pointer-events-none">
              <p className="font-semibold text-foreground mb-2">{hoveredStat.provinceName}</p>
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                <div className="flex justify-between gap-4">
                  <span>Atanan Görev</span>
                  <span className="font-medium text-foreground">{hoveredStat.totalTasks}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Tamamlanan</span>
                  <span className="font-medium text-emerald-500">{hoveredStat.completedTasks}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Geciken</span>
                  <span className="font-medium text-red-500">{hoveredStat.delayedTasks}</span>
                </div>
                <div className="mt-1 border-t border-border pt-1 flex justify-between gap-4">
                  <span>Başarı Oranı</span>
                  <span
                    className="font-bold"
                    style={{
                      color:
                        hoveredStat.successRate < 0
                          ? "hsl(220 9% 46%)"
                          : hoveredStat.successRate <= 30
                            ? "hsl(0 84% 60%)"
                            : hoveredStat.successRate <= 70
                              ? "hsl(38 92% 50%)"
                              : "hsl(142 71% 45%)",
                    }}
                  >
                    {hoveredStat.successRate < 0 ? "—" : `%${hoveredStat.successRate}`}
                  </span>
                </div>
              </div>
            </div>
          );
        }}
      />

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mt-3 px-2">
        <LegendItem color="hsl(0 84% 60%)" label="%0–30 Kritik" />
        <LegendItem color="hsl(38 92% 50%)" label="%31–70 Gelişmeli" />
        <LegendItem color="hsl(142 71% 45%)" label="%71–100 Başarılı" />
        <LegendItem color="hsl(220 9% 46%)" label="Görev Yok" />
      </div>
    </div>
  );
}
