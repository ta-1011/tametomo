"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Savings } from "@/app/_types/savings";
import { useSavingsEdit } from "@/app/_hooks/useSavingsEdit";
import { Controller } from "react-hook-form";
import ExpenditureToggle from "@/app/_components/ui/ExpenditureToggle";
import AmountInput from "@/app/_components/ui/AmountInput";

const Calendar = dynamic(() => import("react-calendar"), {
  ssr: false,
});

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

type Props = {
  savings: Savings[];
  token: string | null;
  setSavings: React.Dispatch<React.SetStateAction<Savings[]>>;
};

const SavingsCalendar = ({ savings, token, setSavings }: Props) => {
  const [value, onChange] = useState<Value>(new Date());

  const {
    editingId,
    editControl,
    handleEditSubmit,
    handleEdit,
    onUpdate,
    closeEdit,
  } = useSavingsEdit({ token, setSavings });

  return (
    <div className="w-full mt-8 inline-flex items-center gap-4 rounded-full  px-4 py-1 tametomo-calendar">
      <Calendar
        onChange={onChange}
        value={value}
        view="month"
        maxDetail="month"
        minDetail="month"
        tileContent={({ date, view }) => {
          // 月表示以外では何も表示しない
          if (view !== "month") {
            return null;
          }

          // カレンダーの日付と一致する貯金記録を取得
          const daySavings = savings.filter((saving) => {
            const savingDate = new Date(saving.created_at);

            return (
              savingDate.getFullYear() === date.getFullYear() &&
              savingDate.getMonth() === date.getMonth() &&
              savingDate.getDate() === date.getDate()
            );
          });

          return (
            <div className="mt-1 flex flex-col gap-1">
              {daySavings.map((saving) => (
                <span
                  key={saving.id}
                  role="button"
                  tabIndex={0}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleEdit(saving);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      event.stopPropagation();
                      handleEdit(saving);
                    }
                  }}
                  className={`block cursor-pointer truncate rounded px-1 py-0.5 text-xs font-bold ${
                    saving.type === "plus"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {saving.type === "plus" ? "+" : "-"}
                  {saving.amount.toLocaleString()}円
                </span>
              ))}
            </div>
          );
        }}
      />

      {/* ポップアップの編集機能 */}
      {editingId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">貯金記録を編集</h2>

              <button
                type="button"
                onClick={closeEdit}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditSubmit(onUpdate)}>
              <Controller
                name="type"
                control={editControl}
                render={({ field }) => (
                  <ExpenditureToggle
                    type={field.value}
                    onChange={field.onChange}
                  />
                )}
              />

              <div className="mt-5 flex items-center gap-3">
                <Controller
                  name="amount"
                  control={editControl}
                  render={({ field }) => (
                    <AmountInput {...field} type="number" />
                  )}
                />

                <span>円</span>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeEdit}
                  className="rounded-lg bg-gray-100 px-5 py-3 font-bold text-gray-600 hover:bg-gray-200"
                >
                  キャンセル
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-500 px-6 py-3 font-bold text-white hover:bg-blue-600"
                >
                  保存する
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsCalendar;
