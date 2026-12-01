import { apiBase } from "./api-base.mjs";

const base = apiBase();
const checks = [
  { origin: "http://localhost:5173", allowed: true },
  { origin: "http://evil.example", allowed: false },
];
let failed = false;

for (const check of checks) {
  try {
    const response = await fetch(`${base}/api/contact`, {
      method: "OPTIONS",
      headers: {
        Origin: check.origin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type",
      },
    });
    const allow = response.headers.get("access-control-allow-origin");
    const ok = check.allowed ? allow === check.origin : allow === null;
    console.log(
      `${ok ? "ok" : "echec"} ${check.origin} ${allow ?? "sans en-tête"}`,
    );
    if (!ok) failed = true;
  } catch {
    console.error(`OPTIONS injoignable sur ${base}`);
    failed = true;
  }
}

if (failed) process.exitCode = 1;
