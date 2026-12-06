import { NextResponse, type NextRequest } from "next/server";
import {
  attachVisitorCookie,
  getOrCreateVisitorSession,
  handleStoreError,
} from "@/lib/api-auth";
import {
  executeRoundCommand,
  type RoundCommandPayload,
} from "@/lib/round-store";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ roundId: string }> }
) {
  try {
    const { roundId } = await ctx.params;
    const body = (await req.json()) as {
      operationId?: unknown;
      expectedStateVersion?: unknown;
      command?: unknown;
      visitorToken?: unknown;
    };
    const { visitorId, setCookie } = await getOrCreateVisitorSession(
      req,
      typeof body.visitorToken === "string" ? body.visitorToken : null
    );

    const operationId = typeof body.operationId === "string" ? body.operationId.trim() : "";
    const expectedStateVersion =
      typeof body.expectedStateVersion === "number" ? body.expectedStateVersion : Number.NaN;
    const command = body.command as RoundCommandPayload | undefined;

    if (!command || typeof command !== "object" || typeof command.type !== "string") {
      return NextResponse.json(
        { ok: false, code: "INVALID_COMMAND", message: "请求缺少有效的操作指令结构（command）。" },
        { status: 400 }
      );
    }

    const outcome = await executeRoundCommand({
      roundId,
      visitorId,
      operationId,
      expectedStateVersion,
      command,
    });

    const res = NextResponse.json(
      {
        ok: outcome.ok,
        code: outcome.code,
        message: outcome.message,
        operationId: outcome.operationId,
        idempotentReplay: outcome.idempotentReplay,
        visitorId,
        round: outcome.round,
      },
      { status: outcome.httpStatus }
    );
    return attachVisitorCookie(res, visitorId, setCookie, req);
  } catch (err) {
    return handleStoreError(err);
  }
}
