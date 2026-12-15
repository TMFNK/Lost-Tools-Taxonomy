#!/usr/bin/env node
// Fail if data/site-payload.json has drifted from a fresh build of the
// overlay plus the pinned upstream clone.
// Usage: node scripts/check-payload.mjs [upstreamDir]
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const upstreamDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(repoRoot, "..", "os-taxonomy");
const committed = path.join(repoRoot, "data", "site-payload.json");
const tmpDir = mkdtempSync(path.join(os.tmpdir(), "lost-tools-payload-"));
const fresh = path.join(tmpDir, "site-payload.json");

try {
  execFileSync(
    process.execPath,
    [path.join(repoRoot, "scripts", "build-site.mjs"), upstreamDir, `--out=${fresh}`],
    { stdio: "inherit" },
  );
  const a = readFileSync(committed);
  const b = readFileSync(fresh);
  if (!a.equals(b)) {
    console.error("FAIL — data/site-payload.json is out of date. Run: npm run build");
    process.exit(1);
  }
  console.log("OK — committed data/site-payload.json matches a fresh build.");
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}
