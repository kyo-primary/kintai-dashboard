import { AttendanceRecord } from "@/types/attendance";

const STORAGE_KEY = "kintai_records";

export function loadRecords(): AttendanceRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AttendanceRecord[];
  } catch {
    return [];
  }
}

export function saveRecords(records: AttendanceRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function addRecord(record: AttendanceRecord): AttendanceRecord[] {
  const records = loadRecords();
  const updated = [...records, record];
  saveRecords(updated);
  return updated;
}

export function updateRecord(record: AttendanceRecord): AttendanceRecord[] {
  const records = loadRecords();
  const updated = records.map((r) => (r.id === record.id ? record : r));
  saveRecords(updated);
  return updated;
}

export function deleteRecord(id: string): AttendanceRecord[] {
  const records = loadRecords();
  const updated = records.filter((r) => r.id !== id);
  saveRecords(updated);
  return updated;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
