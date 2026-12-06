import { cookies, headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { handleStoreError, VISITOR_HEADER_NAME } from "@/lib/api-auth";
import {
  getAiSnapshotForRound,
  isValidVisitorId,
  VISITOR_COOKIE_NAME,
} from "@/lib/round-store";
import { postPublicAgent } from "@/lib/public-agent";

type VisibleSnapshot = {
  roundId?: string;
  stateVersion?: number;
  activeEventInstanceId?: string | null;
  allowedOps?: string[];
  checkpoint?: string;
  day?: number;
  legacyAgentSimState?: unknown;
};

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ roundId: string }> }
) {
  try {
    const { roundId } = await ctx.params;
    const body = (await req.json().catch(() => null)) as { instruction?: unknown } | null;
    const instruction = typeof body?.instruction === "string" ? body.instruction.trim() : "";
    if (!instruction) {
      return NextResponse.json(
        { ok: false, code: "INSTRUCTION_REQUIRED", message: "请先输入想让 AI 协助判断的经营问题。" },
        { status: 400 }
      );
    }
    if (instruction.length > 1000) {
      return NextResponse.json(
        { ok: false, code: "INSTRUCTION_TOO_LONG", message: "输入请控制在 1000 字以内。" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const headerStore = await headers();
    const rawVisitor = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
    const headerVisitor = req.headers.get(VISITOR_HEADER_NAME);
    const visitorId = isValidVisitorId(rawVisitor)
      ? rawVisitor
      : isValidVisitorId(headerVisitor)
        ? headerVisitor
        : null;

    const snapshot = (await getAiSnapshotForRound({
      roundId,
      visitorId,
      internalTokenHeader: headerStore.get("x-internal-token"),
    })) as VisibleSnapshot;

    if (!snapshot.legacyAgentSimState) {
      return NextResponse.json(
        { ok: false, code: "SNAPSHOT_INCOMPLETE", message: "当前轮次没有可供 Agent 使用的可见状态。" },
        { status: 409 }
      );
    }

    const bound = {
      roundId: snapshot.roundId ?? roundId,
      stateVersion: snapshot.stateVersion ?? null,
      activeEventInstanceId: snapshot.activeEventInstanceId ?? null,
      allowedOps: snapshot.allowedOps ?? [],
      checkpoint: snapshot.checkpoint ?? null,
      day: snapshot.day ?? null,
    };

    const agent = await postPublicAgent("agent/draft", {
      state: snapshot.legacyAgentSimState,
      instruction,
      snapshot: bound,
    });

    const payload =
      agent.data && typeof agent.data === "object"
        ? (agent.data as Record<string, unknown>)
        : { ok: false, message: "公网 Agent 没有返回草案。" };

    return NextResponse.json(
      {
        ok: agent.status >= 200 && agent.status < 300 && payload.ok !== false,
        bound,
        agent: payload,
      },
      { status: agent.status === 503 || agent.status === 502 ? agent.status : 200 }
    );
  } catch (err) {
    return handleStoreError(err);
  }
}
