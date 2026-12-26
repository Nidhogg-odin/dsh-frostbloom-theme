/* 霜华 Frostbloom v1.0.0 — node half */

// src/index.ts
import { createRequire } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
var name = "frostbloom";
var DSH_VERSION_PATH = "/api/frostbloom/dsh-version";
var HOME_STATS_PATH = "/api/frostbloom/home-stats";
var statsCache = null;
function readMtimeMs(filePath) {
  try {
    return existsSync(filePath) ? statSync(filePath).mtimeMs : 0;
  } catch {
    return 0;
  }
}
function buildHomeStatsJson() {
  const dshHome = process.env.DSH_HOME || join(homedir(), ".dsh");
  const projPath = join(dshHome, "storages/session_projcache.json");
  const usagePath = join(dshHome, "storages/dsh_llm_hub_usage.json");
  const projMtime = readMtimeMs(projPath);
  const usageMtime = readMtimeMs(usagePath);
  if (statsCache && statsCache.projMtime === projMtime && statsCache.usageMtime === usageMtime) {
    return statsCache.json;
  }
  const sessions = [];
  const projectsSet = /* @__PURE__ */ new Set();
  const num = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
  if (projMtime > 0) {
    try {
      const raw = JSON.parse(readFileSync(projPath, "utf8"));
      const table = raw?.tables?.sessions;
      if (table && typeof table === "object") {
        for (const entry of Object.values(table)) {
          const rows = entry?.rows ?? {};
          const meta = rows.sessionListMetadata?.val ?? {};
          const stats = rows.sessionStats?.val ?? {};
          const tok = rows.tokenUsage?.val?.totals ?? {};
          const sub = rows.subagent?.val;
          const createdAt = num(entry?.identity?.createdAt);
          const lastAt = num(meta?.lastPromptAt) || createdAt;
          if (lastAt <= 0) continue;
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
        }
      }
    } catch {
    }
  }
  const bucketMap = /* @__PURE__ */ new Map();
  if (usageMtime > 0) {
    try {
      const raw = JSON.parse(readFileSync(usagePath, "utf8"));
      const records = raw?.tables?.records;
      if (records && typeof records === "object") {
        for (const rec of Object.values(records)) {
          const at = num(rec?.at);
          const model = typeof rec?.model === "string" && rec.model ? rec.model : "";
          if (at <= 0 || !model) continue;
          const d = new Date(at);
          const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          const provider = typeof rec?.provider === "string" ? rec.provider : "";
          const key = `${day}	${model}	${provider}`;
          let bucket = bucketMap.get(key);
          if (!bucket) {
            bucket = { day, model, provider, calls: 0, total: 0, inTok: 0, outTok: 0, cacheRead: 0 };
            bucketMap.set(key, bucket);
          }
          bucket.calls += 1;
          const inTok = num(rec?.inputTokens);
          const outTok = num(rec?.outputTokens);
          const cacheRead = num(rec?.cacheReadTokens);
          const total = num(rec?.totalTokens) || inTok + outTok + cacheRead + num(rec?.cacheWriteTokens);
          bucket.inTok += inTok;
          bucket.outTok += outTok;
          bucket.cacheRead += cacheRead;
          bucket.total += total;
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
  statsCache = { projMtime, usageMtime, json };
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
