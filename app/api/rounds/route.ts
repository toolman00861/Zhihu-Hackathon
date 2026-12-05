import { NextResponse } from "next/server";
import {
  attachVisitorCookie,
  getOrCreateVisitorSession,
  handleStoreError,
} from "@/lib/api-auth";
import {
  createNewPreparingRound,
  getVisitorRoundsOverview,
} from "@/lib/round-store";

export async function GET() {
  try {
    const { visitorId, isNew } = await getOrCreateVisitorSession();
    const overview = await getVisitorRoundsOverview(visitorId);
    const res = NextResponse.json({ ok: true, ...overview });
    return attachVisitorCookie(res, visitorId, isNew);
  } catch (err) {
    return handleStoreError(err);
  }
}

export async function POST() {
  try {
    const { visitorId, isNew } = await getOrCreateVisitorSession();
    const result = await createNewPreparingRound(visitorId);
    const res = NextResponse.json({
      ok: true,
      created: result.created,
      message: result.message,
      round: result.round,
    });
    return attachVisitorCookie(res, visitorId, isNew);
  } catch (err) {
    return handleStoreError(err);
  }
}
