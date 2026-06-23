"use client";

import { useState, useCallback } from "react";
import { AttendanceRecord, AttendanceFormData, FilterOptions } from "@/types/attendance";
import { generateId } from "@/lib/storage";
import { SAMPLE_RECORDS } from "@/lib/sampleData";
import { calcAttendance, getCurrentYearMonth, getYearMonth } from "@/utils/attendanceCalculator";

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>(SAMPLE_RECORDS);

  const add = useCallback((data: AttendanceFormData) => {
    const now = new Date().toISOString();
    const record: AttendanceRecord = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    setRecords((prev) => [...prev, record]);
    return record;
  }, []);

  const update = useCallback((id: string, data: AttendanceFormData) => {
    let updated: AttendanceRecord | null = null;
    setRecords((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        updated = { ...r, ...data, updatedAt: new Date().toISOString() };
        return updated;
      })
    );
    return updated;
  }, []);

  const remove = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const getFiltered = useCallback(
    (filter: FilterOptions, allRecords: AttendanceRecord[]): AttendanceRecord[] => {
      return allRecords
        .filter((r) => {
          if (filter.yearMonth && getYearMonth(r.date) !== filter.yearMonth) return false;
          if (filter.onlyAbsent && !r.isAbsent) return false;
          if (filter.onlyOvertime) {
            const calc = calcAttendance(r);
            if (calc.overtimeMinutes === 0) return false;
          }
          if (filter.onlyMidnight && r.midnightMinutes === 0) return false;
          return true;
        })
        .sort((a, b) => a.date.localeCompare(b.date));
    },
    []
  );

  const currentYearMonth = getCurrentYearMonth();

  return {
    records,
    isLoaded: true,
    add,
    update,
    remove,
    getFiltered,
    currentYearMonth,
  };
}
