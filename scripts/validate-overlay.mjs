#!/usr/bin/env node
// Validate data/sayers-overlay.json against the pinned upstream topic IDs.
// Usage: node scripts/validate-overlay.mjs [upstreamDir] [overlayPath]
// Defaults: upstreamDir = ../os-taxonomy (beside this repo), overlay = data/sayers-overlay.json
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const STAGES = ["grammar", "dialectic", "rhetoric", "cross-stage"];
export const TOOLS = ["store", "test", "say"];
export const STATUSES = ["draft", "reviewed"];
export const OVERLAY_FIELDS = [
  "sayers_stage",
  "sayers_stage_secondary",
  "tool",
  "readiness_cue",
  "parent_prep",
  "reason",
  "status",
];
// Primary stage -> the one tool it maps to. cross-stage is exempt (it may
// bridge a pair of tools, which its reason must name).
const STAGE_TOOL = { grammar: "store", dialectic: "test", rhetoric: "say" };

function isPlainObject(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function oneLine(v) {
  return typeof v === "string" && v.trim().length > 0 && !v.includes("\n");
}

// Returns a list of human-readable errors (empty = valid).
export function validateOverlay(overlay, topicIds, rawText = null) {
  const errors = [];
  if (!isPlainObject(overlay)) return ["overlay root is not a JSON object"];

  if (rawText !== null) {
    // JSON.parse silently drops duplicate keys; count mt_ keys in the raw
    // text at line starts so a duplicated entry cannot slip through.
    const rawKeys = [...rawText.matchAll(/^ {2}"(mt_[^"]+)"\s*:/gm)].map((m) => m[1]);
    if (rawKeys.length !== Object.keys(overlay).length) {
      errors.push(
        `duplicate overlay IDs in raw text: ${rawKeys.length} entries vs ${Object.keys(overlay).length} parsed keys`,
      );
    }
  }

  for (const [id, tag] of Object.entries(overlay)) {
    const at = `${id}: `;
    if (!id.startsWith("mt_")) errors.push(`${at}key does not look like an mt_ ID`);
    if (!topicIds.has(id)) errors.push(`${at}ID does not exist in upstream topics.json`);
    if (!isPlainObject(tag)) {
      errors.push(`${at}tag is not an object`);
      continue;
    }

    for (const f of Object.keys(tag)) {
      if (!OVERLAY_FIELDS.includes(f)) errors.push(`${at}unknown field "${f}"`);
    }
    for (const f of OVERLAY_FIELDS) {
      if (!(f in tag)) errors.push(`${at}missing field "${f}"`);
    }

    const stage = tag.sayers_stage;
    const secondary = tag.sayers_stage_secondary ?? null;
    if (!STAGES.includes(stage)) errors.push(`${at}invalid sayers_stage "${stage}"`);
    if (stage === "cross-stage") {
      if (secondary !== null) errors.push(`${at}cross-stage must have null secondary (name both tools in reason)`);
      const words = ["store", "test", "say", "grammar", "dialectic", "rhetoric"];
      const named = words.filter((w) => String(tag.reason ?? "").toLowerCase().includes(w));
      if (named.length < 2) errors.push(`${at}cross-stage reason must name the tools/stages it bridges`);
    } else if (secondary !== null) {
      if (!STAGES.includes(secondary) || secondary === "cross-stage") {
        errors.push(`${at}invalid sayers_stage_secondary "${secondary}"`);
      } else if (secondary === stage) {
        errors.push(`${at}secondary stage duplicates primary stage`);
      }
    }

    if (!TOOLS.includes(tag.tool)) {
      errors.push(`${at}invalid tool "${tag.tool}"`);
    } else if (stage in STAGE_TOOL && tag.tool !== STAGE_TOOL[stage]) {
      errors.push(`${at}tool "${tag.tool}" does not match primary stage "${stage}" (expected "${STAGE_TOOL[stage]}")`);
    }

    if (!oneLine(tag.readiness_cue)) errors.push(`${at}readiness_cue must be a non-empty one-liner`);
    if (!oneLine(tag.reason)) errors.push(`${at}reason must be a non-empty one-liner`);

    if (typeof tag.parent_prep !== "string") {
      errors.push(`${at}parent_prep must be a string (may be empty)`);
    } else if (stage === "dialectic" && tag.parent_prep.trim().length === 0) {
      errors.push(`${at}dialectic tags require parent_prep (the teacher does the discipline first)`);
    }

    if (!STATUSES.includes(tag.status)) errors.push(`${at}invalid status "${tag.status}" (want draft|reviewed)`);
  }
  return errors;
}

export function stageCounts(overlay) {
  const counts = { grammar: 0, dialectic: 0, rhetoric: 0, "cross-stage": 0 };
  for (const tag of Object.values(overlay)) {
    if (tag && tag.sayers_stage in counts) counts[tag.sayers_stage] += 1;
  }
  return counts;
}

function main() {
  const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const upstreamDir = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(repoRoot, "..", "os-taxonomy");
  const overlayPath = process.argv[3]
    ? path.resolve(process.argv[3])
    : path.join(repoRoot, "data", "sayers-overlay.json");

  const topicsRaw = JSON.parse(readFileSync(path.join(upstreamDir, "data", "topics.json"), "utf8"));
  const topics = topicsRaw.topics ?? topicsRaw;
  const topicIds = new Set(topics.map((t) => t.id));

  const rawText = readFileSync(overlayPath, "utf8");
  const overlay = JSON.parse(rawText);
  const errors = validateOverlay(overlay, topicIds, rawText);

  if (errors.length > 0) {
    console.error(`FAIL — ${errors.length} overlay error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  const counts = stageCounts(overlay);
  console.log(
    `PASS — ${Object.keys(overlay).length} overlay tags, all IDs resolve upstream. ` +
      `By primary stage: grammar=${counts.grammar} dialectic=${counts.dialectic} ` +
      `rhetoric=${counts.rhetoric} cross-stage=${counts["cross-stage"]}. ` +
      `Untagged upstream topics: ${topics.length - Object.keys(overlay).length} of ${topics.length}.`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
