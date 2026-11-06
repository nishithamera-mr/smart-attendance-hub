import type { AttendanceRecord } from "@/lib/store";

export function RecordsTable({ rows }: { rows: AttendanceRecord[] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground py-6 text-center">No records found.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="text-left text-muted-foreground border-b">
          {["Name", "Roll No", "Class", "Date", "Time", "Status", "Method"].map((h) => <th key={h} className="py-2 pr-4 font-medium whitespace-nowrap">{h}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b last:border-0">
              <td className="py-2 pr-4 font-medium whitespace-nowrap">{r.name}</td>
              <td className="py-2 pr-4">{r.roll}</td>
              <td className="py-2 pr-4 whitespace-nowrap">{r.department}</td>
              <td className="py-2 pr-4 whitespace-nowrap">{r.date}</td>
              <td className="py-2 pr-4">{r.time}</td>
              <td className="py-2 pr-4"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === "Present" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>{r.status}</span></td>
              <td className="py-2 pr-4 text-muted-foreground">{r.method}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
