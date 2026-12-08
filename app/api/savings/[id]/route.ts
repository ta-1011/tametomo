import { prisma } from "@/app/_libs/prisma";
import { supabase } from "@/app/_libs/supabase";
import { NextRequest, NextResponse } from "next/server";

// ----- ログイン情報の確認 -----
const getUser = async (request: NextRequest) => {
  const token = request.headers.get("Authorization") ?? "";
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return data.user;
};

// ----- 貯金データの更新 -----
export const PATCH = async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await getUser(request);

  if (!user) {
    return NextResponse.json(
      { message: "ログインしてください。" },
      { status: 401 }
    );
  }

  try {
    // URLからIDを取得
    const { id } = await params;

    // リクエストから更新内容を取得
    const body = await request.json();
    const { type, amount } = body;

    // 入力値の確認
    if (
      (type !== "plus" && type !== "minus") ||
      !Number.isInteger(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        { message: "入力内容が正しくありません。" },
        { status: 400 }
      );
    }

    // PrismaのUserを取得
    const dbUser = await prisma.user.findUnique({
      where: {
        supabase_id: user.id,
      },
    });

    if (!dbUser) {
      return NextResponse.json(
        { message: "ユーザーが見つかりません。" },
        { status: 404 }
      );
    }

    // 自分の貯金記録か確認 (1.貯金記録のID、2.その貯金記録に紐づく貯金目標のユーザーID の2つの条件で一致する場合に更新)
    const saving = await prisma.savings.findFirst({
      where: {
        id: Number(id),
        savingsGoal: {
          user_id: dbUser.id,
        },
      },
    });

    if (!saving) {
      return NextResponse.json(
        { message: "貯金記録が見つかりません。" },
        { status: 404 }
      );
    }

    // DBを更新
    const updatedSaving = await prisma.savings.update({
      where: {
        id: Number(id),
      },
      data: {
        type,
        amount,
      },
    });

    return NextResponse.json({ savings: updatedSaving }, { status: 200 });
  } catch (error) {
    console.log("PATCH APIエラー:", error);

    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
  }
};
