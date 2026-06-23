"use client";

import { AttendanceRecord } from "@/types/attendance";
import {
  calcAttendance,
  minutesToHHMM,
  statusLabel,
  statusColor,
} from "@/utils/attendanceCalculator";

interface Props {
  records: AttendanceRecord[];
  onEdit: (record: AttendanceRecord) => void;
  onDelete: (id: string) => void;
}

export default function AttendanceTable({ records, onEdit, onDelete }: Props) {
  if (records.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-400 text-sm">
        表示するデータがありません
      </div>
    );
  }

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                日付
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                出勤
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                退勤
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                労働時間
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                残業
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                深夜
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                ステータス
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-600 whitespace-nowrap">
                メモ
              </th>
              <th className="px-4 py-3 text-center font-medium text-gray-600 whitespace-nowrap">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((record) => {
              const calc = calcAttendance(record);
              const dateObj = new Date(record.date + "T00:00:00");
              const dayOfWeek = ["日", "月", "火", "水", "木", "金", "土"][dateObj.getDay()];
              const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

              return (
                <tr
                  key={record.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    isWeekend ? "bg-blue-50/30" : ""
                  }`}
                >
                  <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-800">
                    {record.date.slice(5)}{" "}
                    <span
                      className={
                        dateObj.getDay() === 0
                          ? "text-red-500"
                          : dateObj.getDay() === 6
                          ? "text-blue-500"
                          : "text-gray-400"
                      }
                    >
                      ({dayOfWeek})
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {record.isAbsent ? "—" : record.startTime || "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {record.isAbsent ? "—" : record.endTime || "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {record.isAbsent ? "—" : minutesToHHMM(calc.workMinutes)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {calc.overtimeMinutes > 0 ? (
                      <span className="text-orange-600 font-medium">
                        {minutesToHHMM(calc.overtimeMinutes)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {record.midnightMinutes > 0 ? (
                      <span className="text-purple-600 font-medium">
                        {minutesToHHMM(record.midnightMinutes)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColor(
                        calc.status
                      )}`}
                    >
                      {statusLabel(calc.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 max-w-[140px] truncate">
                    {record.memo || ""}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => onEdit(record)}
                        className="text-xs px-2.5 py-1 text-blue-600 border border-blue-200 rounded hover:bg-blue-50 transition-colors"
                      >
                        編集
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`${record.date} のデータを削除しますか？`)) {
                            onDelete(record.id);
                          }
                        }}
                        className="text-xs px-2.5 py-1 text-red-600 border border-red-200 rounded hover:bg-red-50 transition-colors"
                      >
                        削除
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
