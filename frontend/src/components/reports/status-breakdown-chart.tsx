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
  BEKLIYOR: "#94a3b8",
  DEVAM_EDIYOR: "#3b82f6",
  TAMAMLANDI: "#22c55e",
  GECIKTI: "#ef4444",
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
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
