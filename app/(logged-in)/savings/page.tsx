"use client";

import ExpenditureToggle from "@/app/_components/ui/ExpenditureToggle";
import AmountInput from "@/app/_components/ui/AmountInput";
import { SavingsForm } from "@/app/_types/savings";
import { useForm, Controller } from "react-hook-form";
import { useSavings } from "@/app/_hooks/useSavings";
import { useSavingsEdit } from "@/app/_hooks/useSavingsEdit";

const SavingsPage = () => {
  // RHFを用いて定義
  const { handleSubmit, register, reset, control } = useForm<SavingsForm>({
    defaultValues: {
      type: "plus",
      amount: "",
    },
  });

  // DBから貯金記録を取得する処理の共通化
  const { savings, setSavings, token } = useSavings();

  // 編集に必要なstate
  const {
    editingId,
    editControl,
    handleEditSubmit,
    handleEdit,
    onUpdate,
    closeEdit,
  } = useSavingsEdit({ token, setSavings });

  // ----- 現在の貯金額を計算 -----
  const currentAmount = savings.reduce((total, saving) => {
    if (saving.type === "plus") {
      return total + saving.amount;
    } else {
      return total - saving.amount;
    }
  }, 0);

  // ----- フォーム送信時の処理 -----
  const onSubmit = async (data: SavingsForm) => {
    const value = Number(data.amount);

    if (!token) {
      alert("ログインしてください。");
      return;
    }

    const res = await fetch("/api/savings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ type: data.type, amount: value }),
    });

    const result = await res.json();

    setSavings((prevSavings) => [...prevSavings, result.savings]);

    reset();
  };

  return (
    <>
      <div className="flex">
        <img src="/icons/bank.svg" alt="" />
        <h1 className="ml-2 text-4xl font-bold">貯金をする</h1>
      </div>

      {/* ----- 上部の貯金入力フォーム ----- */}
      <div className="mt-16">
        <div>
          <h2>貯金の記録</h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="type"
            control={control}
            render={(props) => (
              <ExpenditureToggle
                type={props.field.value}
                onChange={props.field.onChange}
              />
            )}
          />

          <div className="flex items-center gap-3">
            <AmountInput
              type="number"
              {...register("amount", {
                required: "貯金額を入力してください。",
              })}
              placeholder="貯金額を入力"
            />
            <span className="font-bold">円</span>
            <button
              type="submit"
              className="rounded-md bg-blue-500 px-6 py-3 font-bold text-white hover:bg-blue-600"
            >
              記録する
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 inline-flex items-center gap-4 rounded-full bg-blue-50 px-4 py-1">
        <button>{"<"}</button>
        <span>2026-09</span>
        <button>{">"}</button>
      </div>
      <div>{currentAmount.toLocaleString()}</div>

      {/* ----- 編集用の記述 ----- */}
      {savings.map((saving) => {
        return (
          <div key={saving.id} className="flex">
            {editingId === saving.id ? (
              <>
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
                <Controller
                  name="amount"
                  control={editControl}
                  render={({ field }) => <AmountInput {...field} />}
                />
                <button type="button" onClick={handleEditSubmit(onUpdate)}>
                  保存
                </button>

                <button type="button" onClick={closeEdit}>
                  閉じる
                </button>
              </>
            ) : (
              <div>
                {saving.type === "plus" ? "+" : "-"}
                {saving.amount.toLocaleString()}円
                <button
                  type="button"
                  onClick={() => {
                    handleEdit(saving);
                  }}
                >
                  編集
                </button>
              </div>
            )}
          </div>
        );
      })}

      <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 p-6">
        {/* ここに折れ線グラフを配置 */}
      </div>
    </>
  );
};

export default SavingsPage;
