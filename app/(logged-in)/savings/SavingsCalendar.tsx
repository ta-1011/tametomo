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
  // ----- state -----
  const [value, setValue] = useState<Value>(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // ----- 編集機能 -----
  const {
    editingId,
    editControl,
    handleEditSubmit,
    handleEdit,
    onUpdate,
    closeEdit,
  } = useSavingsEdit({ token, setSavings });

  // ----- 日付選択時の処理 -----
  const handleDateChange = (nextValue: Value) => {
    if (nextValue instanceof Date) {
      setValue(nextValue);
    }
  };

  // ----- 表示月更新の処理
  const handleMonthChange = (data: { activeStartDate: Date | null }) => {
    const currentData = data.activeStartDate;
    if (currentData) {
      setCurrentMonth(currentData);
    }
  };

  // ----- カレンダーの日付と一致する貯金記録を取得
  const handleTitleContent = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") {
      return null;
    }

    // その日の貯金記録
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
        {daySavings.map((saving) => {
          return (
            <span
              key={saving.id}
              role="button"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(saving);
              }}
              className={saving.type === "plus" ? "bg-blue-100" : "bg-red-100"}
            >
              {saving.type === "plus" ? "+" : "-"}
              {saving.amount}円
            </span>
          );
        })}
      </div>
    );
  };

  // ----- 表示中の月の貯金額を計算 -----
  const currentMonthAmount = savings.reduce((total, saving) => {
    const savingDate = new Date(saving.created_at);

    if (
      savingDate.getFullYear() !== currentMonth.getFullYear() ||
      savingDate.getMonth() !== currentMonth.getMonth()
    ) {
      return total;
    }

    return saving.type === "plus"
      ? total + saving.amount
      : total - saving.amount;
  }, 0);

  return (
    <>
      <div className="mt-16">
        <h2 className="text-xl font-bold">貯金の記録</h2>
      </div>

      <div className="mt-5 rounded-xl bg-blue-50 p-4 mb-3">
        <p className="text-sm text-gray-500">
          {currentMonth.getFullYear()}年{currentMonth.getMonth() + 1}
          月の総貯金額
        </p>
        <p className="mt-1 text-2xl font-bold ">
          {currentMonthAmount > 0 ? "+" : "-"}
          {currentMonthAmount.toLocaleString()}円
        </p>
      </div>

      {/* ----- 各月の貯金額の表示 ----- */}
      <div className="w-full items-center gap-4 rounded-full py-1 tametomo-calendar">
        <Calendar
          onChange={handleDateChange}
          onActiveStartDateChange={handleMonthChange}
          value={value}
          view="month"
          maxDetail="month"
          minDetail="month"
          tileContent={handleTitleContent}
        />

        {/* ----- モーダルの編集機能 ----- */}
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
    </>
  );
};

export default SavingsCalendar;
