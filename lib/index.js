/* 霜华 Frostbloom v1.1.0 — node half */

// src/index.ts
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
var name = "frostbloom";
var DSH_VERSION_PATH = "/api/frostbloom/dsh-version";
var HOME_STATS_PATH = "/api/frostbloom/home-stats";
var statsCache = null;
function fileFingerprint(filePath) {
  try {
    if (!existsSync(filePath)) return "0";
    const st = statSync(filePath);
    return `${st.mtimeMs}:${st.size}`;
  } catch {
    return "0";
  }
}
function directoryFingerprint(dirPath) {
  try {
    if (!existsSync(dirPath)) return "0";
    const parts = [];
    for (const name2 of readdirSync(dirPath).filter((n) => n.endsWith(".json")).sort()) {
      const fp = fileFingerprint(join(dirPath, name2));
      if (fp !== "0") parts.push(`${name2}:${fp}`);
    }
    return parts.join("|") || "0";
  } catch {
    return "0";
  }
}
function buildHomeStatsJson() {
  const dshHome = process.env.DSH_HOME || join(homedir(), ".dsh");
  const legacyProjPath = join(dshHome, "storages/session_projcache.json");
  const sessionsDir = join(dshHome, "storages/session_projcache/sessions");
  const legacyUsagePath = join(dshHome, "storages/dsh_llm_hub_usage.json");
  const ledgerPath = join(dshHome, "storages/cost-meter/ledger.json");
  const cacheKey = [
    directoryFingerprint(sessionsDir),
    fileFingerprint(legacyProjPath),
    fileFingerprint(ledgerPath),
    fileFingerprint(legacyUsagePath)
  ].join("||");
  if (statsCache && statsCache.key === cacheKey) {
    return statsCache.json;
  }
  const sessions = [];
  const projectsSet = /* @__PURE__ */ new Set();
  const num = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
  const addSession = (entry) => {
    if (!entry || typeof entry !== "object") return;
    const rows = entry.rows ?? {};
    const meta = rows.sessionListMetadata?.val ?? {};
    const stats = rows.sessionStats?.val ?? {};
    const tok = rows.tokenUsage?.val?.totals ?? {};
    const sub = rows.subagent?.val;
    const createdAt = num(entry?.identity?.createdAt);
    const lastAt = num(meta?.lastPromptAt) || createdAt;
    if (lastAt <= 0) return;
    const cwd = typeof entry?.identity?.cwd === "string" ? entry.identity.cwd : "";
    const project = cwd ? basename(cwd) || "root" : "default";
    projectsSet.add(project);
    sessions.push({
      at: lastAt,
      project,
      blank: meta?.blank === true || num(stats?.turns) === 0 && num(stats?.steps) === 0,
      subagent: Boolean(sub && typeof sub === "object" && Object.keys(sub).length > 0),
      turns: num(stats?.turns),
      steps: num(stats?.steps),
      inTok: num(tok?.uncachedInputTokens),
      outTok: num(tok?.outputTokens),
      cacheRead: num(tok?.cacheReadTokens),
      cacheWrite: num(tok?.cacheWriteTokens)
    });
  };
  if (existsSync(sessionsDir)) {
    try {
      for (const name2 of readdirSync(sessionsDir)) {
        if (!name2.endsWith(".json")) continue;
        try {
          const raw = JSON.parse(readFileSync(join(sessionsDir, name2), "utf8"));
          addSession(raw?.record);
        } catch {
        }
      }
    } catch {
    }
  }
  if (sessions.length === 0 && existsSync(legacyProjPath)) {
    try {
      const raw = JSON.parse(readFileSync(legacyProjPath, "utf8"));
      const table = raw?.tables?.sessions;
      if (table && typeof table === "object") {
        for (const entry of Object.values(table)) addSession(entry);
      }
    } catch {
    }
  }
  const bucketMap = /* @__PURE__ */ new Map();
  const addBucket = (day, model, provider, calls, inTok, outTok, cacheRead, cacheWrite, totalOverride = 0) => {
    if (!day || !model) return;
    const key = `${day}	${model}	${provider}`;
    let bucket = bucketMap.get(key);
    if (!bucket) {
      bucket = { day, model, provider, calls: 0, total: 0, inTok: 0, outTok: 0, cacheRead: 0 };
      bucketMap.set(key, bucket);
    }
    bucket.calls += calls;
    bucket.inTok += inTok;
    bucket.outTok += outTok;
    bucket.cacheRead += cacheRead;
    bucket.total += totalOverride || inTok + outTok + cacheRead + cacheWrite;
  };
  if (existsSync(ledgerPath)) {
    try {
      const raw = JSON.parse(readFileSync(ledgerPath, "utf8"));
      const days = raw?.days;
      if (days && typeof days === "object") {
        for (const [fallbackDay, dayEntryRaw] of Object.entries(days)) {
          const day = typeof dayEntryRaw?.date === "string" && dayEntryRaw.date ? dayEntryRaw.date : fallbackDay;
          const byProviderModel = dayEntryRaw?.byProviderModel;
          if (!byProviderModel || typeof byProviderModel !== "object") continue;
          for (const [pmKey, pmRaw] of Object.entries(byProviderModel)) {
            const sep = pmKey.indexOf(":");
            const provider = sep >= 0 ? pmKey.slice(0, sep) : "";
            const model = sep >= 0 ? pmKey.slice(sep + 1) : pmKey;
            const pm = pmRaw ?? {};
            addBucket(
              day,
              model,
              provider,
              num(pm.calls),
              num(pm.input),
              num(pm.output),
              num(pm.cacheRead),
              num(pm.cacheWrite)
            );
          }
        }
      }
    } catch {
    }
  }
  if (bucketMap.size === 0 && existsSync(legacyUsagePath)) {
    try {
      const raw = JSON.parse(readFileSync(legacyUsagePath, "utf8"));
      const records = raw?.tables?.records;
      if (records && typeof records === "object") {
        for (const rec of Object.values(records)) {
          const at = num(rec?.at);
          const model = typeof rec?.model === "string" && rec.model ? rec.model : "";
          if (at <= 0 || !model) continue;
          const d = new Date(at);
          const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          const provider = typeof rec?.provider === "string" ? rec.provider : "";
          addBucket(
            day,
            model,
            provider,
            1,
            num(rec?.inputTokens),
            num(rec?.outputTokens),
            num(rec?.cacheReadTokens),
            num(rec?.cacheWriteTokens),
            num(rec?.totalTokens)
          );
        }
      }
    } catch {
    }
  }
  const json = JSON.stringify({
    ok: true,
    now: Date.now(),
    projects: Array.from(projectsSet).sort((a, b) => a.localeCompare(b)),
    sessions,
    modelBuckets: Array.from(bucketMap.values())
  });
  statsCache = { key: cacheKey, json };
  return json;
}
function detectPlatform() {
  const appMarker = ".app/Contents/";
  const appIndex = process.execPath.indexOf(appMarker);
  if (process.platform === "darwin" && appIndex !== -1) {
    try {
      const appRoot = process.execPath.slice(0, appIndex + ".app".length);
      const runtimePath = join(appRoot, "Contents/Resources/app.asar/dsh/package.json");
      const runtime = JSON.parse(readFileSync(runtimePath, "utf8"));
      if (runtime.name === "@deepseek-ai/dsh-desktop-runtime" && typeof runtime.version === "string") {
        return { platform: "desktop", desktopVersion: runtime.version };
      }
    } catch {
    }
    return { platform: "unknown" };
  }
  return { platform: "web" };
}
function readDshVersion(detected) {
  try {
    if (detected.desktopVersion) return { version: detected.desktopVersion };
    const require2 = createRequire(import.meta.url);
    const pkgPath = require2.resolve("@deepseek-ai/dsh/package.json");
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    if (typeof pkg.version === "string") return { version: pkg.version };
    return { error: "version field missing or non-string" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { error: msg };
  }
}
function apply(ctx) {
  ctx.effect?.(() => ctx.webServer?.register({
    kind: "exact",
    path: DSH_VERSION_PATH,
    handler: (request, response) => {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { allow: "GET, HEAD" });
        response.end();
        return;
      }
      const detected = detectPlatform();
      const result = readDshVersion(detected);
      const platform = detected.platform === "unknown" ? {} : { platform: detected.platform };
      const body = JSON.stringify(
        result.version !== void 0 ? { ok: true, version: result.version, ...platform } : { ok: false, reason: result.error ?? "unknown", ...platform }
      );
      response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      response.end(body);
    }
  }, "dsh-frostbloom-theme: dsh version route"));
  ctx.effect?.(() => ctx.webServer?.register({
    kind: "exact",
    path: HOME_STATS_PATH,
    handler: (request, response) => {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { allow: "GET, HEAD" });
        response.end();
        return;
      }
      const body = buildHomeStatsJson();
      response.writeHead(200, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store"
      });
      response.end(request.method === "HEAD" ? void 0 : body);
    }
  }, "dsh-frostbloom-theme: home stats route"));
}
var inject = ["webServer"];
export {
  apply,
  inject,
  name
};
