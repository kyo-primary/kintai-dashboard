import {
  AttendanceRecord,
  AttendanceCalculated,
  AttendanceStatus,
  MonthlySummary,
  DEEMED_OVERTIME_THRESHOLD_MINUTES,
  PRESCRIBED_WORK_MINUTES,
} from "@/types/attendance";

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToHHMM(minutes: number): string {
  if (minutes < 0) return "0:00";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}

export function formatMinutesLabel(minutes: number): string {
  const h = Math.floor(Math.abs(minutes) / 60);
  const m = Math.abs(minutes) % 60;
  const sign = minutes < 0 ? "-" : "";
  return `${sign}${h}時間${m > 0 ? `${m}分` : ""}`;
}

export function calcWorkMinutes(record: AttendanceRecord): number {
  if (record.isAbsent) return 0;
  if (!record.startTime || !record.endTime) return 0;

  const start = timeToMinutes(record.startTime);
  let end = timeToMinutes(record.endTime);

  // 翌日になる場合（退勤が出勤より小さい場合）
  if (end < start) end += 24 * 60;

  const work = end - start - record.breakMinutes;
  return Math.max(0, work);
}

export function calcOvertimeMinutes(workMinutes: number): number {
  return Math.max(0, workMinutes - PRESCRIBED_WORK_MINUTES);
}

export function calcStatus(record: AttendanceRecord): AttendanceStatus {
  if (record.isAbsent) return "absent";
  if (record.earlyLeaveMinutes > 0) return "early_leave";
  const workMinutes = calcWorkMinutes(record);
  if (workMinutes < PRESCRIBED_WORK_MINUTES && !record.isAbsent) {
    // 実際の遅刻判定は省略。早退で代替
    return "normal";
  }
  return "normal";
}

export function calcAttendance(record: AttendanceRecord): AttendanceCalculated {
  const workMinutes = calcWorkMinutes(record);
  const overtimeMinutes = calcOvertimeMinutes(workMinutes);
  const status = calcStatus(record);

  return {
    ...record,
    workMinutes,
    overtimeMinutes,
    status,
  };
}

export function calcMonthlySummary(
  records: AttendanceRecord[],
  year: number,
  month: number
): MonthlySummary {
  const filtered = records.filter((r) => {
    const [y, m] = r.date.split("-").map(Number);
    return y === year && m === month;
  });

  const calculated = filtered.map(calcAttendance);

  const workDays = filtered.filter((r) => !r.isAbsent).length;
  const absentDays = filtered.filter((r) => r.isAbsent).length;
  const totalWorkMinutes = calculated.reduce((s, r) => s + r.workMinutes, 0);
  const totalOvertimeMinutes = calculated.reduce(
    (s, r) => s + r.overtimeMinutes,
    0
  );
  const totalMidnightMinutes = filtered.reduce(
    (s, r) => s + r.midnightMinutes,
    0
  );
  const totalEarlyLeaveMinutes = filtered.reduce(
    (s, r) => s + r.earlyLeaveMinutes,
    0
  );
  const deemedOvertimeExcessMinutes = Math.max(
    0,
    totalOvertimeMinutes - DEEMED_OVERTIME_THRESHOLD_MINUTES
  );

  return {
    year,
    month,
    workDays,
    absentDays,
    totalWorkMinutes,
    totalOvertimeMinutes,
    totalMidnightMinutes,
    totalEarlyLeaveMinutes,
    deemedOvertimeExcessMinutes,
  };
}

export function getYearMonth(date: string): string {
  return date.slice(0, 7); // YYYY-MM
}

export function getCurrentYearMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function formatYearMonth(yearMonth: string): string {
  const [y, m] = yearMonth.split("-");
  return `${y}年${Number(m)}月`;
}

export function statusLabel(status: AttendanceStatus): string {
  const map: Record<AttendanceStatus, string> = {
    normal: "通常",
    absent: "欠勤",
    early_leave: "早退",
    late: "遅刻",
  };
  return map[status];
}

export function statusColor(status: AttendanceStatus): string {
  const map: Record<AttendanceStatus, string> = {
    normal: "text-green-700 bg-green-50",
    absent: "text-red-700 bg-red-50",
    early_leave: "text-yellow-700 bg-yellow-50",
    late: "text-orange-700 bg-orange-50",
  };
  return map[status];
}
