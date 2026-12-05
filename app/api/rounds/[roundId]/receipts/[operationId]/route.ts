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
    const { visitorId, isNew } = await getOrCreateVisitorSession();
    const receipt = await lookupOperationReceipt({ roundId, visitorId, operationId });
    const res = NextResponse.json({ ok: true, ...receipt });
    return attachVisitorCookie(res, visitorId, isNew);
  } catch (err) {
    return handleStoreError(err);
  }
}
