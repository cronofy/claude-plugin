#!/usr/bin/env node
"use strict";

/**
 * Local-only credential form for Cronofy setup.
 *
 * Serves a one-page form on 127.0.0.1, writes the values straight into the
 * .env file in the working directory, and exits. Nothing is transmitted
 * anywhere: no outbound requests, no external assets, no telemetry.
 *
 *   node credential-form.js [--fields token|secret|embed] [--env path/to/.env] [--port 4747]
 *
 * --fields picks what to ask for, comma-separated, so each credential is asked
 * for at the step that needs it. Default: token. The data center is never asked
 * for here; detect-data-center.js works it out from the token.
 *
 * Exits 0 once saved, 1 on error, 2 if it times out with nothing saved.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const argOf = (name, fallback) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const ENV_PATH = path.resolve(argOf("--env", ".env"));
const PORT = parseInt(argOf("--port", "4747"), 10);
const TIMEOUT_MS = 15 * 60 * 1000;

const GROUPS = {
  token: [
    { key: "CRONOFY_ACCESS_TOKEN", label: "Access token",
      hint: "Your Sandbox's page (Cronofy calls every Sandbox Hill Valley Futures), under “API authorizations”." },
  ],
  secret: [
    { key: "CRONOFY_CLIENT_SECRET", label: "Client secret",
      hint: "Your application's page. Used to check that webhooks really came from Cronofy." },
  ],
  embed: [
    { key: "CRONOFY_EMBED_PUBLIC_KEY", label: "Embed public key",
      hint: "Starts EMB_. Your Sandbox's page, under “Embed authorization”." },
    { key: "CRONOFY_EMBED_SECRET", label: "Embed secret",
      hint: "Starts ESK_. Same place." },
  ],
};

const requested = argOf("--fields", "token").split(",").map((s) => s.trim()).filter(Boolean);
const unknown = requested.filter((g) => !GROUPS[g]);
if (unknown.length) {
  console.error("  Unknown --fields value: " + unknown.join(", ") +
    ". Use any of: " + Object.keys(GROUPS).join(", "));
  process.exit(1);
}
const FIELDS = requested.flatMap((g) => GROUPS[g]);

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Merge keys into an existing .env, replacing in place and appending the rest. */
function writeEnv(values) {
  let original = "";
  try {
    original = fs.readFileSync(ENV_PATH, "utf8");
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }

  const lines = original ? original.split("\n") : [];
  const written = new Set();

  const next = lines.map((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=/);
    if (!m || !(m[1] in values)) return line;
    written.add(m[1]);
    return `${m[1]}=${values[m[1]]}`;
  });

  const missing = Object.keys(values).filter((k) => !written.has(k));
  if (missing.length) {
    if (next.length && next[next.length - 1].trim() !== "") next.push("");
    if (!original) next.unshift("# Cronofy credentials. Keep this file gitignored.");
    for (const k of missing) next.push(`${k}=${values[k]}`);
  }

  const out = next.join("\n").replace(/\n*$/, "\n");
  fs.writeFileSync(ENV_PATH, out, { mode: 0o600 });

  // writeFileSync only applies `mode` when creating the file, so an existing
  // .env keeps whatever permissions it had. This holds credentials now.
  try {
    fs.chmodSync(ENV_PATH, 0o600);
  } catch (_) {
    // Non-POSIX filesystem. Not fatal.
  }
}

function gitignoreWarning() {
  const dir = path.dirname(ENV_PATH);
  const base = path.basename(ENV_PATH);
  try {
    const ig = fs.readFileSync(path.join(dir, ".gitignore"), "utf8");
    const ignored = ig.split("\n").some((l) => {
      const t = l.trim();
      return t === base || t === `/${base}` || t === ".env" || t === "*.env";
    });
    return ignored ? null : `${base} does not appear in .gitignore.`;
  } catch (_) {
    return "No .gitignore found in this directory.";
  }
}

/** Which keys already have a value. Values themselves are never returned or rendered. */
function readExisting() {
  const set = new Set();
  let text = "";
  try {
    text = fs.readFileSync(ENV_PATH, "utf8");
  } catch (_) {
    return set;
  }
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && m[2].trim().replace(/^["']|["']$/g, "")) set.add(m[1]);
  }
  return set;
}

const page = (warning, existing) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cronofy credentials</title>
<style>
  :root{--bg:#fff;--surface:#F5F2F1;--text:#1E2023;--text2:#71767B;--line:#D2D3D4;
        --line2:#8F8F8F;--ink:#161A1E;--warn:#8A4500;--warnbg:#FFE8D4;
        --ok:#00663F;--okbg:#E3F7EE}
  @media (prefers-color-scheme:dark){:root{--bg:#141719;--surface:#1C2023;--text:#F2F0EF;
        --text2:#A3A8AC;--line:#2E3438;--line2:#515A60;--ink:#F2F0EF;
        --warn:#FF9239;--warnbg:#3B1A00;--ok:#3ED590;--okbg:#10301F;color-scheme:dark}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:400 16px/1.5 ui-sans-serif,
       system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.01em}
  .wrap{max-width:34rem;margin:0 auto;padding:2.5rem 1rem 4rem}
  h1{font-size:1.5rem;line-height:1.3;margin:0 0 .5rem;font-weight:600}
  .sub{color:var(--text2);margin:0 0 1.5rem;font-size:.9375rem}
  .local{display:flex;gap:.5rem;align-items:flex-start;background:var(--okbg);
         border:1px solid var(--ok);border-radius:.5rem;padding:.75rem;margin:0 0 1.5rem;
         font-size:.875rem;color:var(--text)}
  .warn{background:var(--warnbg);border:1px solid var(--warn);border-radius:.5rem;
        padding:.75rem;margin:0 0 1.5rem;font-size:.875rem}
  label{display:block;margin:0 0 1.25rem}
  .lab{display:block;font-weight:500;font-size:.9375rem;margin-bottom:.125rem}
  .hint{display:block;color:var(--text2);font-size:.8125rem;margin-bottom:.375rem}
  input{width:100%;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.875rem;
        padding:.5625rem .6875rem;color:var(--text);background:var(--bg);
        border:1px solid var(--line2);border-radius:.5rem}
  input:focus{outline:2px solid var(--line2);outline-offset:1px}
  .kept{color:var(--ok);font-weight:400;font-size:.8125rem}
  button{font:inherit;font-weight:600;font-size:.9375rem;background:var(--ink);color:var(--bg);
         border:0;border-radius:.5rem;padding:.6875rem 1.25rem;cursor:pointer}
  button:hover{opacity:.9}
  .alt{margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--line);
       color:var(--text2);font-size:.875rem}
  code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.875em;
       background:var(--surface);padding:.0625rem .25rem;border-radius:.25rem}
</style></head><body><div class="wrap">
<h1>Cronofy credentials</h1>
<p class="sub">From your Sandbox, so the setup can make live calls.</p>
<div class="local"><span>&#128274;</span><span><strong>This page is running on your machine.</strong>
Values are written straight to <code>${esc(path.basename(ENV_PATH))}</code> and are not sent
anywhere, including to Cronofy or Claude.</span></div>
${warning ? `<div class="warn"><strong>Check this first.</strong> ${esc(warning)}
Add it before saving, or your credentials could end up in a commit.</div>` : ""}
<form method="POST" action="/save">
  ${FIELDS.map((f) => {
    const have = existing.has(f.key);
    return `<label><span class="lab">${esc(f.label)}${
      have ? ' <span class="kept">already set</span>' : ""}</span>
    <span class="hint">${have ? "Leave blank to keep the current value." : esc(f.hint)}</span>
    <input name="${esc(f.key)}" ${have ? "" : "required"} autocomplete="off"
      spellcheck="false" autocapitalize="off"
      placeholder="${have ? "•".repeat(12) : ""}"></label>`;
  }).join("")}
  <button type="submit">Save to ${esc(path.basename(ENV_PATH))}</button>
</form>
<p class="alt">Prefer not to use a form? Close this and edit
<code>${esc(path.basename(ENV_PATH))}</code> by hand. Same result, and the terminal is waiting either
way.</p>
</div></body></html>`;

const donePage = (keys) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Saved</title><style>
  body{margin:0;background:#fff;color:#1E2023;font:400 16px/1.5 ui-sans-serif,system-ui,sans-serif;
       display:grid;place-items:center;min-height:100vh;text-align:center;padding:1rem}
  @media (prefers-color-scheme:dark){body{background:#141719;color:#F2F0EF}}
  h1{font-size:1.25rem;margin:0 0 .5rem} p{margin:0;opacity:.7;font-size:.9375rem}
</style></head><body><div>
<h1>Saved &#10003;</h1><p>${keys} value${keys === 1 ? "" : "s"} written. You can close this tab and
go back to the terminal.</p></div></body></html>`;

const server = http.createServer((req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url.startsWith("/?"))) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(page(gitignoreWarning(), readExisting()));
  }

  if (req.method === "POST" && req.url === "/save") {
    let body = "";
    req.on("data", (c) => {
      body += c;
      if (body.length > 64 * 1024) req.destroy();
    });
    req.on("end", () => {
      const parsed = new URLSearchParams(body);
      const values = {};
      for (const f of FIELDS) {
        const v = (parsed.get(f.key) || "").trim();
        if (v) values[f.key] = v;
      }

      try {
        writeEnv(values);
      } catch (err) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Could not write " + ENV_PATH + ": " + err.message);
        console.error("\n  Failed to write " + ENV_PATH + ": " + err.message);
        process.exitCode = 1;
        return server.close(() => process.exit(1));
      }

      const keys = Object.keys(values);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(donePage(keys.length));

      console.log("\n  Saved to " + ENV_PATH);
      console.log("  Keys set: " + (keys.length ? keys.join(", ") : "none, existing values kept"));
      const warn = gitignoreWarning();
      if (warn) console.log("  WARNING: " + warn + " Add it before committing.");
      setTimeout(() => server.close(() => process.exit(0)), 250);
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("\n  Paste your Cronofy credentials here:\n");
  console.log("      http://127.0.0.1:" + PORT + "\n");
  console.log("  Asking for: " + FIELDS.map((f) => f.key).join(", "));
  console.log("  Local only. Writes to " + ENV_PATH + " and sends nothing anywhere.");
  console.log("  Prefer to edit the file yourself? Ctrl-C and do that instead.\n");
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error("  Port " + PORT + " is busy. Try: --port " + (PORT + 1));
  } else {
    console.error("  " + err.message);
  }
  process.exit(1);
});

setTimeout(() => {
  console.error("\n  Timed out after 15 minutes. Nothing was saved.");
  server.close(() => process.exit(2));
}, TIMEOUT_MS).unref();
