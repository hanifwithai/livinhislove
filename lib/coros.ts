import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { RunRecord } from "@/lib/strava";
import {
  useGitHub,
  ghGetMarkdown,
  ghPutMarkdown,
  ghDeleteMarkdown,
} from "@/lib/content.github";

/**
 * RunningJourney — integrasi COROS (COROS MCP, OAuth 2.0) untuk halaman /running-journey.
 *
 * Data disimpan di folder .data/coros/ (JSON) agar tidak butuh database:
 *  - auth.json       : hasil registrasi klien OAuth + token (access/refresh token)
 *  - activities.json : cache aktivitas lari dari COROS + caption per aktivitas
 *
 * Tidak ada CLIENT_ID/SECRET manual: aplikasi mendaftarkan dirinya sendiri lewat
 * Dynamic Client Registration (RFC 7591) pada saat pertama kali "Hubungkan akun COROS".
 * Endpoint OAuth & MCP ditemukan otomatis dari metadata server (RFC 9728 / RFC 8414).
 *
 * Konfigurasi via environment variables:
 *  - COROS_MCP_URL        (opsional; default https://mcp.coros.com/mcp)
 *  - COROS_REDIRECT_URI   (opsional; default <origin>/api/coros/callback)
 *  - COROS_AUTH_JSON      (opsional; JSON auth.json untuk lingkungan read-only)
 *  - COROS_ACTIVITIES_JSON (opsional; JSON activities.json untuk lingkungan read-only)
 */

const DATA_DIR = path.join(process.cwd(), ".data", "coros");
const AUTH_FILE = path.join(DATA_DIR, "auth.json");
const ACTIVITIES_FILE = path.join(DATA_DIR, "activities.json");

/** Path berkas data COROS di repository GitHub (digunakan saat filesystem read-only, mis. Vercel). */
const COROS_GITHUB_AUTH = ".data/coros/auth.json";
const COROS_GITHUB_ACTIVITIES = ".data/coros/activities.json";
const COROS_GITHUB_PERSONAL_RECORDS = ".data/coros/personal-records.json";

/** Baca file JSON dari GitHub (null jika tidak ada atau GITHUB_TOKEN belum diatur). */
async function ghGetJson(subpath: string): Promise<{ data: unknown; sha: string } | null> {
  if (!useGitHub()) return null;
  try {
    const slash = subpath.indexOf("/");
    const dir = subpath.slice(0, slash);
    const file = subpath.slice(slash + 1);
    const got = await ghGetMarkdown(dir, file);
    if (!got) return null;
    return { data: JSON.parse(got.content), sha: got.sha };
  } catch {
    return null;
  }
}

/** Tulis file JSON ke GitHub. */
async function ghPutJson(subpath: string, data: unknown, message: string, sha?: string): Promise<unknown> {
  if (!useGitHub()) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
  const slash = subpath.indexOf("/");
  const dir = subpath.slice(0, slash);
  const file = subpath.slice(slash + 1);
  return ghPutMarkdown(dir, file, JSON.stringify(data, null, 2), message, sha);
}

/** Hapus file JSON dari GitHub. */
async function ghDeleteJson(subpath: string, message: string, sha: string): Promise<unknown> {
  if (!useGitHub()) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
  const slash = subpath.indexOf("/");
  const dir = subpath.slice(0, slash);
  const file = subpath.slice(slash + 1);
  return ghDeleteMarkdown(dir, file, message, sha);
}

export function getCorosMcpUrl(): string {
  return (process.env.COROS_MCP_URL || "https://mcp.coros.com/mcp").replace(/\/$/, "");
}

export function getCorosRedirectUri(origin: string): string {
  return process.env.COROS_REDIRECT_URI || `${origin.replace(/\/$/, "")}/api/coros/callback`;
}

export type CorosAuth = {
  client_id: string;
  client_secret?: string;
  token_endpoint?: string;
  revocation_endpoint?: string;
  resource?: string;
  access_token?: string;
  refresh_token?: string;
  /** epoch milidetik */
  expires_at?: number;
  scope?: string;
  connectedAt?: string;
};

type ActivitiesFile = {
  activities: RunRecord[];
  syncedAt?: string;
  lastSyncError?: string | null;
  fitness?: CorosFitness;
};

const IS_VERCEL = process.env.VERCEL === "1";

function ensureDir() {
  // Pada Vercel serverless filesystem read-only dan tanpa GitHub, jangan menulis ke
  // .data/ agar pesan error jelas (bukan EROFS mentah).
  if (IS_VERCEL && !useGitHub()) {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Data COROS tidak dapat disimpan karena filesystem read-only.");
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function writeJsonAtomic(file: string, data: unknown) {
  ensureDir();
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

export async function readCorosAuth(): Promise<CorosAuth | null> {
  // Di mode read-only (filesystem serverless), kredensial bisa disuplai lewat env.
  const fromEnv = process.env.COROS_AUTH_JSON;
  if (fromEnv) {
    try {
      const parsed = JSON.parse(fromEnv) as CorosAuth;
      if (parsed?.access_token) return parsed;
    } catch {
      /* jatuh ke GitHub / file */
    }
  }
  // Baca dari GitHub saat GITHUB_TOKEN tersedia (produksi Vercel read-only).
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_AUTH);
      if (got?.data && typeof got.data === "object") {
        const parsed = got.data as CorosAuth;
        if (parsed?.access_token) return parsed;
      }
    } catch {
      /* jatuh ke file lokal */
    }
  }
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as CorosAuth;
    return parsed?.access_token ? parsed : null;
  } catch {
    return null;
  }
}

async function writeCorosAuth(auth: CorosAuth) {
  if (useGitHub()) {
    await ghPutJson(COROS_GITHUB_AUTH, auth, "coros: simpan auth");
    return;
  }
  writeJsonAtomic(AUTH_FILE, auth);
}

export async function clearCorosAuth() {
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_AUTH);
      if (got) {
        await ghDeleteJson(COROS_GITHUB_AUTH, "coros: hapus auth", got.sha);
      }
    } catch {
      /* ignore */
    }
    return;
  }
  try {
    if (fs.existsSync(AUTH_FILE)) fs.unlinkSync(AUTH_FILE);
  } catch {
    /* ignore */
  }
}

export async function readCorosActivities(): Promise<ActivitiesFile> {
  const fromEnv = process.env.COROS_ACTIVITIES_JSON;
  if (fromEnv) {
    try {
      const parsed = JSON.parse(fromEnv) as ActivitiesFile;
      if (Array.isArray(parsed.activities)) return parsed;
    } catch {
      /* jatuh ke GitHub / file */
    }
  }
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_ACTIVITIES);
      if (got?.data && typeof got.data === "object") {
        const parsed = got.data as ActivitiesFile;
        if (Array.isArray(parsed.activities)) {
          return {
            activities: parsed.activities,
            syncedAt: parsed.syncedAt,
            lastSyncError: parsed.lastSyncError ?? null,
            fitness: parsed.fitness,
          };
        }
      }
    } catch {
      /* jatuh ke file lokal */
    }
  }
  try {
    if (!fs.existsSync(ACTIVITIES_FILE)) return { activities: [] };
    const parsed = JSON.parse(fs.readFileSync(ACTIVITIES_FILE, "utf8")) as ActivitiesFile;
    return {
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      syncedAt: parsed.syncedAt,
      lastSyncError: parsed.lastSyncError ?? null,
      fitness: parsed.fitness,
    };
  } catch {
    return { activities: [] };
  }
}

async function writeCorosActivities(file: ActivitiesFile) {
  if (useGitHub()) {
    await ghPutJson(COROS_GITHUB_ACTIVITIES, file, "coros: simpan aktivitas");
    return;
  }
  writeJsonAtomic(ACTIVITIES_FILE, file);
}

/* ------------------------------------------------------------------ */
/* OAuth: discovery + dynamic client registration + PKCE              */
/* ------------------------------------------------------------------ */

export type CorosEndpoints = {
  resource: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  registrationEndpoint?: string;
  revocationEndpoint?: string;
  scopes: string;
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, { ...init, cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Temukan endpoint OAuth dari metadata server MCP (RFC 9728 + RFC 8414). */
export async function discoverCorosEndpoints(): Promise<CorosEndpoints> {
  const mcpUrl = getCorosMcpUrl();
  const origin = new URL(mcpUrl).origin;
  const resourceMeta =
    (await fetchJson<{ resource?: string; authorization_servers?: string[]; scopes_supported?: string[] }>(
      `${origin}/.well-known/oauth-protected-resource${new URL(mcpUrl).pathname}`
    )) ??
    (await fetchJson<{ resource?: string; authorization_servers?: string[]; scopes_supported?: string[] }>(
      `${origin}/.well-known/oauth-protected-resource`
    ));
  const issuer = resourceMeta?.authorization_servers?.[0] ?? origin;
  const asMeta = await fetchJson<{
    authorization_endpoint?: string;
    token_endpoint?: string;
    registration_endpoint?: string;
    revocation_endpoint?: string;
    scopes_supported?: string[];
  }>(`${issuer}/.well-known/oauth-authorization-server`);
  if (!asMeta?.authorization_endpoint || !asMeta?.token_endpoint) {
    throw new Error("Metadata OAuth COROS tidak lengkap.");
  }
  const scopes = (resourceMeta?.scopes_supported ?? asMeta.scopes_supported ?? ["mcp.tools", "offline_access"]).join(" ");
  return {
    resource: resourceMeta?.resource ?? mcpUrl,
    authorizationEndpoint: asMeta.authorization_endpoint,
    tokenEndpoint: asMeta.token_endpoint,
    registrationEndpoint: asMeta.registration_endpoint,
    revocationEndpoint: asMeta.revocation_endpoint,
    scopes,
  };
}

/** State + PKCE disimpan sementara di .data/coros/ dengan tanda tangan HMAC. */
export function createOAuthState(): { state: string; codeVerifier: string } {
  const nonce = crypto.randomBytes(12).toString("hex");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const sig = crypto.createHmac("sha256", codeVerifier).update(nonce).digest("hex").slice(0, 16);
  return { state: `${nonce}.${sig}`, codeVerifier };
}

export async function verifyAndConsumeOAuthState(state: string): Promise<string | null> {
  const [nonce, sig] = (state ?? "").split(".");
  if (!nonce || !sig) return null;
  let pending: Partial<CorosAuth> & { pendingNonce?: string; pendingVerifier?: string } | null = null;
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_AUTH);
      if (got?.data && typeof got.data === "object") pending = got.data as unknown as typeof pending;
    } catch {
      /* jatuh ke file */
    }
  }
  if (!pending) {
    try {
      if (!fs.existsSync(AUTH_FILE)) return null;
      pending = JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as Partial<CorosAuth> & { pendingNonce?: string; pendingVerifier?: string };
    } catch {
      return null;
    }
  }
  if (!pending.pendingNonce || !pending.pendingVerifier || pending.pendingNonce !== nonce) return null;
  const expected = crypto.createHmac("sha256", pending.pendingVerifier).update(nonce).digest("hex").slice(0, 16);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return pending.pendingVerifier;
}

function pkceChallenge(verifier: string): string {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

/**
 * Siapkan URL otorisasi COROS. Bila klien belum terdaftar, daftar otomatis (DCR)
 * lalu simpan client_id + state PKCE di auth.json (belum punya token).
 */
export async function buildCorosAuthorizeUrl(origin: string): Promise<string> {
  const endpoints = await discoverCorosEndpoints();
  let auth: Partial<CorosAuth> = {};
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_AUTH);
      if (got?.data && typeof got.data === "object") auth = got.data as Partial<CorosAuth>;
    } catch {
      auth = {};
    }
  } else {
    try {
      if (fs.existsSync(AUTH_FILE)) auth = JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as CorosAuth;
    } catch {
      auth = {};
    }
  }
  if (!auth.client_id) {
    if (!endpoints.registrationEndpoint) throw new Error("Server COROS tidak mendukung registrasi klien dinamis.");
    const redirectUri = getCorosRedirectUri(origin);
    const reg = await fetchJson<{ client_id?: string; client_secret?: string }>(endpoints.registrationEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_name: "RunningJourney",
        redirect_uris: [redirectUri],
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
        scope: endpoints.scopes,
      }),
    });
    if (!reg?.client_id) throw new Error("Registrasi klien OAuth COROS gagal.");
    auth.client_id = reg.client_id;
    auth.client_secret = reg.client_secret;
  }
  const { state, codeVerifier } = createOAuthState();
  const [nonce] = state.split(".");
  await writeCorosAuth({
    ...auth,
    client_id: auth.client_id,
    token_endpoint: endpoints.tokenEndpoint,
    revocation_endpoint: endpoints.revocationEndpoint,
    resource: endpoints.resource,
    pendingNonce: nonce,
    pendingVerifier: codeVerifier,
  } as CorosAuth);

  const params = new URLSearchParams({
    response_type: "code",
    client_id: auth.client_id,
    redirect_uri: getCorosRedirectUri(origin),
    scope: endpoints.scopes,
    state,
    code_challenge: pkceChallenge(codeVerifier),
    code_challenge_method: "S256",
    resource: endpoints.resource,
  });
  return `${endpoints.authorizationEndpoint}?${params.toString()}`;
}

export type CorosTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
};

async function requestToken(auth: CorosAuth, body: Record<string, string>): Promise<CorosTokenResponse> {
  const tokenEndpoint = auth.token_endpoint || (await discoverCorosEndpoints()).tokenEndpoint;
  if (auth.client_secret) body.client_secret = auth.client_secret;
  body.client_id = auth.client_id;
  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams(body).toString(),
    cache: "no-store",
  });
  return (await res.json().catch(() => ({}))) as CorosTokenResponse;
}

/** Tukar authorization code (dari callback) menjadi token, lalu simpan. */
export async function exchangeCorosCode(code: string, codeVerifier: string, origin: string): Promise<CorosAuth> {
  let auth: Partial<CorosAuth> = {};
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_AUTH);
      if (got?.data && typeof got.data === "object") auth = got.data as Partial<CorosAuth>;
    } catch {
      auth = {};
    }
  } else {
    try {
      if (fs.existsSync(AUTH_FILE)) auth = JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as CorosAuth;
    } catch {
      auth = {};
    }
  }
  if (!auth.client_id) throw new Error("Klien COROS belum terdaftar.");
  const token = await requestToken(auth as CorosAuth, {
    grant_type: "authorization_code",
    code,
    redirect_uri: getCorosRedirectUri(origin),
    code_verifier: codeVerifier,
    resource: auth.resource ?? getCorosMcpUrl(),
  });
  if (!token.access_token) {
    throw new Error(token.error_description || token.error || "Gagal menukar kode otorisasi COROS.");
  }
  const next: CorosAuth = {
    ...(auth as CorosAuth),
    access_token: token.access_token,
    refresh_token: token.refresh_token ?? auth.refresh_token,
    expires_at: Date.now() + (token.expires_in ?? 3600) * 1000,
    scope: token.scope ?? auth.scope,
    connectedAt: new Date().toISOString(),
  };
  delete (next as unknown as Record<string, unknown>).pendingNonce;
  delete (next as unknown as Record<string, unknown>).pendingVerifier;
  await writeCorosAuth(next);
  return next;
}

/** Ambil access token yang masih berlaku; refresh otomatis bila kedaluwarsa. */
export async function getCorosAccessToken(): Promise<string | null> {
  const auth = await readCorosAuth();
  if (!auth?.access_token) return null;
  if (auth.expires_at && auth.expires_at > Date.now() + 60_000) return auth.access_token;
  if (!auth.refresh_token) return auth.access_token;
  const token = await requestToken(auth, {
    grant_type: "refresh_token",
    refresh_token: auth.refresh_token,
    resource: auth.resource ?? getCorosMcpUrl(),
  }).catch(() => ({}) as CorosTokenResponse);
  if (!token.access_token) return auth.access_token;
  const next: CorosAuth = {
    ...auth,
    access_token: token.access_token,
    refresh_token: token.refresh_token ?? auth.refresh_token,
    expires_at: Date.now() + (token.expires_in ?? 3600) * 1000,
  };
  if (!process.env.COROS_AUTH_JSON) await writeCorosAuth(next);
  return token.access_token;
}

export async function revokeCoros(): Promise<void> {
  const auth = await readCorosAuth();
  if (auth?.access_token && auth.revocation_endpoint) {
    await fetch(auth.revocation_endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: auth.access_token, client_id: auth.client_id }).toString(),
    }).catch(() => null);
  }
  await clearCorosAuth();
}

/* ------------------------------------------------------------------ */
/* MCP client (Streamable HTTP, JSON-RPC 2.0)                          */
/* ------------------------------------------------------------------ */

type McpResponse = {
  jsonrpc?: string;
  id?: number | string;
  result?: unknown;
  error?: { code?: number; message?: string };
};

type McpSession = { token: string; sessionId?: string; protocolVersion?: string; initialized: boolean };
let mcpSession: McpSession | null = null;
// Disimpan di globalThis agar sesi MCP (Mcp-Session-Id) tidak hilang saat hot-reload / route berbeda.
const mcpSessionStore = globalThis as unknown as { __corosMcpSession?: McpSession | null };

/** Parse body Streamable HTTP: bisa JSON biasa, atau SSE (`data: {...}`). */
function parseMcpBody(contentType: string, text: string): McpResponse | null {
  if (!text) return null;
  if (contentType.includes("text/event-stream")) {
    const events = text
      .split(/\r?\n\r?\n/)
      .map((chunk) =>
        chunk
          .split(/\r?\n/)
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trim())
          .join("\n")
      )
      .filter(Boolean);
    for (let i = events.length - 1; i >= 0; i--) {
      try {
        const parsed = JSON.parse(events[i]) as McpResponse;
        if (parsed && ("result" in parsed || "error" in parsed)) return parsed;
      } catch {
        /* lanjut event berikutnya */
      }
    }
    return null;
  }
  try {
    return JSON.parse(text) as McpResponse;
  } catch {
    return null;
  }
}

function getMcpSession(): McpSession | null {
  return mcpSessionStore.__corosMcpSession ?? mcpSession;
}

function setMcpSession(next: McpSession | null) {
  mcpSession = next;
  mcpSessionStore.__corosMcpSession = next;
}

async function mcpRequest(token: string, payload: Record<string, unknown>, expectResponse: boolean): Promise<McpResponse | null> {
  if (!mcpSession || mcpSession.token !== token) setMcpSession({ token, initialized: false });
  const session = getMcpSession() as McpSession;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (session.sessionId) headers["Mcp-Session-Id"] = session.sessionId;
  if (session.protocolVersion) headers["MCP-Protocol-Version"] = session.protocolVersion;

  const res = await fetch(getCorosMcpUrl(), {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const sid = res.headers.get("mcp-session-id");
  if (sid) session.sessionId = sid;
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`COROS MCP error ${res.status}${body ? `: ${body.slice(0, 160)}` : ""}`);
  }
  if (!expectResponse) return null;
  const text = await res.text().catch(() => "");
  return parseMcpBody(res.headers.get("content-type") ?? "", text);
}

async function ensureMcpInitialized(token: string): Promise<void> {
  const existing = getMcpSession();
  if (existing && existing.token === token && existing.initialized) return;
  setMcpSession({ token, initialized: false });
  const resp = await mcpRequest(
    token,
    {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "RunningJourney", version: "1.0.0" },
      },
    },
    true
  );
  if (resp?.error) throw new Error(`COROS MCP initialize gagal: ${resp.error.message ?? "unknown"}`);
  const result = resp?.result as { protocolVersion?: string } | undefined;
  const session = getMcpSession() as McpSession;
  if (result?.protocolVersion) session.protocolVersion = result.protocolVersion;
  await mcpRequest(token, { jsonrpc: "2.0", method: "notifications/initialized" }, false);
  session.initialized = true;
}

export type McpTool = {
  name: string;
  description?: string;
  inputSchema?: { type?: string; properties?: Record<string, { type?: string; description?: string; enum?: unknown[] }>; required?: string[] };
};

export async function listCorosTools(): Promise<McpTool[]> {
  const token = await getCorosAccessToken();
  if (!token) throw new Error("Belum terhubung ke COROS.");
  await ensureMcpInitialized(token);
  const tools: McpTool[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 5; page++) {
    const resp = await mcpRequest(
      token,
      { jsonrpc: "2.0", id: 2 + page, method: "tools/list", params: cursor ? { cursor } : {} },
      true
    );
    if (resp?.error) throw new Error(`COROS MCP tools/list gagal: ${resp.error.message ?? "unknown"}`);
    const result = resp?.result as { tools?: McpTool[]; nextCursor?: string } | undefined;
    tools.push(...(result?.tools ?? []));
    if (!result?.nextCursor) break;
    cursor = result.nextCursor;
  }
  return tools;
}

/** Pesan anomali yang dikembalikan server COROS MCP saat sesi dianggap "tercemar"/terlalu panjang. */
function isSessionAnomaly(text: string): boolean {
  return /Tool call anomalies detected|session context pollution/i.test(text);
}

async function callCorosToolOnce(token: string, name: string, args: Record<string, unknown>, rpcId: number): Promise<unknown> {
  const resp = await mcpRequest(
    token,
    { jsonrpc: "2.0", id: rpcId, method: "tools/call", params: { name, arguments: args } },
    true
  );
  if (resp?.error) throw new Error(`COROS MCP ${name} gagal: ${resp.error.message ?? "unknown"}`);
  const result = resp?.result as { content?: { type?: string; text?: string }[]; structuredContent?: unknown; isError?: boolean } | undefined;
  if (result?.isError) {
    const msg = result.content?.map((c) => c.text).filter(Boolean).join(" ").slice(0, 200);
    throw new Error(`COROS MCP ${name} error: ${msg || "unknown"}`);
  }
  if (result?.structuredContent !== undefined) return result.structuredContent;
  const text = result?.content?.filter((c) => c.type === "text" || c.text).map((c) => c.text).join("\n") ?? "";
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Panggil tool MCP COROS. Bila server membalas pesan anomali sesi (terlalu banyak panggilan
 * dalam satu sesi MCP), reset sesi lalu coba ulang sekali.
 */
export async function callCorosTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  const token = await getCorosAccessToken();
  if (!token) throw new Error("Belum terhubung ke COROS.");
  await ensureMcpInitialized(token);
  let out = await callCorosToolOnce(token, name, args, 10);
  if (typeof out === "string" && isSessionAnomaly(out)) {
    // Reset sesi MCP (initialize baru) lalu ulangi.
    setMcpSession(null);
    await ensureMcpInitialized(token);
    out = await callCorosToolOnce(token, name, args, 11);
  }
  if (typeof out === "string" && isSessionAnomaly(out)) {
    throw new Error(`COROS MCP ${name} menolak permintaan: sesi tercemar, coba lagi.`);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Sinkronisasi aktivitas lari dari COROS MCP -> RunRecord             */
/* ------------------------------------------------------------------ */

export type CorosSyncResult = { ok: boolean; count: number; total: number; error?: string };

/**
 * Status kesehatan / fitness (COROS EvoLab) — data dashboard "Running Fitness".
 * Disimpan di activities.json bersama aktivitas agar satu file cache.
 */
export type CorosFitness = {
  /** Tanggal pengambilan (YYYY-MM-DD, waktu lokal) */
  updatedAt: string;
  /** VO2max (ml/kg/min) */
  vo2max?: number;
  /** Running level (COROS running performance score) */
  runningLevel?: number;
  /** Threshold pace (detik/km) */
  thresholdPaceSecPerKm?: number;
  thresholdHeartRate?: number;
  /** Prediksi waktu (detik) */
  racePredictions?: { distanceKm: number; label: string; seconds: number }[];
  /** Recovery status (EvoLab recovery) */
  recoveryPercent?: number;
  recoveryLevel?: string;
  recoveryHours?: number;
  /** Riwayat harian (terlama -> terbaru) untuk grafik fitness trend */
  history?: { date: string; vo2max?: number; runningLevel?: number; thresholdPaceSecPerKm?: number; shortLoad?: number; longLoad?: number; ratio?: number }[];
  /** Ringkasan training load terbaru */
  shortTermLoad?: number;
  longTermLoad?: number;
  loadRatio?: number;
  loadComment?: string;
};

/* ---------- konstanta & utilitas ---------- */

/** Kode sport type COROS (dubbo): 100 = Outdoor Run, 101 = Indoor Run. */
export const COROS_RUN_SPORT_CODES = [100, 101] as const;

/** Tanggal lokal (WIB default) YYYY-MM-DD dari epoch detik. */
export function localDate(epochSec: number, tz = "Asia/Jakarta"): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(
      new Date(epochSec * 1000)
    );
  } catch {
    return new Date(epochSec * 1000).toISOString().slice(0, 10);
  }
}

function yyyymmdd(date: Date, tz = "Asia/Jakarta"): string {
  return localDate(Math.floor(date.getTime() / 1000), tz).replace(/-/g, "");
}

/** "mm:ss" atau "h:mm:ss" -> detik. */
export function parseClockToSec(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const m = s.trim().match(/^(\d+):(\d{2})(?::(\d{2}))?$/);
  if (!m) return undefined;
  if (m[3] !== undefined) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** "5:46 /km" -> detik/km */
function parsePaceToSec(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const m = s.trim().match(/^(\d+):(\d{2})/);
  if (!m) return undefined;
  return Number(m[1]) * 60 + Number(m[2]);
}

function parseMeters(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const m = s.trim().match(/^([\d.,]+)\s*(km|m)$/i);
  if (!m) return undefined;
  const val = Number(m[1].replace(",", "."));
  if (!Number.isFinite(val)) return undefined;
  return m[2].toLowerCase() === "km" ? val * 1000 : val;
}

function numFrom(s: string | undefined): number | undefined {
  if (!s) return undefined;
  const m = s.trim().match(/-?[\d.]+/);
  if (!m) return undefined;
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : undefined;
}

/* ---------- parser querySportRecords (teks) ---------- */

export type SportRecordParsed = {
  labelId: string;
  sportType: number;
  sportName: string;
  date: string;
  startTimestamp?: number;
  endTimestamp?: number;
  location?: string;
  durationSec?: number;
  distanceMeters?: number;
  paceSecPerKm?: number;
  avgHr?: number;
  calories?: number;
};

/**
 * Parse output teks tool MCP `querySportRecords` menjadi daftar record.
 * Format per record (dipisah baris kosong):
 *   1. Outdoor Run — 2026-12-12
 *      Location: South Tangerang Run
 *      Time Window: startTimestamp=1797071973 | endTimestamp=1797078120
 *      Duration: 1:42:27 | Distance: 12.97 km
 *      Average Pace: 7:54 /km | Avg HR: 143 bpm | Calories: 1073 kcal
 *      LabelId: 482412740009295875 | SportType: 100
 */
export function parseSportRecordsText(text: string): SportRecordParsed[] {
  const out: SportRecordParsed[] = [];
  const blocks = text.split(/\n\s*\n(?=\s*\d+\.\s)/);
  for (const block of blocks) {
    const head = block.match(/^\s*\d+\.\s+(.+?)\s+—\s+(\d{4}-\d{2}-\d{2})/m);
    const label = block.match(/LabelId:\s*(\d+)\s*\|\s*SportType:\s*(\d+)/);
    if (!head || !label) continue;
    const sportName = head[1].trim();
    const date = head[2];
    const loc = block.match(/^\s*Location:\s*(.+)$/m)?.[1]?.trim();
    const tw = block.match(/startTimestamp=(\d+)\s*\|\s*endTimestamp=(\d+)/);
    const dur = block.match(/Duration:\s*([\d:]+)/)?.[1];
    const distM = block.match(/Distance:\s*([\d.,]+\s*(?:km|m))/)?.[1];
    const pace = block.match(/Average Pace:\s*(\d+:\d{2})\s*\/km/)?.[1];
    const hr = block.match(/Avg HR:\s*(\d+)\s*bpm/)?.[1];
    const cal = block.match(/Calories:\s*(\d+)\s*kcal/)?.[1];
    out.push({
      labelId: label[1],
      sportType: Number(label[2]),
      sportName,
      date,
      startTimestamp: tw ? Number(tw[1]) : undefined,
      endTimestamp: tw ? Number(tw[2]) : undefined,
      location: loc,
      durationSec: parseClockToSec(dur),
      distanceMeters: parseMeters(distM),
      paceSecPerKm: parsePaceToSec(pace),
      avgHr: hr ? Number(hr) : undefined,
      calories: cal ? Number(cal) : undefined,
    });
  }
  return out;
}

/* ---------- parser queryActivitySummary (detail per aktivitas) ---------- */

export type ActivitySummaryParsed = {
  sportName?: string;
  workoutTimeSec?: number;
  totalTimeSec?: number;
  distanceMeters?: number;
  averagePaceSecPerKm?: number;
  movingPaceSecPerKm?: number;
  avgHr?: number;
  avgCadence?: number;
  strideLengthMeters?: number;
  elevationGainMeters?: number;
  elevationLossMeters?: number;
  calories?: number;
  trainingLoad?: number;
  aerobicTE?: number;
  anaerobicTE?: number;
  trainingFocus?: string;
  averagePower?: number;
  bestKmPaceSecPerKm?: number;
};

export function parseActivitySummaryText(text: string): ActivitySummaryParsed {
  const out: ActivitySummaryParsed = {};
  const get = (label: string) => text.match(new RegExp(`^\\s*${label}:\\s*(.+)$`, "m"))?.[1]?.trim();
  const title = text.match(/^\s*(?:🏃\s*)?(.+?)\s*Activity Details\s*$/m)?.[1]?.trim();
  if (title) out.sportName = title;
  out.workoutTimeSec = parseClockToSec(get("Workout Time"));
  out.totalTimeSec = parseClockToSec(get("Total Time"));
  out.distanceMeters = parseMeters(get("Distance"));
  out.averagePaceSecPerKm = parsePaceToSec(get("Average Pace"));
  out.movingPaceSecPerKm = parsePaceToSec(get("Moving Average Pace"));
  out.bestKmPaceSecPerKm = parsePaceToSec(get("Best Kilometer"));
  out.avgHr = numFrom(get("Average Heart Rate"));
  out.avgCadence = numFrom(get("Average Cadence"));
  out.strideLengthMeters = numFrom(get("Average Stride Length"));
  out.averagePower = numFrom(get("Average Power"));
  out.calories = numFrom(get("Calories"));
  out.trainingLoad = numFrom(get("Training Load"));
  out.aerobicTE = numFrom(get("Aerobic TE"));
  out.anaerobicTE = numFrom(get("Anaerobic TE"));
  const focus = get("Training Focus");
  if (focus) out.trainingFocus = focus;
  const elev = get("Elevation Gain / Loss")?.match(/(\d+)\s*m\s*\/\s*(\d+)\s*m/);
  if (elev) {
    out.elevationGainMeters = Number(elev[1]);
    out.elevationLossMeters = Number(elev[2]);
  }
  return out;
}

/* ---------- parser queryEvoLab (fitness assessment) ---------- */

function parseEvoHistoryText(text: string): CorosFitness["history"] {
  const map = new Map<string, NonNullable<CorosFitness["history"]>[number]>();
  for (const line of text.split("\n")) {
    const m = line.match(/^(\d{4}-\d{2}-\d{2}):\s*(.+)$/);
    if (!m) continue;
    const [, date, rest] = m;
    const entry = map.get(date) ?? { date };
    const vo2 = rest.match(/VO2max\s+([\d.]+)/);
    if (vo2) entry.vo2max = Number(vo2[1]);
    const lvl = rest.match(/running level\s+([\d.]+)/);
    if (lvl) entry.runningLevel = Number(lvl[1]);
    const thPace = rest.match(/threshold pace\s+(\d+:\d{2})\s*\/km/);
    if (thPace) entry.thresholdPaceSecPerKm = parsePaceToSec(thPace[1]);
    const load6 = rest.match(/load 6-week\s+(\d+)/);
    if (load6) entry.longLoad = Number(load6[1]);
    const load7 = rest.match(/load 7-day\s+(\d+)/);
    if (load7) entry.shortLoad = Number(load7[1]);
    const ratio = rest.match(/ratio\s+([\d.]+)/);
    if (ratio) entry.ratio = Number(ratio[1]);
    map.set(date, entry);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function parseTrainingLoadText(text: string): CorosFitness["history"] {
  const map = new Map<string, NonNullable<CorosFitness["history"]>[number]>();
  for (const block of text.split(/\n\s*\n/)) {
    const date = block.match(/^(\d{4}-\d{2}-\d{2})$/m)?.[1];
    if (!date) continue;
    const entry = map.get(date) ?? { date };
    const st = block.match(/Short-Term Load:\s*([\d.]+)/);
    if (st) entry.shortLoad = Number(st[1]);
    const lt = block.match(/Long-Term Load:\s*([\d.]+)/);
    if (lt) entry.longLoad = Number(lt[1]);
    const r = block.match(/Load Ratio:\s*([\d.]+)/);
    if (r) entry.ratio = Number(r[1]);
    map.set(date, entry);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Ambil data Running Fitness (EvoLab) dari COROS MCP. */
export async function fetchCorosFitness(): Promise<CorosFitness | null> {
  const token = await getCorosAccessToken();
  if (!token) return null;
  const [overview, history, load, recovery] = await Promise.all([
    callCorosTool("queryEvoLab", { section: "overview" }).catch(() => null),
    callCorosTool("queryEvoLab", { section: "overview", days: 366 }).catch(() => null),
    callCorosTool("queryEvoLab", { section: "trainingLoad", days: 90 }).catch(() => null),
    callCorosTool("queryEvoLab", { section: "recovery" }).catch(() => null),
  ]);
  const ovText = typeof overview === "string" ? overview : "";
  const histText = typeof history === "string" ? history : "";
  const loadText = typeof load === "string" ? load : "";
  const recText = typeof recovery === "string" ? recovery : "";
  if (!ovText && !histText) return null;

  const fitness: CorosFitness = {
    updatedAt: localDate(Math.floor(Date.now() / 1000)),
  };
  const vo2 = ovText.match(/VO2max:\s*([\d.]+)/);
  if (vo2) fitness.vo2max = Number(vo2[1]);
  const lvl = ovText.match(/Running Level:\s*([\d.]+)/);
  if (lvl) fitness.runningLevel = Number(lvl[1]);
  const thr = ovText.match(/Threshold Pace:\s*(\d+:\d{2})\s*\/km/);
  if (thr) fitness.thresholdPaceSecPerKm = parsePaceToSec(thr[1]);

  // Prediksi waktu balapan — diambil dari baris "X Prediction: h:mm:ss" pada teks overview.
  // Cocokkan per baris agar "Marathon Prediction" tidak ikut tertangkap pola "Half Marathon".
  const preds: NonNullable<CorosFitness["racePredictions"]> = [];
  for (const line of ovText.split("\n")) {
    const m = line.match(/^\s*(5\s*k?m?|10\s*k?m?|half\s+marathon|marathon)\s+prediction\s*[:：]\s*(\d+:\d{2}(?::\d{2})?)/i);
    if (!m) continue;
    const sec = parseClockToSec(m[2]);
    if (!sec) continue;
    const key = m[1].toLowerCase().replace(/\s+/g, "");
    const label = key.startsWith("5") ? "5K" : key.startsWith("10") ? "10K" : key.startsWith("half") ? "Half Marathon" : "Marathon";
    const km = key.startsWith("5") ? 5 : key.startsWith("10") ? 10 : key.startsWith("half") ? 21.0975 : 42.195;
    if (!preds.some((p) => p.label === label)) preds.push({ label, distanceKm: km, seconds: sec });
  }
  const order = ["5K", "10K", "Half Marathon", "Marathon"];
  preds.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));
  if (preds.length > 0) fitness.racePredictions = preds;

  const rec = recText.match(/Recovery:\s*(\d+)%/);
  if (rec) fitness.recoveryPercent = Number(rec[1]);
  const recLvl = recText.match(/Level:\s*(.+)$/m)?.[1]?.trim();
  if (recLvl) fitness.recoveryLevel = recLvl;
  const recHrs = recText.match(/Estimated Full Recovery:\s*(\d+)h/);
  if (recHrs) fitness.recoveryHours = Number(recHrs[1]);

  // Gabungkan riwayat: overview (VO2max, level, threshold, load) + trainingLoad (short/long/ratio)
  type FitnessDay = NonNullable<CorosFitness["history"]>[number];
  const merged = new Map<string, FitnessDay>();
  const combined: FitnessDay[] = [...(parseEvoHistoryText(histText) ?? []), ...(parseTrainingLoadText(loadText) ?? [])];
  for (const h of combined) {
    const cur = merged.get(h.date) ?? { date: h.date };
    merged.set(h.date, {
      date: h.date,
      vo2max: h.vo2max ?? cur.vo2max,
      runningLevel: h.runningLevel ?? cur.runningLevel,
      thresholdPaceSecPerKm: h.thresholdPaceSecPerKm ?? cur.thresholdPaceSecPerKm,
      shortLoad: h.shortLoad ?? cur.shortLoad,
      longLoad: h.longLoad ?? cur.longLoad,
      ratio: h.ratio ?? cur.ratio,
    });
  }
  const historyArr = [...merged.values()].sort((a, b) => a.date.localeCompare(b.date));
  if (historyArr.length > 0) fitness.history = historyArr;

  // Training load terbaru (dari overview history, fallback trainingLoad).
  const latest = [...historyArr].reverse().find((h) => h.shortLoad !== undefined || h.longLoad !== undefined);
  if (latest) {
    fitness.shortTermLoad = latest.shortLoad;
    fitness.longTermLoad = latest.longLoad;
    fitness.loadRatio = latest.ratio;
  }
  return fitness;
}

export type CorosPersonalRecord = {
  key: string;
  label: string;
  distanceKm?: number;
  distanceMeters?: number;
  seconds?: number;
  paceSecPerKm?: number;
  date: string;
  activityId?: string;
  elevationMeters?: number;
  enriched?: boolean;
};

export type CorosPersonalRecordsFile = {
  updatedAt: string | null;
  records: CorosPersonalRecord[];
};

const PERSONAL_RECORDS_FILE = path.join(DATA_DIR, "personal-records.json");

const PERSONAL_RECORD_ORDER: Record<string, number> = {
  "biggest-climb": 0,
  "longest-run": 1,
  "1km": 2,
  "3km": 3,
  "5km": 4,
  "10km": 5,
  "half-marathon": 6,
  "marathon": 7,
};

function personalRecordKey(label: string): string | null {
  const l = label.toLowerCase().replace(/\s+/g, " ").trim();
  if (/^1\s*km$/.test(l)) return "1km";
  if (/^3\s*km$/.test(l)) return "3km";
  if (/^5\s*km$/.test(l)) return "5km";
  if (/^10\s*km$/.test(l)) return "10km";
  if (/^half\s*marathon$/.test(l)) return "half-marathon";
  if (/^marathon$/.test(l)) return "marathon";
  if (/^longest\s*run$/.test(l)) return "longest-run";
  if (/^biggest\s*climb$/.test(l)) return "biggest-climb";
  return null;
}

function personalRecordLabel(key: string): string {
  switch (key) {
    case "1km":
      return "1 km";
    case "3km":
      return "3 km";
    case "5km":
      return "5 km";
    case "10km":
      return "10 km";
    case "half-marathon":
      return "Half Marathon";
    case "marathon":
      return "Marathon";
    case "longest-run":
      return "Longest Run";
    case "biggest-climb":
      return "Biggest Climb";
    default:
      return key;
  }
}

export function parsePersonalRecordsText(text: string): CorosPersonalRecord[] {
  const out: CorosPersonalRecord[] = [];
  const timeRe = /^\s*(.+?):\s*(\d+:\d{2}(?::\d{2})?)\s*\((\d{4}-\d{2}-\d{2}),\s*activity\s+(\d+)\)\s*$/;
  const distanceRe = /^\s*(.+?):\s*([\d.,]+\s*(?:km|m))\s*\((\d{4}-\d{2}-\d{2}),\s*activity\s+(\d+)\)\s*$/;

  for (const line of text.split("\n")) {
    const time = line.match(timeRe);
    if (time) {
      const key = personalRecordKey(time[1]);
      if (!key) continue;
      const seconds = parseClockToSec(time[2]);
      if (seconds == null) continue;
      const distanceKm = key === "half-marathon" ? 21.0975 : key === "marathon" ? 42.195 : Number(key.replace("km", ""));
      out.push({
        key,
        label: personalRecordLabel(key),
        seconds,
        distanceKm,
        paceSecPerKm: seconds / distanceKm,
        date: time[3],
        activityId: time[4],
      });
      continue;
    }

    const distance = line.match(distanceRe);
    if (!distance) continue;
    const key = personalRecordKey(distance[1]);
    if (!key) continue;
    const isMeters = /\bm$/i.test(distance[2]);
    const value = Number(distance[2].replace(",", ".").replace(/\s*(?:km|m)$/i, ""));
    if (!Number.isFinite(value)) continue;
    out.push({
      key,
      label: personalRecordLabel(key),
      date: distance[3],
      activityId: distance[4],
      ...(isMeters ? { distanceMeters: value, elevationMeters: value } : { distanceKm: value }),
    });
  }

  return out.sort((a, b) => (PERSONAL_RECORD_ORDER[a.key] ?? 99) - (PERSONAL_RECORD_ORDER[b.key] ?? 99));
}

export async function fetchCorosPersonalRecordBase(): Promise<CorosPersonalRecord[]> {
  const res = await callCorosTool("queryPersonalRecords", { sport: "run" });
  const text = typeof res === "string" ? res : JSON.stringify(res ?? "");
  return parsePersonalRecordsText(text);
}

async function enrichCorosPersonalRecords(
  base: CorosPersonalRecord[],
  previous: CorosPersonalRecord[]
): Promise<CorosPersonalRecord[]> {
  const prevByKey = new Map(previous.map((r) => [r.key, r]));
  const out: CorosPersonalRecord[] = [];

  for (const rec of base) {
    const prev = prevByKey.get(rec.key);
    const cached =
      prev &&
      prev.activityId === rec.activityId &&
      prev.date === rec.date &&
      prev.seconds === rec.seconds &&
      prev.distanceKm === rec.distanceKm &&
      prev.distanceMeters === rec.distanceMeters &&
      prev.elevationMeters != null;

    if (cached) {
      out.push({
        ...rec,
        paceSecPerKm: rec.paceSecPerKm ?? prev.paceSecPerKm,
        elevationMeters: prev.elevationMeters,
        enriched: true,
      });
      continue;
    }

    const next: CorosPersonalRecord = { ...rec };
    if (rec.activityId) {
      const summary = await fetchCorosActivitySummary(rec.activityId, 100);
      if (summary) {
        next.elevationMeters = summary.elevationGainMeters ?? rec.elevationMeters;
        if (rec.seconds == null && summary.averagePaceSecPerKm != null) {
          next.paceSecPerKm = summary.averagePaceSecPerKm;
        }
        next.enriched = true;
      }
    }
    if (next.seconds != null && next.distanceKm != null) {
      next.paceSecPerKm = next.seconds / next.distanceKm;
    }
    out.push(next);
  }

  return out;
}

export async function readCorosPersonalRecords(): Promise<CorosPersonalRecordsFile> {
  if (useGitHub()) {
    try {
      const got = await ghGetJson(COROS_GITHUB_PERSONAL_RECORDS);
      if (got?.data && typeof got.data === "object") {
        const parsed = got.data as Partial<CorosPersonalRecordsFile>;
        return {
          updatedAt: parsed.updatedAt ?? null,
          records: Array.isArray(parsed.records) ? parsed.records : [],
        };
      }
    } catch {
      /* jatuh ke file */
    }
  }
  try {
    if (!fs.existsSync(PERSONAL_RECORDS_FILE)) return { updatedAt: null, records: [] };
    const parsed = JSON.parse(fs.readFileSync(PERSONAL_RECORDS_FILE, "utf8")) as Partial<CorosPersonalRecordsFile>;
    return {
      updatedAt: parsed.updatedAt ?? null,
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return { updatedAt: null, records: [] };
  }
}

async function writeCorosPersonalRecords(file: CorosPersonalRecordsFile) {
  if (useGitHub()) {
    await ghPutJson(COROS_GITHUB_PERSONAL_RECORDS, file, "coros: simpan personal records");
    return;
  }
  writeJsonAtomic(PERSONAL_RECORDS_FILE, file);
}

export async function syncCorosPersonalRecords(): Promise<{
  ok: boolean;
  count: number;
  total: number;
  updatedAt?: string;
  error?: string;
}> {
  try {
    const base = await fetchCorosPersonalRecordBase();
    if (base.length === 0) {
      return { ok: false, count: 0, total: 0, error: "Tidak ada personal records COROS." };
    }
    const previous = await readCorosPersonalRecords();
    const records = await enrichCorosPersonalRecords(base, previous.records);
    const file: CorosPersonalRecordsFile = { updatedAt: new Date().toISOString(), records };
    await writeCorosPersonalRecords(file);
    return { ok: true, count: base.length, total: records.length, updatedAt: file.updatedAt ?? undefined };
  } catch (e) {
    return {
      ok: false,
      count: 0,
      total: (await readCorosPersonalRecords()).records.length,
      error: e instanceof Error ? e.message : "Gagal mengambil personal records COROS.",
    };
  }
}

/* ---------- pengambilan daftar aktivitas (semua riwayat, hanya Run) ---------- */

/**
 * Ambil daftar record Run dari COROS mulai tanggal paling awal (filter tanggal
 * dilebarkan mundur bertahap bila lebih dari 500 record).
 */
export async function fetchCorosRunRecords(): Promise<SportRecordParsed[]> {
  const start = new Date();
  start.setFullYear(start.getFullYear() - 10);
  const ranges: [string, string][] = [
    [yyyymmdd(start), yyyymmdd(new Date())],
  ];
  let records: SportRecordParsed[] = [];
  let from = start;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await callCorosTool("querySportRecords", {
      startDate: yyyymmdd(from),
      endDate: yyyymmdd(new Date()),
      sportTypeCodes: [...COROS_RUN_SPORT_CODES],
      limit: 500,
    });
    const text = typeof res === "string" ? res : JSON.stringify(res ?? "");
    records = parseSportRecordsText(text);
    if (records.length < 500) break;
    // Mungkin terpotong limit: mundurkan startDate 5 tahun lebih awal.
    from = new Date(from.getTime() - 1000 * 60 * 60 * 24 * 365 * 5);
    ranges.push([yyyymmdd(from), yyyymmdd(new Date())]);
  }
  return records;
}

/** Ambil summary (metric lengkap: cadence, training load, elevasi, TE) untuk satu record. */
export async function fetchCorosActivitySummary(labelId: string, sportType: number): Promise<ActivitySummaryParsed | null> {
  try {
    const res = await callCorosTool("queryActivitySummary", { labelId, sportType });
    const text = typeof res === "string" ? res : "";
    if (!text) return null;
    return parseActivitySummaryText(text);
  } catch {
    return null;
  }
}

function mapSportKind(sportType: number, sportName: string): "outdoor" | "indoor" | "trail" {
  const n = sportName.toLowerCase();
  if (sportType === 101 || /indoor|treadmill/.test(n)) return "indoor";
  if (sportType === 102 || /trail/.test(n)) return "trail";
  return "outdoor";
}

function toRunRecord(rec: SportRecordParsed, summary: ActivitySummaryParsed | null, existing?: RunRecord): RunRecord {
  const startTs = rec.startTimestamp ?? Math.floor(new Date(`${rec.date}T00:00:00+07:00`).getTime() / 1000);
  const endTs = rec.endTimestamp ?? startTs + (rec.durationSec ?? summary?.workoutTimeSec ?? 0);
  const distanceMeters = summary?.distanceMeters ?? rec.distanceMeters ?? 0;
  const movingTimeSec = summary?.workoutTimeSec ?? rec.durationSec ?? Math.max(0, endTs - startTs);
  const elapsedTimeSec = summary?.totalTimeSec ?? Math.max(movingTimeSec, endTs - startTs);
  const elevationMeters = summary?.elevationGainMeters ?? 0;
  const averageSpeedMs = distanceMeters > 0 && movingTimeSec > 0 ? distanceMeters / movingTimeSec : 0;
  const kind = mapSportKind(rec.sportType, rec.sportName);
  return {
    id: `coros-${rec.labelId}`,
    name: `${rec.sportName}${rec.location && rec.location !== rec.sportName ? ` · ${rec.location}` : ""}`,
    date: rec.date,
    startDate: new Date(startTs * 1000).toISOString(),
    distanceMeters,
    movingTimeSec,
    elapsedTimeSec,
    elevationMeters,
    averageSpeedMs,
    maxSpeedMs: 0,
    averageHeartrate: summary?.avgHr ?? rec.avgHr ?? existing?.averageHeartrate,
    averageCadence: summary?.avgCadence ?? existing?.averageCadence,
    calories: summary?.calories ?? rec.calories ?? existing?.calories,
    sufferScore: summary?.trainingLoad ?? existing?.sufferScore,
    trainingLoad: summary?.trainingLoad ?? existing?.trainingLoad,
    aerobicTE: summary?.aerobicTE ?? existing?.aerobicTE,
    anaerobicTE: summary?.anaerobicTE ?? existing?.anaerobicTE,
    trainingFocus: summary?.trainingFocus ?? existing?.trainingFocus,
    strideLengthMeters: summary?.strideLengthMeters ?? existing?.strideLengthMeters,
    averagePower: summary?.averagePower ?? existing?.averagePower,
    elevationLossMeters: summary?.elevationLossMeters ?? existing?.elevationLossMeters,
    source: "coros",
    runKind: kind,
    sportName: rec.sportName,
    location: rec.location,
    caption: existing?.caption,
    captionUpdatedAt: existing?.captionUpdatedAt,
  };
}

let syncInFlight: Promise<CorosSyncResult> | null = null;

/**
 * Sinkronisasi aktivitas lari COROS (kategori Run: Outdoor Run + Indoor Run) dari
 * tanggal paling awal hingga hari ini, lalu gabungkan dengan caption yang sudah tersimpan.
 * Hanya record baru (labelId belum ada) yang diambil summary-nya agar hemat waktu.
 */
export function syncCorosRuns(): Promise<CorosSyncResult> {
  if (syncInFlight) return syncInFlight;
  syncInFlight = runCorosSync()
    .catch(async (e: unknown) => ({
      ok: false,
      count: 0,
      total: (await readCorosActivities()).activities.length,
      error: e instanceof Error ? e.message : "Sinkronisasi COROS gagal.",
    }))
    .finally(() => {
      syncInFlight = null;
    });
  return syncInFlight;
}

async function runCorosSync(): Promise<CorosSyncResult> {
  // Di Vercel (filesystem read-only) tanpa GITHUB_TOKEN, sinkronisasi tidak bisa
  // menyimpan hasil -> gagal cepat dengan pesan jelas sebelum menghubungi COROS.
  if (IS_VERCEL && !useGitHub()) {
    return {
      ok: false,
      count: 0,
      total: 0,
      error: "GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Sinkronisasi COROS tidak dapat disimpan karena filesystem read-only; tambahkan GITHUB_TOKEN lalu redeploy.",
    };
  }

  const token = await getCorosAccessToken();
  if (!token) return { ok: false, count: 0, total: 0, error: "Belum terhubung ke COROS." };

  const existing = await readCorosActivities();
  const byId = new Map<string, RunRecord>();
  for (const old of existing.activities) byId.set(old.id, old);

  let records: SportRecordParsed[];
  try {
    records = await fetchCorosRunRecords();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Sinkronisasi COROS gagal.";
    await writeCorosActivities({ ...existing, lastSyncError: msg });
    return { ok: false, count: 0, total: existing.activities.length, error: msg };
  }

  // Ambil summary hanya untuk record yang belum punya metric lengkap (atau sebelumnya gagal diambil).
  const needSummary = records.filter((r) => {
    const old = byId.get(`coros-${r.labelId}`);
    return !old || old.trainingLoad === undefined || old.averageCadence === undefined;
  });
  // Log ringkas untuk debugging sync.
  if (process.env.COROS_SYNC_DEBUG) console.log(`[coros] records=${records.length} needSummary=${needSummary.length}`);
  const summaries = new Map<string, ActivitySummaryParsed | null>();
  for (const r of needSummary) {
    summaries.set(r.labelId, await fetchCorosActivitySummary(r.labelId, r.sportType));
  }

  for (const rec of records) {
    // Hanya kategori Run (100 Outdoor Run / 101 Indoor Run) yang pernah tercatat.
    if (!(COROS_RUN_SPORT_CODES as readonly number[]).includes(rec.sportType)) continue;
    const id = `coros-${rec.labelId}`;
    const old = byId.get(id);
    byId.set(id, toRunRecord(rec, summaries.get(rec.labelId) ?? null, old));
  }

  const activities = [...byId.values()].sort((a, b) => b.startDate.localeCompare(a.startDate));
  const fitness = await fetchCorosFitness().catch(() => existing.fitness ?? null);
  await syncCorosPersonalRecords().catch(() => null);

  await writeCorosActivities({ activities, syncedAt: new Date().toISOString(), lastSyncError: null, fitness: fitness ?? existing.fitness });
  return { ok: true, count: records.length, total: activities.length };
}

/** Gabungkan record COROS ke daftar RunRecord (dipakai halaman & API untuk union dengan Strava). */
export function mergeRunRecords(...lists: RunRecord[][]): RunRecord[] {
  const byId = new Map<string, RunRecord>();
  for (const list of lists) {
    for (const r of list) {
      const old = byId.get(r.id);
      if (old?.caption && !r.caption) byId.set(r.id, { ...r, caption: old.caption, captionUpdatedAt: old.captionUpdatedAt });
      else byId.set(r.id, r);
    }
  }
  return [...byId.values()].sort((a, b) => b.startDate.localeCompare(a.startDate));
}

/** Perbarui caption untuk satu aktivitas COROS. Mengembalikan false bila id tidak ditemukan. */
export async function setCorosRunCaption(id: string, caption: string): Promise<boolean> {
  const file = await readCorosActivities();
  const idx = file.activities.findIndex((a) => a.id === String(id));
  if (idx === -1) return false;
  file.activities[idx] = {
    ...file.activities[idx],
    caption: caption.trim() || undefined,
    captionUpdatedAt: new Date().toISOString(),
  };
  await writeCorosActivities(file);
  return true;
}
