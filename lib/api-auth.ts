import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  generateVisitorId,
  isValidVisitorId,
  StoreError,
  VISITOR_COOKIE_NAME,
} from "./round-store";

export const VISITOR_HEADER_NAME = "x-cv-visitor-token";

function tokenFrom(value: string | null | undefined): string | null {
  return isValidVisitorId(value) ? value : null;
}

function requestIsHttps(request?: Request): boolean {
  if (!request) return false;
  const forwarded =
    request.headers.get("x-forwarded-proto") ?? request.headers.get("x-forwarded-protocol");
  if (forwarded) {
    return forwarded.split(",")[0].trim().toLowerCase() === "https";
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export async function getOrCreateVisitorSession(
  request?: Request,
  explicitToken?: string | null
): Promise<{ visitorId: string; setCookie: boolean }> {
  const cookieStore = await cookies();
  const fromCookie = tokenFrom(cookieStore.get(VISITOR_COOKIE_NAME)?.value);
  if (fromCookie) return { visitorId: fromCookie, setCookie: false };

  const fromBody = tokenFrom(explicitToken);
  const fromHeader = tokenFrom(request?.headers.get(VISITOR_HEADER_NAME));
  const carried = fromBody ?? fromHeader;
  if (carried) return { visitorId: carried, setCookie: true };
  return { visitorId: generateVisitorId(), setCookie: true };
}

export function attachVisitorCookie(
  res: NextResponse,
  visitorId: string,
  setCookie: boolean,
  request?: Request
): NextResponse {
  res.headers.set("Cache-Control", "private, no-store");
  if (setCookie) {
    res.cookies.set({
      name: VISITOR_COOKIE_NAME,
      value: visitorId,
      httpOnly: true,
      sameSite: "lax",
      secure: requestIsHttps(request),
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

export function handleStoreError(err: unknown): NextResponse {
  const res =
    err instanceof StoreError
      ? NextResponse.json(
          { ok: false, code: err.code, message: err.message },
          { status: err.httpStatus }
        )
      : NextResponse.json(
          {
            ok: false,
            code: "INTERNAL_STORE_ERROR",
            message: "服务端持久化处理异常，请核查数据库连接或稍后刷新对账（请勿盲目重复提交）。",
          },
          { status: 500 }
        );
  if (!(err instanceof StoreError)) {
    console.error("[crossveil-store-error]", err);
  }
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
