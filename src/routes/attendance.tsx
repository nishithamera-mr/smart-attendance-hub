import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Play, Square, UserCheck, AlertTriangle, Loader2 } from "lucide-react";
import { AppShell, Panel } from "@/components/AppShell";
import { CameraBox } from "@/components/CameraBox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { actions, today, useStore } from "@/lib/store";
import { bestMatch, detectFace, loadFaceApi, startCamera, stopCamera } from "@/lib/face";

export const Route = createFileRoute("/attendance")({
  head: () => ({ meta: [{ title: "Face Attendance — Smart Attendance" }, { name: "description", content: "Mark attendance with facial recognition or manually." }, { property: "og:title", content: "Face Attendance — Smart Attendance" }, { property: "og:description", content: "Mark attendance with facial recognition." }] }),
  component: Attendance,
});

type Result = { kind: "known"; name: string; roll: string; dup: boolean } | { kind: "unknown" } | null;

function Attendance() {
  const students = useStore((s) => s.students);
  const records = useStore((s) => s.records);
  const threshold = useStore((s) => s.settings.threshold);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"off" | "loading" | "on">("off");
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [q, setQ] = useState("");
  const studentsRef = useRef(students);
  studentsRef.current = students;
  const withFace = students.filter((s) => s.descriptor).length;
  const presentIds = new Set(records.filter((r) => r.date === today() && r.status === "Present").map((r) => r.studentId));

  const start = async () => {
    try {
      setStatus("loading");
      await loadFaceApi();
      streamRef.current = await startCamera(videoRef.current!);
      setStatus("on");
    } catch (e) {
      setStatus("off");
      toast.error("Could not start camera or load the AI model. Please allow camera access.");
      console.error(e);
    }
  };
  const stop = () => { stopCamera(streamRef.current); streamRef.current = null; setStatus("off"); setBox(null); setResult(null); };
  useEffect(() => () => stopCamera(streamRef.current), []);

  useEffect(() => {
    if (status !== "on") return;
    let alive = true;
    const loop = async () => {
      while (alive && videoRef.current) {
        const det = await detectFace(videoRef.current).catch(() => null);
        if (!alive) break;
        setBox(det?.box ?? null);
        if (det) {
          const m = bestMatch(det.descriptor, studentsRef.current, threshold);
          if (m) {
            const ok = actions.markPresent(m.person, "Face");
            setResult({ kind: "known", name: m.person.name, roll: m.person.roll, dup: !ok });
            if (ok) toast.success(`${m.person.name} marked present`);
          } else setResult({ kind: "unknown" });
        }
        await new Promise((r) => setTimeout(r, 700));
      }
    };
    loop();
    return () => { alive = false; };
  }, [status, threshold]);

  const manual = students.filter((s) => (s.name + s.roll).toLowerCase().includes(q.toLowerCase()));
  return (
    <AppShell title="Face Recognition Attendance">
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <Panel title={`Live Camera — Session ${today()}`} action={status === "on"
            ? <Button variant="destructive" size="sm" onClick={stop}><Square />Stop</Button>
            : <Button size="sm" onClick={start} disabled={status === "loading"}>{status === "loading" ? <Loader2 className="animate-spin" /> : <Play />}{status === "loading" ? "Loading AI model…" : "Start Camera"}</Button>}>
            <CameraBox ref={videoRef} active={status === "on"} box={box}
              known={result?.kind === "known"} label={result?.kind === "known" ? result.name : result?.kind === "unknown" ? "Unknown Face" : undefined} />
            {withFace === 0 && <p className="mt-3 text-sm text-destructive">No students have a registered face yet. Register a face on the Students page first.</p>}
            <p className="mt-3 text-xs text-muted-foreground">Real face recognition runs in your browser ({withFace} registered face{withFace === 1 ? "" : "s"}). Camera images are never uploaded.</p>
          </Panel>
          {result?.kind === "known" && (
            <div className="rounded-xl border-2 border-success bg-success/10 p-4 flex items-center gap-3">
              <UserCheck className="text-success" />
              <div><div className="font-bold">{result.name}</div><div className="text-sm text-muted-foreground">Roll No: {result.roll} · {result.dup ? "Already marked present in this session" : `Marked present at ${new Date().toTimeString().slice(0, 5)}`}</div></div>
            </div>
          )}
          {result?.kind === "unknown" && (
            <div className="rounded-xl border-2 border-warning bg-warning/10 p-4 flex items-center gap-3">
              <AlertTriangle className="text-warning" />
              <div><div className="font-bold">Unknown Face</div><div className="text-sm text-muted-foreground">Not marked present. Please verify the student manually using the list.</div></div>
            </div>
          )}
        </div>
        <div className="lg:col-span-2">
          <Panel title="Manual Attendance (Backup)">
            <Input placeholder="Search name or roll no…" value={q} onChange={(e) => setQ(e.target.value)} className="mb-3" />
            <ul className="divide-y max-h-[480px] overflow-y-auto">
              {manual.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2 gap-2">
                  <div className="min-w-0"><div className="font-medium truncate">{s.name}</div><div className="text-xs text-muted-foreground">{s.roll}</div></div>
                  {presentIds.has(s.id)
                    ? <span className="text-xs font-semibold text-success">Present</span>
                    : <Button size="sm" variant="outline" onClick={() => { actions.markPresent(s, "Manual"); toast.success(`${s.name} marked present (manual)`); }}>Mark Present</Button>}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
