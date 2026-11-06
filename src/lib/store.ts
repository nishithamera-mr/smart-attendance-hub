// Simple data layer saved in the browser (localStorage).
// In the full BTech project this is replaced by the Python + SQLite backend (see /python-backend notes on Settings page).
import { useSyncExternalStore } from "react";

export type Student = {
  id: string;
  name: string;
  roll: string;
  department: string;
  year: string;
  descriptor?: number[]; // 128-number face "fingerprint"; absent = no face registered
  photo?: string;
  sample?: boolean; // true for demo sample data
};

export type AttendanceRecord = {
  id: string;
  studentId: string;
  name: string;
  roll: string;
  department: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: "Present" | "Absent";
  method: "Face" | "Manual";
};

export type Settings = { className: string; departments: string[]; years: string[]; threshold: number };

type State = { students: Student[]; records: AttendanceRecord[]; settings: Settings; user: string | null };

const KEY = "smart-attendance-v1";
export const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);

function seed(): State {
  const names = ["Aarav Sharma", "Diya Patel", "Rohan Gupta", "Ananya Iyer", "Kabir Singh", "Meera Nair", "Arjun Reddy", "Sara Khan"];
  const depts = ["CSE (AI/ML)", "CSE", "ECE"];
  const students: Student[] = names.map((name, i) => ({
    id: uid(), name, roll: `AIML24${String(i + 1).padStart(3, "0")}`,
    department: depts[i % 3]!, year: "1st Year", sample: true,
  }));
  const records: AttendanceRecord[] = [];
  for (let d = 14; d >= 1; d--) {
    const date = new Date(Date.now() - d * 86400000);
    if (date.getDay() === 0) continue;
    const ds = date.toISOString().slice(0, 10);
    students.forEach((s, i) => {
      const present = (i * 7 + d * 3) % 10 < 8;
      records.push({ id: uid(), studentId: s.id, name: s.name, roll: s.roll, department: s.department, date: ds,
        time: present ? `09:${String((i * 3 + d) % 50 + 5).padStart(2, "0")}` : "-", status: present ? "Present" : "Absent", method: i % 3 ? "Face" : "Manual" });
    });
  }
  return { students, records, user: null,
    settings: { className: "BTech AI/ML - Section A", departments: depts, years: ["1st Year", "2nd Year", "3rd Year", "4th Year"], threshold: 0.5 } };
}

let state: State | null = null;
const listeners = new Set<() => void>();
function load(): State {
  if (state) return state;
  if (typeof window === "undefined") return (state = seed());
  try { state = JSON.parse(localStorage.getItem(KEY) || "") as State; } catch { state = seed(); }
  return state!;
}
function set(fn: (s: State) => State) {
  state = fn(load());
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
const serverState = seed();
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => sel(load()), () => sel(serverState));
}

export const actions = {
  login: (email: string) => set((s) => ({ ...s, user: email })),
  logout: () => set((s) => ({ ...s, user: null })),
  addStudent: (st: Omit<Student, "id">) => set((s) => ({ ...s, students: [...s.students, { ...st, id: uid() }] })),
  updateStudent: (id: string, patch: Partial<Student>) => set((s) => ({ ...s, students: s.students.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
  removeStudent: (id: string) => set((s) => ({ ...s, students: s.students.filter((x) => x.id !== id) })),
  updateSettings: (patch: Partial<Settings>) => set((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
  resetDemo: () => set(() => ({ ...seed(), user: load().user })),
  /** Marks a student present today. Returns false if already marked (duplicate prevention). */
  markPresent: (st: Student, method: "Face" | "Manual"): boolean => {
    const d = today();
    const existing = load().records.find((r) => r.studentId === st.id && r.date === d);
    if (existing?.status === "Present") return false;
    const now = new Date();
    const rec: AttendanceRecord = { id: uid(), studentId: st.id, name: st.name, roll: st.roll, department: st.department, date: d,
      time: now.toTimeString().slice(0, 5), status: "Present", method };
    set((s) => ({ ...s, records: [...s.records.filter((r) => r.id !== existing?.id), rec] }));
    return true;
  },
};

export function exportCsv(rows: AttendanceRecord[]) {
  const head = ["Name", "Roll No", "Department", "Date", "Time", "Status", "Method"];
  const csv = [head, ...rows.map((r) => [r.name, r.roll, r.department, r.date, r.time, r.status, r.method])]
    .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `attendance-${today()}.csv`;
  a.click();
}

/** Today's present/absent counts; students without a record today count as absent. */
export function todaySummary(students: Student[], records: AttendanceRecord[]) {
  const d = today();
  const present = new Set(records.filter((r) => r.date === d && r.status === "Present").map((r) => r.studentId));
  const p = students.filter((s) => present.has(s.id)).length;
  return { total: students.length, present: p, absent: students.length - p, pct: students.length ? Math.round((p / students.length) * 100) : 0 };
}
