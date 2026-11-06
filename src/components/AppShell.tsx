import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { LayoutDashboard, UserPlus, ScanFace, ClipboardList, BarChart3, Settings, LogOut } from "lucide-react";
import { actions, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/attendance", label: "Attendance", icon: ScanFace },
  { to: "/students", label: "Students", icon: UserPlus },
  { to: "/records", label: "Records", icon: ClipboardList },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  useEffect(() => { if (hydrated && !user) navigate({ to: "/" }); }, [hydrated, user, navigate]);
  if (!hydrated || !user) return null;
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground p-4 sticky top-0 h-screen">
        <div className="flex items-center gap-2 px-2 py-3 mb-4">
          <ScanFace className="text-sidebar-primary" />
          <div className="leading-tight"><div className="font-bold text-sidebar-accent-foreground">SmartAttend</div><div className="text-xs opacity-70">AI Attendance</div></div>
        </div>
        <nav className="flex-1 space-y-1">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground font-semibold hover:bg-sidebar-primary" }}>
              <n.icon size={18} />{n.label}
            </Link>
          ))}
        </nav>
        <div className="text-xs opacity-70 px-2 truncate mb-2">{user}</div>
        <Button variant="ghost" className="justify-start hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" onClick={() => actions.logout()}><LogOut size={18} />Logout</Button>
      </aside>
      <main className="flex-1 min-w-0 pb-24 md:pb-8">
        <header className="flex items-center justify-between px-4 md:px-8 py-4 border-b bg-card">
          <h1 className="text-xl md:text-2xl font-bold text-primary">{title}</h1>
          <Button variant="outline" size="sm" className="md:hidden" onClick={() => actions.logout()}><LogOut size={16} /></Button>
        </header>
        <div className="p-4 md:p-8 space-y-6">{children}</div>
      </main>
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-sidebar text-sidebar-foreground grid grid-cols-6 z-20">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} className="flex flex-col items-center gap-1 py-2 text-[10px]" activeProps={{ className: "text-sidebar-primary font-semibold" }}>
            <n.icon size={20} />{n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "primary" }: { label: string; value: ReactNode; icon: typeof ScanFace; tone?: "primary" | "accent" | "success" | "destructive" }) {
  const tones = { primary: "bg-primary text-primary-foreground", accent: "bg-accent text-accent-foreground", success: "bg-success text-success-foreground", destructive: "bg-destructive text-destructive-foreground" };
  return (
    <div className="rounded-xl bg-card border shadow-card p-4 flex items-center gap-4">
      <div className={`rounded-lg p-3 ${tones[tone]}`}><Icon size={22} /></div>
      <div><div className="text-2xl font-bold">{value}</div><div className="text-sm text-muted-foreground">{label}</div></div>
    </div>
  );
}

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-card border shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b"><h2 className="font-semibold text-primary">{title}</h2>{action}</div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function DemoBadge({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full bg-warning/20 text-foreground border border-warning px-2 py-0.5 text-xs font-medium">{children}</span>;
}
