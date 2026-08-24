export interface BreakdownRow {
  key: string;
  name: string;
  total: number;
  overdueCount: number;
  completedCount: number;
}

export function BreakdownTable({ title, rows }: { title: string; rows: BreakdownRow[] }) {
  return (
    <div className="rounded-md border border-border bg-card">
      <div className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground">
        {title}
      </div>
      {rows.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">Veri bulunamadı.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-4 py-2 font-medium">Ad</th>
              <th className="px-4 py-2 font-medium">Toplam</th>
              <th className="px-4 py-2 font-medium">Tamamlanan</th>
              <th className="px-4 py-2 font-medium">Geciken</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-border last:border-0">
                <td className="px-4 py-2 text-foreground">{row.name}</td>
                <td className="px-4 py-2 text-muted-foreground">{row.total}</td>
                <td className="px-4 py-2 text-green-700">{row.completedCount}</td>
                <td className="px-4 py-2 text-red-700">{row.overdueCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
