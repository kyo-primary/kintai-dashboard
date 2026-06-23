"use client";

import { useState, useMemo } from "react";
import { useAttendance } from "@/hooks/useAttendance";
import { AttendanceRecord, AttendanceFormData, FilterOptions } from "@/types/attendance";
import { calcMonthlySummary, getCurrentYearMonth, getYearMonth } from "@/utils/attendanceCalculator";
import DashboardCards from "@/components/DashboardCards";
import AttendanceForm from "@/components/AttendanceForm";
import AttendanceTable from "@/components/AttendanceTable";
import MonthlySummary from "@/components/MonthlySummary";
import FilterPanel from "@/components/FilterPanel";

type Tab = "dashboard" | "register" | "list" | "summary";

export default function Home() {
  const { records, isLoaded, add, update, remove, getFiltered, currentYearMonth } =
    useAttendance();

  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [editTarget, setEditTarget] = useState<AttendanceRecord | null>(null);
  const [filter, setFilter] = useState<FilterOptions>({
    yearMonth: currentYearMonth,
    onlyAbsent: false,
    onlyOvertime: false,
    onlyMidnight: false,
  });

  const availableMonths = useMemo(() => {
    const months = new Set(records.map((r) => getYearMonth(r.date)));
    return Array.from(months).sort().reverse();
  }, [records]);

  const [y, m] = (filter.yearMonth || currentYearMonth).split("-").map(Number);
  const summary = useMemo(
    () => calcMonthlySummary(records, y, m),
    [records, y, m]
  );

  const filteredRecords = useMemo(
    () => getFiltered(filter),
    [getFiltered, filter]
  );

  const handleAdd = (data: AttendanceFormData) => {
    add(data);
    setActiveTab("list");
  };

  const handleUpdate = (data: AttendanceFormData) => {
    if (!editTarget) return;
    update(editTarget.id, data);
    setEditTarget(null);
    setActiveTab("list");
  };

  const handleEdit = (record: AttendanceRecord) => {
    setEditTarget(record);
    setActiveTab("register");
  };

  const handleCancelEdit = () => {
    setEditTarget(null);
    setActiveTab("list");
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "dashboard", label: "ダッシュボード" },
    { id: "register", label: editTarget ? "編集" : "登録" },
    { id: "list", label: "一覧" },
    { id: "summary", label: "月次集計" },
  ];

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="text-gray-400 text-sm">読み込み中...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">勤</span>
              </div>
              <h1 className="text-sm font-semibold text-gray-800 tracking-tight">
                勤怠管理ダッシュボード
              </h1>
            </div>
            <span className="text-xs text-gray-400">
              {records.length} 件登録済み
            </span>
          </div>

          {/* Tab nav */}
          <nav className="flex gap-0 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id !== "register") setEditTarget(null);
                  setActiveTab(tab.id);
                }}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        {/* ダッシュボード */}
        {activeTab === "dashboard" && (
          <div className="space-y-5">
            <DashboardCards summary={summary} />

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-800 mb-3">
                クイックアクション
              </h2>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setEditTarget(null);
                    setActiveTab("register");
                  }}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
                >
                  勤怠を登録する
                </button>
                <button
                  onClick={() => setActiveTab("list")}
                  className="px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  一覧を見る
                </button>
                <button
                  onClick={() => setActiveTab("summary")}
                  className="px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  月次集計
                </button>
              </div>
            </div>

            {/* 直近5件 */}
            {records.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-800 mb-3">
                  直近の登録データ
                </h2>
                <div className="space-y-2">
                  {[...records]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .slice(0, 5)
                    .map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                      >
                        <span className="text-sm text-gray-700">{r.date}</span>
                        <span className="text-sm text-gray-500">
                          {r.isAbsent
                            ? "欠勤"
                            : `${r.startTime} 〜 ${r.endTime}`}
                        </span>
                        <button
                          onClick={() => handleEdit(r)}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          編集
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {records.length === 0 && (
              <div className="bg-white rounded-lg border border-dashed border-gray-300 p-10 text-center">
                <p className="text-gray-400 text-sm">
                  まだデータがありません。勤怠を登録してみましょう。
                </p>
                <button
                  onClick={() => setActiveTab("register")}
                  className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                >
                  最初のデータを登録
                </button>
              </div>
            )}
          </div>
        )}

        {/* 登録・編集フォーム */}
        {activeTab === "register" && (
          <AttendanceForm
            onSubmit={editTarget ? handleUpdate : handleAdd}
            onCancel={editTarget ? handleCancelEdit : undefined}
            editTarget={editTarget}
            defaultDate={new Date().toISOString().slice(0, 10)}
          />
        )}

        {/* 一覧 */}
        {activeTab === "list" && (
          <div className="space-y-4">
            <FilterPanel
              filter={filter}
              onChange={setFilter}
              availableMonths={availableMonths}
            />
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {filteredRecords.length} 件表示
              </p>
              <button
                onClick={() => {
                  setEditTarget(null);
                  setActiveTab("register");
                }}
                className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                新規登録
              </button>
            </div>
            <AttendanceTable
              records={filteredRecords}
              onEdit={handleEdit}
              onDelete={remove}
            />
          </div>
        )}

        {/* 月次集計 */}
        {activeTab === "summary" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700">対象月：</label>
              <select
                value={filter.yearMonth || currentYearMonth}
                onChange={(e) =>
                  setFilter((f) => ({ ...f, yearMonth: e.target.value }))
                }
                className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableMonths.length === 0 && (
                  <option value={currentYearMonth}>{currentYearMonth}</option>
                )}
                {availableMonths.map((ym) => (
                  <option key={ym} value={ym}>
                    {ym}
                  </option>
                ))}
              </select>
            </div>
            <MonthlySummary summary={summary} />
            <DashboardCards summary={summary} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 text-xs text-gray-400 text-center">
          データはブラウザのlocalStorageに保存されます
        </div>
      </footer>
    </div>
  );
}
