import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LogOut, RotateCcw, Users } from "lucide-react";
import { AppShell, Panel } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { actions, useStore } from "@/lib/store";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Smart Attendance" }, { name: "description", content: "Manage class details and students." }, { property: "og:title", content: "Settings — Smart Attendance" }, { property: "og:description", content: "Manage class details and students." }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const s = useStore((x) => x.settings);
  const count = useStore((x) => x.students.length);
  const [cls, setCls] = useState(s.className);
  const [depts, setDepts] = useState(s.departments.join(", "));
  return (
    <AppShell title="Settings">
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Class Details">
          <div className="space-y-4">
            <div className="space-y-2"><Label>Class name</Label><Input value={cls} onChange={(e) => setCls(e.target.value)} /></div>
            <div className="space-y-2"><Label>Departments / classes (comma separated)</Label><Input value={depts} onChange={(e) => setDepts(e.target.value)} /></div>
            <div className="space-y-2">
              <Label>Face match strictness: {s.threshold.toFixed(2)} <span className="text-muted-foreground font-normal">(lower = stricter)</span></Label>
              <Slider min={0.3} max={0.7} step={0.05} value={[s.threshold]} onValueChange={([v]) => v !== undefined && actions.updateSettings({ threshold: v })} />
            </div>
            <Button onClick={() => { actions.updateSettings({ className: cls, departments: depts.split(",").map((d) => d.trim()).filter(Boolean) }); toast.success("Settings saved"); }}>Save</Button>
          </div>
        </Panel>
        <Panel title="Manage Students & Data">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{count} students registered.</p>
            <Button asChild variant="outline" className="w-full"><Link to="/students"><Users />Manage registered students</Link></Button>
            <Button variant="outline" className="w-full" onClick={() => confirm("Reset all data to the demo sample?") && (actions.resetDemo(), toast.success("Demo data restored"))}><RotateCcw />Reset to demo sample data</Button>
            <Button variant="destructive" className="w-full" onClick={() => actions.logout()}><LogOut />Secure Logout</Button>
          </div>
        </Panel>
        <Panel title="About this prototype">
          <ul className="text-sm space-y-2 list-disc pl-5 text-muted-foreground">
            <li><b className="text-foreground">Face recognition is real</b>: face-api.js (TensorFlow.js) detects faces and builds a 128-number face embedding, compared by distance to registered students.</li>
            <li><b className="text-foreground">Sample students are demo data</b> (marked “Sample”) with no face — they can only be marked manually.</li>
            <li>Data is saved in this browser only (prototype). Python + OpenCV + SQLite backend is the next step for a production version.</li>
          </ul>
        </Panel>
      </div>
    </AppShell>
  );
}
