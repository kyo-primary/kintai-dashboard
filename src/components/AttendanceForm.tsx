"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AttendanceFormData, AttendanceRecord } from "@/types/attendance";

const schema = z.object({
  date: z.string().min(1, "日付は必須です"),
  startTime: z.string(),
  endTime: z.string(),
  breakMinutes: z.number().min(0, "0以上を入力してください").max(480),
  isAbsent: z.boolean(),
  earlyLeaveMinutes: z.number().min(0).max(480),
  midnightMinutes: z.number().min(0).max(480),
  memo: z.string().max(200, "200文字以内で入力してください"),
});

type FormSchema = z.infer<typeof schema>;

interface Props {
  onSubmit: (data: AttendanceFormData) => void;
  onCancel?: () => void;
  editTarget?: AttendanceRecord | null;
  defaultDate?: string;
}

export default function AttendanceForm({
  onSubmit,
  onCancel,
  editTarget,
  defaultDate,
}: Props) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: defaultDate ?? new Date().toISOString().slice(0, 10),
      startTime: "09:00",
      endTime: "18:00",
      breakMinutes: 60,
      isAbsent: false,
      earlyLeaveMinutes: 0,
      midnightMinutes: 0,
      memo: "",
    },
  });

  const isAbsent = watch("isAbsent");

  useEffect(() => {
    if (editTarget) {
      reset({
        date: editTarget.date,
        startTime: editTarget.startTime,
        endTime: editTarget.endTime,
        breakMinutes: editTarget.breakMinutes,
        isAbsent: editTarget.isAbsent,
        earlyLeaveMinutes: editTarget.earlyLeaveMinutes,
        midnightMinutes: editTarget.midnightMinutes,
        memo: editTarget.memo,
      });
    }
  }, [editTarget, reset]);

  const handleFormSubmit = (data: FormSchema) => {
    if (!data.isAbsent && (!data.startTime || !data.endTime)) {
      setError("startTime", { message: "出勤・退勤時刻を入力してください" });
      return;
    }
    onSubmit(data as AttendanceFormData);
    if (!editTarget) {
      reset({
        date: defaultDate ?? new Date().toISOString().slice(0, 10),
        startTime: "09:00",
        endTime: "18:00",
        breakMinutes: 60,
        isAbsent: false,
        earlyLeaveMinutes: 0,
        midnightMinutes: 0,
        memo: "",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="bg-white rounded-lg border border-gray-200 p-6 space-y-5"
    >
      <h2 className="text-lg font-semibold text-gray-800">
        {editTarget ? "勤怠データ編集" : "勤怠データ登録"}
      </h2>

      {/* 日付 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            日付 <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            {...register("date")}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.date && (
            <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>
          )}
        </div>

        {/* 欠勤フラグ */}
        <div className="flex items-center gap-2 mt-6">
          <input
            type="checkbox"
            id="isAbsent"
            {...register("isAbsent")}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label htmlFor="isAbsent" className="text-sm text-gray-700">
            欠勤
          </label>
        </div>
      </div>

      {/* 出退勤時刻 */}
      {!isAbsent && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              出勤時刻
            </label>
            <input
              type="time"
              {...register("startTime")}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.startTime && (
              <p className="text-xs text-red-500 mt-1">
                {errors.startTime.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              退勤時刻
            </label>
            <input
              type="time"
              {...register("endTime")}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              休憩時間（分）
            </label>
            <input
              type="number"
              {...register("breakMinutes", { valueAsNumber: true })}
              min={0}
              max={480}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.breakMinutes && (
              <p className="text-xs text-red-500 mt-1">
                {errors.breakMinutes.message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 早退・深夜 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            早退時間（分）
          </label>
          <input
            type="number"
            {...register("earlyLeaveMinutes", { valueAsNumber: true })}
            min={0}
            max={480}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            深夜労働時間（分）
          </label>
          <input
            type="number"
            {...register("midnightMinutes", { valueAsNumber: true })}
            min={0}
            max={480}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* メモ */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          メモ
        </label>
        <textarea
          {...register("memo")}
          rows={2}
          placeholder="備考・特記事項など"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
        {errors.memo && (
          <p className="text-xs text-red-500 mt-1">{errors.memo.message}</p>
        )}
      </div>

      {/* ボタン */}
      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {editTarget ? "更新" : "登録"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 bg-white text-gray-700 text-sm font-medium rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
