"use client";

import { MonthlySummary as MonthlySummaryType } from "@/types/attendance";
import { formatMinutesLabel, formatYearMonth, minutesToHHMM } from "@/utils/attendanceCalculator";
import { DEEMED_OVERTIME_THRESHOLD_MINUTES } from "@/types/attendance";

interface Props {
  summary: MonthlySummaryType;
}

interface RowProps {
  label: string;
  value: string;
  highlight?: boolean;
  note?: string;
}

function Row({ label, value, highlight, note }: RowProps) {
  return (
    <tr className="border-b border-gray-100 last:border-0">
      <td className="py-3 pr-4 text-sm text-gray-600 w-40">{label}</td>
      <td className={`py-3 text-sm font-semibold ${highlight ? "text-purple-700" : "text-gray-800"}`}>
        {value}
      </td>
      {note && <td className="py-3 pl-4 text-xs text-gray-400">{note}</td>}
    </tr>
  );
}

export default function MonthlySummary({ summary }: Props) {
  const yearMonthStr = `${summary.year}-${String(summary.month).padStart(2, "0")}`;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-base font-semibold text-gray-800 mb-4">
        {formatYearMonth(yearMonthStr)} 月次集計
      </h2>
      <table className="w-full">
        <tbody>
          <Row label="出勤日数" value={`${summary.workDays} 日`} />
          <Row label="欠勤日数" value={`${summary.absentDays} 日`} />
          <Row
            label="総労働時間"
            value={`${minutesToHHMM(summary.totalWorkMinutes)}（${formatMinutesLabel(summary.totalWorkMinutes)}）`}
          />
          <Row
            label="残業時間合計"
            value={formatMinutesLabel(summary.totalOvertimeMinutes)}
            note="所定8時間超"
          />
          <Row
            label="深夜労働時間"
            value={
              summary.totalMidnightMinutes > 0
                ? formatMinutesLabel(summary.totalMidnightMinutes)
                : "なし"
            }
          />
          <Row
            label="早退時間合計"
            value={
              summary.totalEarlyLeaveMinutes > 0
                ? formatMinutesLabel(summary.totalEarlyLeaveMinutes)
                : "なし"
            }
          />
          <Row
            label="みなし残業超過"
            value={
              summary.deemedOvertimeExcessMinutes > 0
                ? formatMinutesLabel(summary.deemedOvertimeExcessMinutes)
                : "超過なし"
            }
            highlight={summary.deemedOvertimeExcessMinutes > 0}
            note={`基準: ${DEEMED_OVERTIME_THRESHOLD_MINUTES / 60}h/月`}
          />
        </tbody>
      </table>

      {/* みなし残業ゲージ */}
      <div className="mt-5">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>みなし残業消化率</span>
          <span>
            {Math.min(
              100,
              Math.round(
                (summary.totalOvertimeMinutes / DEEMED_OVERTIME_THRESHOLD_MINUTES) * 100
              )
            )}
            %（基準45h）
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all ${
              summary.totalOvertimeMinutes >= DEEMED_OVERTIME_THRESHOLD_MINUTES
                ? "bg-purple-500"
                : "bg-orange-400"
            }`}
            style={{
              width: `${Math.min(
                100,
                (summary.totalOvertimeMinutes / DEEMED_OVERTIME_THRESHOLD_MINUTES) * 100
              )}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
