import { createFileRoute } from "@tanstack/react-router";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarDays, CalendarRange, TrendingUp } from "lucide-react";
import { AppShell, Panel, StatCard } from "@/components/AppShell";
import { todaySummary, useStore } from "@/lib/store";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Attendance Reports — Smart Attendance" }, { name: "description", content: "Daily and monthly attendance summaries and trends." }, { property: "og:title", content: "Attendance Reports — Smart Attendance" }, { property: "og:description", content: "Daily and monthly attendance summaries." }] }),
  component: Reports,
});

function Reports() {
  const students = useStore((s) => s.students);
  const records = useStore((s) => s.records);
  const total = students.length || 1;
  const byDate = new Map<string, number>();
  records.forEach((r) => r.status === "Present" && byDate.set(r.date, (byDate.get(r.date) ?? 0) + 1));
  const daily = [...byDate.entries()].sort().slice(-14).map(([date, p]) => ({ date: date.slice(5), pct: Math.min(100, Math.round((p / total) * 100)) }));
  const month = new Date().toISOString().slice(0, 7);
  const monthDays = [...byDate.keys()].filter((d) => d.startsWith(month));
  const monthPct = monthDays.length ? Math.round(monthDays.reduce((s, d) => s + byDate.get(d)!, 0) / (monthDays.length * total) * 100) : 0;
  const t = todaySummary(students, records);
  const perStudent = students.map((s) => {
    const mine = records.filter((r) => r.studentId === s.id && r.date.startsWith(month));
    const p = mine.filter((r) => r.status === "Present").length;
    return { ...s, p, n: monthDays.length, pct: monthDays.length ? Math.round((p / monthDays.length) * 100) : 0 };
  });
  return (
    <AppShell title="Attendance Reports">
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Today's attendance" value={`${t.pct}%`} icon={CalendarDays} />
        <StatCard label="This month's average" value={`${Math.min(monthPct, 100)}%`} icon={CalendarRange} tone="accent" />
        <StatCard label="Class days this month" value={monthDays.length} icon={TrendingUp} tone="success" />
      </div>
      <Panel title="Attendance Trend (last 14 class days)">
        <div className="h-64">
          <ResponsiveContainer>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis domain={[0, 100]} unit="%" fontSize={12} stroke="var(--muted-foreground)" />
              <Tooltip formatter={(v) => [`${v}%`, "Attendance"]} />
              <Line type="monotone" dataKey="pct" stroke="var(--chart-1)" strokeWidth={3} dot={{ fill: "var(--chart-2)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Monthly Summary by Student">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="text-left text-muted-foreground border-b"><th className="py-2 pr-4 font-medium">Name</th><th className="py-2 pr-4 font-medium">Roll No</th><th className="py-2 pr-4 font-medium">Days Present</th><th className="py-2 font-medium min-w-40">Attendance %</th></tr></thead>
          <tbody>{perStudent.map((s) => (
            <tr key={s.id} className="border-b last:border-0">
              <td className="py-2 pr-4 font-medium whitespace-nowrap">{s.name}</td><td className="py-2 pr-4">{s.roll}</td><td className="py-2 pr-4">{s.p} / {s.n}</td>
              <td className="py-2"><div className="flex items-center gap-2"><div className="h-2 flex-1 rounded-full bg-muted overflow-hidden"><div className={`h-full ${s.pct >= 75 ? "bg-success" : "bg-destructive"}`} style={{ width: `${s.pct}%` }} /></div><span className="w-10 text-right">{s.pct}%</span></div></td>
            </tr>))}</tbody>
        </table></div>
        <p className="text-xs text-muted-foreground mt-3">Red = below 75% attendance requirement.</p>
      </Panel>
    </AppShell>
  );
}
