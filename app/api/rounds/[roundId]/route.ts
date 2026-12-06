import { NextResponse, type NextRequest } from "next/server";
import {
  attachVisitorCookie,
  getOrCreateVisitorSession,
  handleStoreError,
} from "@/lib/api-auth";
import { getRoundForVisitor } from "@/lib/round-store";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ roundId: string }> }
) {
  try {
    const { roundId } = await ctx.params;
    const { visitorId, setCookie } = await getOrCreateVisitorSession(_req);
    const round = await getRoundForVisitor(roundId, visitorId);
    const res = NextResponse.json({ ok: true, visitorId, round });
    return attachVisitorCookie(res, visitorId, setCookie, _req);
  } catch (err) {
    return handleStoreError(err);
  }
}
