#!/usr/bin/env bash
# Writes backend/.env.local pointing the backend at the LOCAL Supabase stack.
# backend/.env (production values) is left untouched; .env.local takes precedence.
set -euo pipefail
cd "$(dirname "$0")/.."

status=$(npx supabase status -o json) || {
  echo "Check Docker Desktop, then run npm run db:start." >&2
  exit 1
}

printf '%s' "$status" | node -e '
  const fs = require("node:fs");
  const config = JSON.parse(fs.readFileSync(0, "utf8"));
  const lines = ["API_URL", "ANON_KEY", "SERVICE_ROLE_KEY"].map(key => {
    if (!config[key]) throw new Error("Supabase status is missing " + key);
    return "SUPABASE_" + (key === "API_URL" ? "URL" : key) + "=" + config[key];
  });
  const path = "backend/.env.local";
  const tmp = path + "." + process.pid;
  fs.writeFileSync(tmp, lines.join("\n") + "\n", {mode: 0o600, flag: "wx"});
  fs.renameSync(tmp, path);
  console.log("Wrote " + path + " for " + config.API_URL);
'
