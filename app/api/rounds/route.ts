import { NextResponse, type NextRequest } from "next/server";
import {
  attachVisitorCookie,
  getOrCreateVisitorSession,
  handleStoreError,
} from "@/lib/api-auth";
import {
  createNewPreparingRound,
  getVisitorRoundsOverview,
  isValidVisitorId,
} from "@/lib/round-store";

export async function GET(req: NextRequest) {
  try {
    const { visitorId, setCookie } = await getOrCreateVisitorSession(req);
    const overview = await getVisitorRoundsOverview(visitorId);
    const res = NextResponse.json({ ok: true, visitorId, ...overview });
    return attachVisitorCookie(res, visitorId, setCookie, req);
  } catch (err) {
    return handleStoreError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    let explicit: string | null = null;
    if ((req.headers.get("content-type") ?? "").includes("application/json")) {
      try {
        const body = (await req.json()) as { visitorToken?: unknown };
        explicit = typeof body.visitorToken === "string" ? body.visitorToken : null;
      } catch {
        explicit = null;
      }
    }
    const { visitorId, setCookie } = await getOrCreateVisitorSession(
      req,
      isValidVisitorId(explicit) ? explicit : null
    );
    const result = await createNewPreparingRound(visitorId);
    const res = NextResponse.json({
      ok: true,
      visitorId,
      created: result.created,
      message: result.message,
      round: result.round,
    });
    return attachVisitorCookie(res, visitorId, setCookie, req);
  } catch (err) {
    return handleStoreError(err);
  }
}
