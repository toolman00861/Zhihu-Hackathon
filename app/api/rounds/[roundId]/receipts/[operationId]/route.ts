import { NextResponse, type NextRequest } from "next/server";
import {
  attachVisitorCookie,
  getOrCreateVisitorSession,
  handleStoreError,
} from "@/lib/api-auth";
import { lookupOperationReceipt } from "@/lib/round-store";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ roundId: string; operationId: string }> }
) {
  try {
    const { roundId, operationId } = await ctx.params;
    const { visitorId, setCookie } = await getOrCreateVisitorSession(_req);
    const receipt = await lookupOperationReceipt({ roundId, visitorId, operationId });
    const res = NextResponse.json({ ok: true, visitorId, ...receipt });
    return attachVisitorCookie(res, visitorId, setCookie, _req);
  } catch (err) {
    return handleStoreError(err);
  }
}
