import { cookies, headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { handleStoreError, VISITOR_HEADER_NAME } from "@/lib/api-auth";
import {
  getAiSnapshotForRound,
  isValidVisitorId,
  VISITOR_COOKIE_NAME,
} from "@/lib/round-store";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ roundId: string }> }
) {
  try {
    const { roundId } = await ctx.params;
    const cookieStore = await cookies();
    const headerStore = await headers();
    const rawVisitor = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
    const headerVisitor = _req.headers.get(VISITOR_HEADER_NAME);
    const visitorId = isValidVisitorId(rawVisitor)
      ? rawVisitor
      : isValidVisitorId(headerVisitor)
        ? headerVisitor
        : null;
    const internalTokenHeader = headerStore.get("x-internal-token");

    const snapshot = await getAiSnapshotForRound({
      roundId,
      visitorId,
      internalTokenHeader,
    });
    return NextResponse.json({ ok: true, snapshot });
  } catch (err) {
    return handleStoreError(err);
  }
}
