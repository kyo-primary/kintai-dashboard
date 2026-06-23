"use client";

import { useState, useEffect, useCallback } from "react";
import { AttendanceRecord, AttendanceFormData, FilterOptions } from "@/types/attendance";
import { loadRecords, addRecord, updateRecord, deleteRecord, generateId } from "@/lib/storage";
import { calcAttendance, getCurrentYearMonth, getYearMonth } from "@/utils/attendanceCalculator";

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setRecords(loadRecords());
    setIsLoaded(true);
  }, []);

  const add = useCallback((data: AttendanceFormData) => {
    const now = new Date().toISOString();
    const record: AttendanceRecord = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    const updated = addRecord(record);
    setRecords(updated);
    return record;
  }, []);

  const update = useCallback((id: string, data: AttendanceFormData) => {
    const existing = records.find((r) => r.id === id);
    if (!existing) return null;
    const record: AttendanceRecord = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    const updated = updateRecord(record);
    setRecords(updated);
    return record;
  }, [records]);

  const remove = useCallback((id: string) => {
    const updated = deleteRecord(id);
    setRecords(updated);
  }, []);

  const getFiltered = useCallback(
    (filter: FilterOptions): AttendanceRecord[] => {
      return records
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
    [records]
  );

  const currentYearMonth = getCurrentYearMonth();

  return {
    records,
    isLoaded,
    add,
    update,
    remove,
    getFiltered,
    currentYearMonth,
  };
}
