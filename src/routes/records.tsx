import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download } from "lucide-react";
import { AppShell, Panel } from "@/components/AppShell";
import { RecordsTable } from "@/components/RecordsTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportCsv, useStore } from "@/lib/store";

export const Route = createFileRoute("/records")({
  head: () => ({ meta: [{ title: "Attendance Records — Smart Attendance" }, { name: "description", content: "Filter and download attendance records." }, { property: "og:title", content: "Attendance Records — Smart Attendance" }, { property: "og:description", content: "Filter and download attendance records." }] }),
  component: Records,
});

function Records() {
  const records = useStore((s) => s.records);
  const depts = useStore((s) => s.settings.departments);
  const [date, setDate] = useState("");
  const [student, setStudent] = useState("");
  const [cls, setCls] = useState("all");
  const rows = records
    .filter((r) => (!date || r.date === date) && (!student || (r.name + r.roll).toLowerCase().includes(student.toLowerCase())) && (cls === "all" || r.department === cls))
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return (
    <AppShell title="Attendance Records">
      <Panel title={`${rows.length} records`} action={<Button size="sm" onClick={() => exportCsv(rows)}><Download />Download CSV</Button>}>
        <div className="grid sm:grid-cols-4 gap-3 mb-4">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input placeholder="Student name or roll no" value={student} onChange={(e) => setStudent(e.target.value)} />
          <Select value={cls} onValueChange={setCls}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All classes</SelectItem>{depts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>
          <Button variant="outline" onClick={() => { setDate(""); setStudent(""); setCls("all"); }}>Clear filters</Button>
        </div>
        <RecordsTable rows={rows.slice(0, 300)} />
      </Panel>
    </AppShell>
  );
}
