#!/usr/bin/env node
"use strict";

/**
 * Work out which Cronofy data center a Sandbox access token belongs to, and
 * write it to .env as CRONOFY_API_HOST.
 *
 *   node detect-data-center.js [--env path/to/.env] [--host <hostname>]
 *
 * Without --host it tries the host already in .env (if any), then Cronofy's six
 * documented public data centers, in order, stopping at the first that knows the
 * token. With --host it checks only that host: use it for an internal or
 * pre-production environment the developer has named. It never tries a hostname
 * it was not given or that is not on the documented list.
 *
 * A data center that answers "Token Expired" is the right one: only the instance
 * that issued a token can know it has expired.
 *
 * The token is read from .env and never printed.
 *
 * Exit codes:
 *   0  found, token works        CRONOFY_API_HOST written
 *   4  found, token has expired  CRONOFY_API_HOST written; get a fresh token
 *   5  no host recognized the token
 *   3  no CRONOFY_ACCESS_TOKEN in .env
 *   1  error
 */

const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const argOf = (name, fallback) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const ENV_PATH = path.resolve(argOf("--env", ".env"));
const ONLY_HOST = argOf("--host", null);
const TIMEOUT_MS = 8000;

// https://docs.cronofy.com/developers/temporal-grid/data-centers/
const PUBLIC_HOSTS = [
  ["api.cronofy.com", "United States"],
  ["api-uk.cronofy.com", "United Kingdom"],
  ["api-de.cronofy.com", "Germany"],
  ["api-au.cronofy.com", "Australia"],
  ["api-ca.cronofy.com", "Canada"],
  ["api-sg.cronofy.com", "Singapore"],
];

const clean = (h) => String(h).trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");

function readEnv() {
  const env = {};
  let text = "";
  try {
    text = fs.readFileSync(ENV_PATH, "utf8");
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return { env, text };
}

function writeHost(host, original) {
  const lines = original ? original.split("\n") : [];
  let done = false;
  const next = lines.map((line) => {
    if (/^\s*CRONOFY_API_HOST\s*=/.test(line)) {
      done = true;
      return `CRONOFY_API_HOST=${host}`;
    }
    return line;
  });
  if (!done) {
    if (next.length && next[next.length - 1].trim() !== "") next.push("");
    if (!original) next.unshift("# Cronofy credentials. Keep this file gitignored.");
    next.push(`CRONOFY_API_HOST=${host}`);
  }
  fs.writeFileSync(ENV_PATH, next.join("\n").replace(/\n*$/, "\n"), { mode: 0o600 });
  try {
    fs.chmodSync(ENV_PATH, 0o600);
  } catch (_) {
    // Non-POSIX filesystem. Not fatal.
  }
}

async function probe(host, token) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`https://${host}/v1/userinfo`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: ctrl.signal,
    });
    const body = await res.text();
    if (res.status === 200) return { host, outcome: "ok", status: 200 };
    if (res.status === 401 && /token expired/i.test(body)) {
      return { host, outcome: "expired", status: 401 };
    }
    return { host, outcome: "no", status: res.status };
  } catch (err) {
    return { host, outcome: "no", status: err.name === "AbortError" ? "timeout" : "unreachable" };
  } finally {
    clearTimeout(timer);
  }
}

(async () => {
  const { env, text } = readEnv();
  const token = env.CRONOFY_ACCESS_TOKEN;
  if (!token) {
    console.log("  No CRONOFY_ACCESS_TOKEN in " + ENV_PATH + ".");
    process.exit(3);
  }

  let candidates;
  if (ONLY_HOST) {
    candidates = [clean(ONLY_HOST)];
  } else {
    const known = env.CRONOFY_API_HOST ? [clean(env.CRONOFY_API_HOST)] : [];
    candidates = [...new Set([...known, ...PUBLIC_HOSTS.map(([h]) => h)])];
  }

  const tried = [];
  for (const host of candidates) {
    const r = await probe(host, token);
    tried.push(r);
    if (r.outcome === "ok" || r.outcome === "expired") {
      writeHost(host, text);
      const region = (PUBLIC_HOSTS.find(([h]) => h === host) || [])[1];
      console.log(`  Data center: ${host}${region ? ` (${region})` : ""}`);
      console.log(`  Saved CRONOFY_API_HOST to ${ENV_PATH}`);
      if (r.outcome === "expired") {
        console.log("  The token has expired. Copy a fresh one from the Sandbox's API authorizations.");
        process.exit(4);
      }
      process.exit(0);
    }
  }

  console.log("  No data center recognized this token:");
  for (const r of tried) console.log(`    ${r.host}  ${r.status}`);
  console.log(ONLY_HOST
    ? "  Check the hostname, or that the token was copied in full."
    : "  It may be from an internal or pre-production environment. Ask for its API hostname and rerun with --host.");
  process.exit(5);
})().catch((err) => {
  console.error("  " + err.message);
  process.exit(1);
});
