import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, UserCheck, UserX, Percent, ScanFace } from "lucide-react";
import { AppShell, Panel, StatCard } from "@/components/AppShell";
import { RecordsTable } from "@/components/RecordsTable";
import { Button } from "@/components/ui/button";
import { todaySummary, useStore } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Smart Attendance" }, { name: "description", content: "Today's attendance overview." }, { property: "og:title", content: "Dashboard — Smart Attendance" }, { property: "og:description", content: "Today's attendance overview." }] }),
  component: Dashboard,
});

function Dashboard() {
  const students = useStore((s) => s.students);
  const records = useStore((s) => s.records);
  const cls = useStore((s) => s.settings.className);
  const sum = todaySummary(students, records);
  const recent = [...records].filter((r) => r.status === "Present").sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 8);
  return (
    <AppShell title="Dashboard">
      <div className="rounded-xl bg-hero text-primary-foreground p-5 flex flex-wrap items-center justify-between gap-4">
        <div><div className="text-sm opacity-80">{new Date().toDateString()}</div><div className="text-lg font-semibold">{cls}</div></div>
        <Button asChild variant="secondary"><Link to="/attendance"><ScanFace />Start Attendance</Link></Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Registered Students" value={sum.total} icon={Users} />
        <StatCard label="Present Today" value={sum.present} icon={UserCheck} tone="success" />
        <StatCard label="Absent Today" value={sum.absent} icon={UserX} tone="destructive" />
        <StatCard label="Attendance %" value={`${sum.pct}%`} icon={Percent} tone="accent" />
      </div>
      <Panel title="Recent Attendance Records"><RecordsTable rows={recent} /></Panel>
    </AppShell>
  );
}
