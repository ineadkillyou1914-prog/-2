import { CleanRoomSandboxEvent } from "../types/app";

const CLIENT_XSS_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "<script>", regex: /<script\b[^>]*>[\s\S]*?<\/script>/gi },
  { name: "script-tag", regex: /<\/?script\b[^>]*>/gi },
  {
    name: "inline-handler",
    regex: /\bon(?:error|load|click|mouseover|focus|blur|input|submit|pointerdown)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
  },
  { name: "javascript-uri", regex: /(?:javascript|vbscript)\s*:/gi },
  { name: "data-html", regex: /data\s*:\s*text\/html[^,\s]*/gi },
  { name: "iframe-embed", regex: /<\/?(?:iframe|object|embed)\b[^>]*>/gi },
];

export function stripXssInIsolatedClone<T>(input: T): {
  sanitized: T;
  strippedCount: number;
  patterns: string[];
} {
  let strippedCount = 0;
  const patterns = new Set<string>();

  const walk = (val: unknown): unknown => {
    if (typeof val === "string") {
      let clean = val;
      for (const rule of CLIENT_XSS_PATTERNS) {
        if (rule.regex.test(clean)) {
          patterns.add(rule.name);
          clean = clean.replace(rule.regex, () => {
            strippedCount += 1;
            return "";
          });
        }
        rule.regex.lastIndex = 0;
      }
      return clean;
    }
    if (Array.isArray(val)) return val.map(walk);
    if (val && typeof val === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
        out[k] = walk(v);
      }
      return out;
    }
    return val;
  };

  // Clone via JSON serialization to sever object prototype references inside Clean Room
  const detached = JSON.parse(JSON.stringify(input ?? {}));
  return {
    sanitized: walk(detached) as T,
    strippedCount,
    patterns: Array.from(patterns),
  };
}

type SandboxListener = (evt: CleanRoomSandboxEvent) => void;
const listeners = new Set<SandboxListener>();

export function subscribeCleanRoomEvents(fn: SandboxListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emitCleanRoomEvent(evt: CleanRoomSandboxEvent) {
  listeners.forEach((fn) => fn(evt));
}

/**
 * Clean Room Sandbox Fetch:
 * When memoryIsolation is enabled, strips XSS patterns in an isolated memory copy,
 * enforces strict JSON headers, and dynamically proxies requests through /api/sandbox/clean-room.
 */
export async function cleanRoomFetch<T = unknown>(
  targetEndpoint:
    | "/api/zill/message-dispatch"
    | "/api/manon/chat"
    | "/api/manon/scan"
    | "/api/manon/code-lab"
    | "/api/manon/multimodal"
    | "/api/manon/tts"
    | "/api/manon/intel-sync"
    | "/api/manon/pentest-tool"
    | "/api/manon/sandbox-test"
    | "/api/manon/auto-patch"
    | "/api/manon/pentest-simulate",
  payload: Record<string, unknown>,
  memoryIsolationEnabled: boolean
): Promise<{
  ok: boolean;
  status: number;
  data: T;
  cleanRoomMeta?: {
    verified: boolean;
    strippedCount: number;
    strippedPatterns: string[];
    headersValidated: boolean;
  };
}> {
  const startedAt = performance.now();

  if (!memoryIsolationEnabled) {
    const directRes = await fetch(targetEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = (await directRes.json()) as T;
    return { ok: directRes.ok, status: directRes.status, data };
  }

  // Stage 1: Client-side isolated clone & XSS scrub
  const clientClean = stripXssInIsolatedClone(payload);

  // Stage 2: Strict JSON-header Clean Room Proxy request
  const res = await fetch("/api/sandbox/clean-room", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Zill-Sandbox": "clean-room-v1",
    },
    body: JSON.stringify({
      targetEndpoint,
      payload: clientClean.sanitized,
    }),
  });

  const respContentType = res.headers.get("content-type") || "";
  if (!respContentType.toLowerCase().includes("application/json")) {
    const blockedEvt: CleanRoomSandboxEvent = {
      id: `cr-${Date.now()}`,
      targetEndpoint,
      headersValidated: false,
      strippedCount: clientClean.strippedCount,
      strippedPatterns: clientClean.patterns,
      latencyMs: Math.round(performance.now() - startedAt),
      status: "blocked",
      timestamp: Date.now(),
    };
    emitCleanRoomEvent(blockedEvt);
    throw new Error("تم حظر الاستجابة: ترويسة JSON غير صالحة داخل الغرفة النظيفة.");
  }

  const envelope = (await res.json()) as {
    cleanRoom?: {
      verified: boolean;
      isolated: boolean;
      targetEndpoint: string;
      headersValidated: boolean;
      strippedCount: number;
      strippedPatterns: string[];
      timestamp: number;
    };
    data?: T;
    error?: string;
  };

  const totalStripped =
    clientClean.strippedCount + (envelope.cleanRoom?.strippedCount ?? 0);
  const combinedPatterns = Array.from(
    new Set([
      ...clientClean.patterns,
      ...(envelope.cleanRoom?.strippedPatterns ?? []),
    ])
  );

  const evt: CleanRoomSandboxEvent = {
    id: `cr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    targetEndpoint,
    headersValidated: envelope.cleanRoom?.headersValidated ?? res.ok,
    strippedCount: totalStripped,
    strippedPatterns: combinedPatterns,
    latencyMs: Math.round(performance.now() - startedAt),
    status: res.ok ? "isolated_ok" : "blocked",
    timestamp: Date.now(),
  };
  emitCleanRoomEvent(evt);

  if (!res.ok && !envelope.data) {
    return {
      ok: false,
      status: res.status,
      data: { error: envelope.error || "Clean Room Sandbox blocked request" } as T,
    };
  }

  return {
    ok: res.ok,
    status: res.status,
    data: (envelope.data ?? envelope) as T,
    cleanRoomMeta: {
      verified: envelope.cleanRoom?.verified ?? res.ok,
      strippedCount: totalStripped,
      strippedPatterns: combinedPatterns,
      headersValidated: envelope.cleanRoom?.headersValidated ?? true,
    },
  };
}
