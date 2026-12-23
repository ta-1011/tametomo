"use client";

import { useEffect, useState } from "react";
import { Savings, SavingsForm } from "../_types/savings";
import { supabase } from "../_libs/supabase";

export const useSavings = () => {
  // DBから取得した貯金額
  const [savings, setSavings] = useState<Savings[]>([]);
  // 認証用のtoken
  const [token, setToken] = useState<string | null>(null);

  // DBから貯金記録を取得
  useEffect(() => {
    const fetchSavings = async () => {
      const result = await supabase.auth.getSession();
      const session = await result.data.session;

      if (!session) {
        return;
      }

      setToken(session?.access_token || null);

      const res = await fetch("/api/savings", {
        method: "GET",
        headers: {
          Authorization: session.access_token,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }
      setSavings(data.savings);
    };

    fetchSavings();
  }, []);

  return { savings, setSavings, token };
};
