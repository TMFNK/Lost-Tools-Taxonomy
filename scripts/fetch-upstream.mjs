#!/usr/bin/env node
// Fetch the pinned upstream taxonomy commit into a local read-only clone.
// Usage: node scripts/fetch-upstream.mjs [targetDir]
// Default target: ../os-taxonomy beside this repo.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PINNED_COMMIT, UPSTREAM_URL } from "./build-site.mjs";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const target = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(repoRoot, "..", "os-taxonomy");

function git(args, cwd, capture = true) {
  const out = execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
  });
  return capture ? out.trim() : "";
}

if (existsSync(path.join(target, ".git"))) {
  let head = null;
  try {
    head = git(["rev-parse", "HEAD"], target);
  } catch {
    head = null;
  }
  if (head !== PINNED_COMMIT) {
    console.log(`Fetching pinned upstream ${PINNED_COMMIT.slice(0, 7)} into ${target}…`);
    git(["fetch", "--depth", "1", "origin", PINNED_COMMIT], target, false);
    git(["checkout", "--detach", "FETCH_HEAD"], target, false);
  }
} else {
  mkdirSync(target, { recursive: true });
  git(["init", "-q"], target, false);
  git(["remote", "add", "origin", UPSTREAM_URL], target, false);
  git(["fetch", "--depth", "1", "origin", PINNED_COMMIT], target, false);
  git(["checkout", "--detach", "FETCH_HEAD"], target, false);
}

const head = git(["rev-parse", "HEAD"], target);
if (head !== PINNED_COMMIT) {
  console.error(`FAIL — ${target} is at ${head}, expected ${PINNED_COMMIT}`);
  process.exit(1);
}
const rel = path.relative(repoRoot, target) || target;
console.log(`OK — upstream at pinned ${PINNED_COMMIT.slice(0, 7)} in ${rel}`);
