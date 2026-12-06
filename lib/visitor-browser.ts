export const VISITOR_HEADER_NAME = "x-cv-visitor-token";

const STORAGE_KEY = "cv_visitor_token";

function isVisitorToken(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{32,96}$/i.test(value);
}

export function rememberedVisitor(): string | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const value = sessionStorage.getItem(STORAGE_KEY);
    return isVisitorToken(value) ? value : null;
  } catch {
    return null;
  }
}

export function rememberVisitor(data: { visitorId?: unknown }) {
  if (!isVisitorToken(data.visitorId)) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, data.visitorId);
  } catch {
    // 浏览器禁止存储时，请求头仍使用本次响应带回的身份。
  }
}

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const visitor = rememberedVisitor();
  if (visitor && !headers.has(VISITOR_HEADER_NAME)) {
    headers.set(VISITOR_HEADER_NAME, visitor);
  }
  return fetch(input, {
    ...init,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  });
}

export type VisitorApiJson = {
  ok?: boolean;
  code?: string;
  message?: string;
  visitorId?: unknown;
  created?: boolean;
  found?: boolean;
  idempotentReplay?: boolean;
  operationId?: string;
  storageMode?: "postgres" | "dev_memory" | "unconfigured_prod";
  receiptStatus?: string;
  round?: unknown;
  activeRound?: unknown;
  latestSettledRound?: unknown;
  history?: unknown;
};

export async function readApiJson(res: Response): Promise<VisitorApiJson> {
  const data = (await res.json()) as VisitorApiJson;
  rememberVisitor(data);
  return data;
}
