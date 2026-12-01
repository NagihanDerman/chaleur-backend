import { apiBase } from "./api-base.mjs";

const base = apiBase();
const paths = ["/api/healthz", "/api/status"];
let failed = false;

for (const pathName of paths) {
  try {
    const response = await fetch(`${base}${pathName}`);
    const text = await response.text();
    console.log(`${response.status} ${pathName} ${text}`);
    if (!response.ok) failed = true;
  } catch {
    console.error(`${pathName} injoignable sur ${base}`);
    failed = true;
  }
}

if (failed) process.exitCode = 1;
