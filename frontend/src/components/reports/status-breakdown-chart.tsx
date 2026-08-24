"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardSummaryDto, STATUS_LABELS } from "@deneyap/shared-types";

const STATUS_COLORS: Record<string, string> = {
  BEKLIYOR: "#64748b",
  DEVAM_EDIYOR: "#22a9d6",
  TAMAMLANDI: "#10b981",
  GECIKTI: "#d6202f",
};

export function StatusBreakdownChart({ byStatus }: { byStatus: DashboardSummaryDto["byStatus"] }) {
  const data = Object.entries(byStatus).map(([status, count]) => ({
    status,
    label: STATUS_LABELS[status as keyof typeof STATUS_LABELS],
    count,
    fill: STATUS_COLORS[status],
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.7} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#07101f",
              borderColor: "rgba(255, 255, 255, 0.15)",
              borderRadius: "0.75rem",
              color: "#ffffff",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)",
              fontSize: "12px",
            }}
            itemStyle={{ color: "#ffffff" }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

