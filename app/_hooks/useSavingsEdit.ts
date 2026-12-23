"use client";

import { useState, Dispatch, SetStateAction } from "react";
import { Savings, SavingsForm } from "../_types/savings";
import { useForm } from "react-hook-form";

type Props = {
  // Supabaseのログイン認証情報
  token: string | null;
  // 貯金記録一覧を更新する関数
  setSavings: Dispatch<SetStateAction<Savings[]>>;
};

export const useSavingsEdit = ({ token, setSavings }: Props) => {
  // 編集用のstate
  const [editingId, setEditingId] = useState<number | null>(null);

  // 編集フォーム専用
  const {
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    control: editControl,
  } = useForm<SavingsForm>({
    defaultValues: {
      type: "plus",
      amount: "",
    },
  });

  // 編集ボタンを押したとき
  const handleEdit = (saving: Savings) => {
    setEditingId(saving.id);

    resetEdit({
      type: saving.type,
      amount: String(saving.amount),
    });
  };

  // 編集を閉じる
  const closeEdit = () => {
    setEditingId(null);
    resetEdit();
  };

  // 編集内容を保存する
  const onUpdate = async (data: SavingsForm) => {
    if (!token || editingId === null) {
      alert("ログインしてください。");
      return;
    }

    const res = await fetch(`/api/savings/${editingId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({
        type: data.type,
        amount: Number(data.amount),
      }),
    });

    const result: { savings: Savings; message?: string } = await res.json();

    if (!res.ok) {
      alert(result.message || "更新に失敗しました。");
      return;
    }

    // 画面の貯金記録も更新する
    setSavings((prevSavings) =>
      prevSavings.map((saving) =>
        saving.id === editingId ? result.savings : saving
      )
    );

    closeEdit();
  };

  return {
    editingId,
    handleEdit,
    editControl,
    handleEditSubmit,
    closeEdit,
    onUpdate,
  };
};
