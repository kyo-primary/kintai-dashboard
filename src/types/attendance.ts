export type AttendanceStatus = "normal" | "absent" | "early_leave" | "late";

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  breakMinutes: number;
  isAbsent: boolean;
  earlyLeaveMinutes: number;
  midnightMinutes: number;
  memo: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceFormData {
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  isAbsent: boolean;
  earlyLeaveMinutes: number;
  midnightMinutes: number;
  memo: string;
}

export interface AttendanceCalculated extends AttendanceRecord {
  workMinutes: number;
  overtimeMinutes: number;
  status: AttendanceStatus;
}

export interface MonthlySummary {
  year: number;
  month: number;
  workDays: number;
  absentDays: number;
  totalWorkMinutes: number;
  totalOvertimeMinutes: number;
  totalMidnightMinutes: number;
  totalEarlyLeaveMinutes: number;
  deemedOvertimeExcessMinutes: number;
}

export interface FilterOptions {
  yearMonth: string; // YYYY-MM
  onlyAbsent: boolean;
  onlyOvertime: boolean;
  onlyMidnight: boolean;
}

// みなし残業の基準時間（分）= 45時間/月
export const DEEMED_OVERTIME_THRESHOLD_MINUTES = 45 * 60;

// 所定労働時間（分）= 8時間
export const PRESCRIBED_WORK_MINUTES = 8 * 60;

// 深夜時間帯 22:00〜翌5:00
export const MIDNIGHT_START_HOUR = 22;
export const MIDNIGHT_END_HOUR = 5;
