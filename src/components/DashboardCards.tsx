"use client";

import { MonthlySummary } from "@/types/attendance";
import { formatMinutesLabel, formatYearMonth } from "@/utils/attendanceCalculator";

interface Props {
  summary: MonthlySummary;
}

interface CardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: "blue" | "red" | "orange" | "yellow" | "purple";
}

function Card({ label, value, sub, accent = "blue" }: CardProps) {
  const accentMap = {
    blue: "border-l-blue-500 bg-blue-50",
    red: "border-l-red-500 bg-red-50",
    orange: "border-l-orange-500 bg-orange-50",
    yellow: "border-l-yellow-500 bg-yellow-50",
    purple: "border-l-purple-500 bg-purple-50",
  };
  const textMap = {
    blue: "text-blue-700",
    red: "text-red-700",
    orange: "text-orange-700",
    yellow: "text-yellow-700",
    purple: "text-purple-700",
  };

  return (
    <div
      className={`rounded-lg border border-gray-200 border-l-4 p-5 ${accentMap[accent]}`}
    >
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${textMap[accent]}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function DashboardCards({ summary }: Props) {
  return (
    <div>
      <h2 className="text-base font-semibold text-gray-700 mb-3">
        {formatYearMonth(`${summary.year}-${String(summary.month).padStart(2, "0")}`)} サマリー
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card
          label="出勤日数"
          value={`${summary.workDays}日`}
          accent="blue"
        />
        <Card
          label="欠勤日数"
          value={`${summary.absentDays}日`}
          accent="red"
        />
        <Card
          label="総労働時間"
          value={formatMinutesLabel(summary.totalWorkMinutes)}
          accent="blue"
        />
        <Card
          label="残業時間"
          value={formatMinutesLabel(summary.totalOvertimeMinutes)}
          sub="所定8h超"
          accent="orange"
        />
        <Card
          label="みなし超過"
          value={
            summary.deemedOvertimeExcessMinutes > 0
              ? formatMinutesLabel(summary.deemedOvertimeExcessMinutes)
              : "なし"
          }
          sub="月45h超"
          accent={summary.deemedOvertimeExcessMinutes > 0 ? "purple" : "blue"}
        />
      </div>
    </div>
  );
}
