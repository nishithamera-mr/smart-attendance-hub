import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, Loader2, Trash2, CheckCircle2, UserPlus } from "lucide-react";
import { AppShell, DemoBadge, Panel } from "@/components/AppShell";
import { CameraBox } from "@/components/CameraBox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { actions, useStore } from "@/lib/store";
import { detectFace, loadFaceApi, startCamera, stopCamera } from "@/lib/face";

export const Route = createFileRoute("/students")({
  head: () => ({ meta: [{ title: "Student Registration — Smart Attendance" }, { name: "description", content: "Register students and their faces." }, { property: "og:title", content: "Student Registration — Smart Attendance" }, { property: "og:description", content: "Register students and their faces." }] }),
  component: Students,
});

function Students() {
  const students = useStore((s) => s.students);
  const settings = useStore((s) => s.settings);
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [dept, setDept] = useState(settings.departments[0] ?? "");
  const [year, setYear] = useState(settings.years[0] ?? "");
  const [consent, setConsent] = useState(false);
  const [cam, setCam] = useState<"off" | "loading" | "on">("off");
  const [face, setFace] = useState<{ descriptor: number[]; photo: string } | null>(null);
  const [capturing, setCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  useEffect(() => () => stopCamera(streamRef.current), []);

  const openCam = async () => {
    try { setCam("loading"); await loadFaceApi(); streamRef.current = await startCamera(videoRef.current!); setCam("on"); }
    catch { setCam("off"); toast.error("Camera permission denied or AI model failed to load."); }
  };
  const capture = async () => {
    const v = videoRef.current!;
    setCapturing(true);
    // Average 3 samples for a more reliable face fingerprint
    const samples: Float32Array[] = [];
    for (let i = 0; i < 6 && samples.length < 3; i++) {
      const d = await detectFace(v); if (d) samples.push(d.descriptor);
      await new Promise((r) => setTimeout(r, 250));
    }
    setCapturing(false);
    const first = samples[0];
    if (!first) { toast.error("No face detected. Face the camera in good light."); return; }
    const avg: number[] = Array.from(first, (_, i) => samples.reduce((s, x) => s + (x[i] ?? 0), 0) / samples.length);
    const c = document.createElement("canvas"); c.width = 160; c.height = 120;
    c.getContext("2d")!.drawImage(v, 0, 0, 160, 120);
    setFace({ descriptor: avg, photo: c.toDataURL("image/jpeg", 0.7) });
    stopCamera(streamRef.current); setCam("off");
    toast.success("Face captured");
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !roll.trim()) { toast.error("Name and roll number are required."); return; }
    if (students.some((s) => s.roll.toLowerCase() === roll.trim().toLowerCase())) { toast.error("This roll number is already registered."); return; }
    actions.addStudent({ name: name.trim(), roll: roll.trim(), department: dept, year, ...(face ?? {}) });
    toast.success(`${name} registered${face ? " with face" : " (no face — manual attendance only)"}`);
    setName(""); setRoll(""); setFace(null); setConsent(false);
  };

  return (
    <AppShell title="Student Registration">
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Register New Student">
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Student Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Verma" /></div>
              <div className="space-y-2"><Label>Roll Number</Label><Input value={roll} onChange={(e) => setRoll(e.target.value)} placeholder="e.g. AIML24010" /></div>
              <div className="space-y-2"><Label>Department</Label>
                <Select value={dept} onValueChange={setDept}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{settings.departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>Year</Label>
                <Select value={year} onValueChange={setYear}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{settings.years.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="rounded-lg border bg-secondary p-3 flex gap-3 items-start">
              <Checkbox id="consent" checked={consent} onCheckedChange={(v) => setConsent(!!v)} className="mt-0.5" />
              <Label htmlFor="consent" className="text-sm font-normal leading-snug">The student agrees to have their facial data collected and stored for attendance purposes only.</Label>
            </div>
            {face ? (
              <div className="flex items-center gap-3 rounded-lg border p-3"><img src={face.photo} alt="Captured face" className="w-20 rounded -scale-x-100" /><div className="flex items-center gap-2 text-success font-medium"><CheckCircle2 size={18} />Face registered</div><Button type="button" variant="ghost" size="sm" onClick={() => setFace(null)}>Retake</Button></div>
            ) : (
              <div className="space-y-3">
                <CameraBox ref={videoRef} active={cam === "on"} />
                {cam === "on"
                  ? <Button type="button" className="w-full" onClick={capture} disabled={capturing}>{capturing ? <Loader2 className="animate-spin" /> : <Camera />}Capture Face</Button>
                  : <Button type="button" variant="outline" className="w-full" disabled={!consent || cam === "loading"} onClick={openCam}>{cam === "loading" ? <Loader2 className="animate-spin" /> : <Camera />}{consent ? "Open Camera" : "Tick consent to open camera"}</Button>}
              </div>
            )}
            <Button type="submit" className="w-full" size="lg"><UserPlus />Register Student</Button>
          </form>
        </Panel>
        <Panel title={`Registered Students (${students.length})`}>
          <ul className="divide-y max-h-[640px] overflow-y-auto">
            {students.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2">
                {s.photo ? <img src={s.photo} alt="" className="w-10 h-10 rounded-full object-cover -scale-x-100" /> : <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-primary">{s.name[0]}</div>}
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate flex items-center gap-2">{s.name}{s.sample && <DemoBadge>Sample</DemoBadge>}</div>
                  <div className="text-xs text-muted-foreground">{s.roll} · {s.department} · {s.year} · {s.descriptor ? "Face ✓" : "No face"}</div>
                </div>
                <Button variant="ghost" size="icon" aria-label="Remove student" onClick={() => confirm(`Remove ${s.name}?`) && actions.removeStudent(s.id)}><Trash2 className="text-destructive" /></Button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </AppShell>
  );
}
