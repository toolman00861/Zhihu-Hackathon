const DEFAULT_AGENT_BASE = "https://crossveil.evorive.cloud/agent-api";

export function agentApiUrl(path: string): string {
  const base = (process.env.AGENT_API_BASE?.trim() || DEFAULT_AGENT_BASE).replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}

export async function postPublicAgent(
  path: string,
  body: unknown
): Promise<{ status: number; data: unknown }> {
  const apiKey = process.env.AGENT_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 503,
      data: {
        ok: false,
        code: "AGENT_KEY_MISSING",
        message: "服务端未配置 AGENT_API_KEY，无法调用公网 Agent。",
      },
    };
  }

  let response: Response;
  try {
    response = await fetch(agentApiUrl(path), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Agent 请求失败";
    return {
      status: 502,
      data: {
        ok: false,
        code: "AGENT_UNREACHABLE",
        message: `公网 Agent 暂时无法连接：${message}`,
      },
    };
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = {
        ok: false,
        code: "AGENT_BAD_RESPONSE",
        message: "公网 Agent 返回了无法解析的内容。",
      };
    }
  }
  return { status: response.status, data };
}
