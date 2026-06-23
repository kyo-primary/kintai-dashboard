"use client";

import { FilterOptions } from "@/types/attendance";
import { formatYearMonth } from "@/utils/attendanceCalculator";

interface Props {
  filter: FilterOptions;
  onChange: (filter: FilterOptions) => void;
  availableMonths: string[];
}

export default function FilterPanel({ filter, onChange, availableMonths }: Props) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">フィルタ</h3>
      <div className="flex flex-wrap gap-4 items-end">
        {/* 月別 */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            対象月
          </label>
          <select
            value={filter.yearMonth}
            onChange={(e) => onChange({ ...filter, yearMonth: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全期間</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                {formatYearMonth(ym)}
              </option>
            ))}
          </select>
        </div>

        {/* チェックボックスフィルタ */}
        <div className="flex flex-wrap gap-4">
          {[
            { key: "onlyAbsent" as const, label: "欠勤あり" },
            { key: "onlyOvertime" as const, label: "残業あり" },
            { key: "onlyMidnight" as const, label: "深夜労働あり" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={filter[key]}
                onChange={(e) => onChange({ ...filter, [key]: e.target.checked })}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>

        {/* リセット */}
        <button
          type="button"
          onClick={() =>
            onChange({ yearMonth: "", onlyAbsent: false, onlyOvertime: false, onlyMidnight: false })
          }
          className="text-xs text-blue-600 hover:underline"
        >
          リセット
        </button>
      </div>
    </div>
  );
}
