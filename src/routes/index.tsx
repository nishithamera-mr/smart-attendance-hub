import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ScanFace, ShieldCheck, Clock, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Login — AI-Based Smart Attendance System" },
      { name: "description", content: "Teacher login for the AI-Based Smart Attendance System using facial recognition." },
      { property: "og:title", content: "AI-Based Smart Attendance System" },
      { property: "og:description", content: "Record student attendance with facial recognition." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("teacher@college.edu");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    actions.login(email);
    navigate({ to: "/dashboard" });
  };
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="bg-hero text-primary-foreground p-8 lg:p-16 flex flex-col justify-center">
        <ScanFace size={48} className="text-accent mb-6" />
        <h1 className="text-3xl lg:text-5xl font-extrabold leading-tight">AI-Based Smart Attendance System</h1>
        <p className="mt-4 opacity-85 max-w-md">Mark attendance in seconds using facial recognition. Less paperwork, accurate digital records.</p>
        <ul className="mt-8 space-y-3 text-sm hidden sm:block">
          <li className="flex gap-2"><ShieldCheck size={18} className="text-accent" />Unknown faces are never marked present</li>
          <li className="flex gap-2"><Clock size={18} className="text-accent" />Date & time recorded automatically</li>
          <li className="flex gap-2"><FileSpreadsheet size={18} className="text-accent" />Download reports as CSV</li>
        </ul>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5 bg-card border rounded-2xl shadow-card p-6">
          <div><h2 className="text-2xl font-bold text-primary">Teacher Login</h2><p className="text-sm text-muted-foreground">Sign in to manage attendance</p></div>
          <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="pw">Password</Label><Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg">Login</Button>
          <p className="text-xs text-muted-foreground text-center">Demo login: any valid email + 6-character password. Data is stored only in this browser.</p>
        </form>
      </div>
    </div>
  );
}
