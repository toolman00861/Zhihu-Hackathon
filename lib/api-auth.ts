import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  generateVisitorId,
  isValidVisitorId,
  StoreError,
  VISITOR_COOKIE_NAME,
} from "./round-store";

export async function getOrCreateVisitorSession(): Promise<{
  visitorId: string;
  isNew: boolean;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  if (isValidVisitorId(existing)) {
    return { visitorId: existing, isNew: false };
  }
  return { visitorId: generateVisitorId(), isNew: true };
}

export function attachVisitorCookie(
  res: NextResponse,
  visitorId: string,
  isNew: boolean
): NextResponse {
  if (isNew) {
    res.cookies.set({
      name: VISITOR_COOKIE_NAME,
      value: visitorId,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

export function handleStoreError(err: unknown): NextResponse {
  if (err instanceof StoreError) {
    return NextResponse.json(
      { ok: false, code: err.code, message: err.message },
      { status: err.httpStatus }
    );
  }
  console.error("[crossveil-store-error]", err);
  return NextResponse.json(
    {
      ok: false,
      code: "INTERNAL_STORE_ERROR",
      message: "服务端持久化处理异常，请核查数据库连接或稍后刷新对账（请勿盲目重复提交）。",
    },
    { status: 500 }
  );
}
