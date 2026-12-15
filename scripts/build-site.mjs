#!/usr/bin/env node
// Build the slim site payload: pinned upstream topics/dependencies joined
// with data/sayers-overlay.json by mt_ ID. Zero dependencies (Node stdlib).
//
// Usage: node scripts/build-site.mjs [upstreamDir] [--overlay=path] [--out=path] [--no-pin-check]
// Defaults: upstreamDir = ../os-taxonomy, overlay = data/sayers-overlay.json,
//           out = dist/site-payload.json
//
// Fails loudly on: upstream checksum mismatch vs manifest, upstream HEAD !=
// pinned commit (unless --no-pin-check), unknown overlay ID / stage / tool,
// duplicate overlay ID, dialectic tag without parent_prep, or a dependency
// referencing a missing topic. Never edits the upstream clone.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stageCounts, validateOverlay } from "./validate-overlay.mjs";

export const PINNED_COMMIT = "d0e68328407b5c60a45f1e40bc0ef3a4e601284e";
export const UPSTREAM_URL = "https://github.com/withmarbleapp/os-taxonomy";
const TOPIC_FIELDS = [
  "id", "name", "description", "type", "subject", "domain",
  "ageRangeStart", "ageRangeEnd", "evidence", "assessmentPrompt",
];
const DEPENDENCY_FIELDS = ["topicId", "prerequisiteId", "strength", "reason"];
const CLUSTER_FIELDS = ["subject", "domain", "ageRangeStart", "summary"];

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}
function pick(obj, fields) {
  const out = {};
  for (const f of fields) out[f] = obj[f] ?? null;
  return out;
}
function fail(msg) {
  console.error(`FAIL — ${msg}`);
  process.exit(1);
}

function main() {
  const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const args = process.argv.slice(2);
  const positional = args.filter((a) => !a.startsWith("--"));
  const flag = (name) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : null;
  };
  const upstreamDir = positional[0]
    ? path.resolve(positional[0])
    : path.join(repoRoot, "..", "os-taxonomy");
  const overlayPath = flag("overlay")
    ? path.resolve(flag("overlay"))
    : path.join(repoRoot, "data", "sayers-overlay.json");
  const outPath = flag("out")
    ? path.resolve(flag("out"))
    : path.join(repoRoot, "dist", "site-payload.json");
  const noPinCheck = args.includes("--no-pin-check");

  const dataDir = path.join(upstreamDir, "data");

  // 1. Pin check (git HEAD of the clone must be the pinned commit).
  let head = null;
  try {
    head = execFileSync("git", ["-C", upstreamDir, "rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    head = null;
  }
  if (!noPinCheck && head !== PINNED_COMMIT) {
    fail(
      `upstream HEAD is ${head ?? "(no git)"}, expected pinned ${PINNED_COMMIT}. ` +
        `Clone ${UPSTREAM_URL} at that commit, or pass --no-pin-check to override deliberately.`,
    );
  }

  // 2. Checksum + count check against the upstream manifest.
  const manifest = JSON.parse(readFileSync(path.join(dataDir, "manifest.json"), "utf8"));
  for (const name of ["topics.json", "dependencies.json", "clusters.json"]) {
    const expected = manifest.files?.[name];
    const actual = sha256(path.join(dataDir, name));
    if (!expected || actual !== expected.sha256) {
      fail(`${name} sha256 ${actual} does not match manifest.json (${expected?.sha256 ?? "missing"})`);
    }
  }
  const topicsRaw = JSON.parse(readFileSync(path.join(dataDir, "topics.json"), "utf8"));
  const depsRaw = JSON.parse(readFileSync(path.join(dataDir, "dependencies.json"), "utf8"));
  const topics = topicsRaw.topics ?? topicsRaw;
  const dependencies = depsRaw.dependencies ?? depsRaw;
  if (topics.length !== manifest.counts.topics) {
    fail(`topic count ${topics.length} != manifest ${manifest.counts.topics}`);
  }
  if (dependencies.length !== manifest.counts.dependencies) {
    fail(`dependency count ${dependencies.length} != manifest ${manifest.counts.dependencies}`);
  }
  const clustersRaw = JSON.parse(readFileSync(path.join(dataDir, "clusters.json"), "utf8"));
  const clusters = clustersRaw.clusters ?? clustersRaw;
  if (clusters.length !== manifest.counts.clusters) {
    fail(`cluster count ${clusters.length} != manifest ${manifest.counts.clusters}`);
  }

  // 3. Overlay validation (IDs resolve, stages/tools valid, dialectic prep).
  const rawText = readFileSync(overlayPath, "utf8");
  const overlay = JSON.parse(rawText);
  const topicIds = new Set(topics.map((t) => t.id));
  const errors = validateOverlay(overlay, topicIds, rawText);
  if (errors.length > 0) {
    for (const e of errors) console.error(`  - ${e}`);
    fail(`overlay validation failed (${errors.length} error(s)); payload not written`);
  }

  // 4. Referential integrity of the slim dependency copy.
  for (const d of dependencies) {
    if (!topicIds.has(d.topicId)) fail(`dependency references missing topicId ${d.topicId}`);
    if (!topicIds.has(d.prerequisiteId)) fail(`dependency references missing prerequisiteId ${d.prerequisiteId}`);
  }

  // 5. Join by ID and write the payload (deterministic: no timestamps).
  const counts = stageCounts(overlay);
  const payload = {
    meta: {
      upstream: UPSTREAM_URL,
      upstreamCommit: head ?? PINNED_COMMIT,
      pinChecked: !noPinCheck,
      topicsSha256: manifest.files["topics.json"].sha256,
      dependenciesSha256: manifest.files["dependencies.json"].sha256,
      clustersSha256: manifest.files["clusters.json"].sha256,
      counts: {
        topics: topics.length,
        dependencies: dependencies.length,
        tagged: Object.keys(overlay).length,
        untagged: topics.length - Object.keys(overlay).length,
        byPrimaryStage: { ...counts, untagged: topics.length - Object.keys(overlay).length },
      },
    },
    topics: topics.map((t) => ({ ...pick(t, TOPIC_FIELDS), sayers: overlay[t.id] ?? null })),
    dependencies: dependencies.map((d) => pick(d, DEPENDENCY_FIELDS)),
    clusters: clusters.map((c) => pick(c, CLUSTER_FIELDS)),
  };

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(payload) + "\n");
  const bytes = readFileSync(outPath).length;
  console.log(
    `OK — wrote ${path.relative(repoRoot, outPath)} (${(bytes / 1024 / 1024).toFixed(2)} MB): ` +
      `${topics.length} topics, ${dependencies.length} dependencies, ` +
      `${Object.keys(overlay).length} tagged (grammar=${counts.grammar} dialectic=${counts.dialectic} ` +
      `rhetoric=${counts.rhetoric} cross-stage=${counts["cross-stage"]}), ` +
      `${topics.length - Object.keys(overlay).length} untagged.`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
