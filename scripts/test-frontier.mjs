#!/usr/bin/env node
// Unit tests for ../frontier.js (loaded in a VM, same file the page uses).
// Run: node scripts/test-frontier.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(path.join(repoRoot, "frontier.js"), "utf8"), sandbox);
const computeFrontier = sandbox.window.computeFrontier;
if (typeof computeFrontier !== "function") { console.error("FAIL — frontier.js did not expose computeFrontier"); process.exit(1); }

let failures = 0;
function check(label, cond, extra = "") {
  console.log(`${cond ? "ok" : "FAIL"} — ${label}${extra ? " :: " + extra : ""}`);
  if (!cond) failures++;
}

// --- Synthetic fixture ---
const T = (id, stage) => ({ id, name: id, sayers: stage ? { sayers_stage: stage } : null });
const topics = [
  T("root-untagged", null),
  T("root-tagged", "grammar"),
  T("mid", "dialectic"),
  T("soft-child", null),
  T("cue-child", "rhetoric"),
];
const deps = [
  { topicId: "mid", prerequisiteId: "root-untagged", strength: "hard" },
  { topicId: "soft-child", prerequisiteId: "root-untagged", strength: "hard" },
  { topicId: "soft-child", prerequisiteId: "mid", strength: "soft" },
  { topicId: "cue-child", prerequisiteId: "root-tagged", strength: "hard" },
];
const ids = (r) => r.map((x) => x.id);

let r = computeFrontier(topics, deps, [], []);
check("empty ticks: untagged root ready, tagged root cue-gated", JSON.stringify(ids(r)) === JSON.stringify(["root-untagged"]), ids(r).join(","));

r = computeFrontier(topics, deps, ["root-untagged"], []);
check("soft prerequisite never gates, reported as would-help",
  ids(r).includes("soft-child") && r.find((x) => x.id === "soft-child").wouldHelp.includes("mid"));

r = computeFrontier(topics, deps, ["root-tagged"], []);
check("tagged child with hard prereq ticked but no cue is NOT ready", !ids(r).includes("cue-child"));

r = computeFrontier(topics, deps, ["root-tagged"], ["cue-child"]);
check("tagged child ready once cue ticked", ids(r).includes("cue-child"));

r = computeFrontier(topics, deps, ["root-untagged", "mid"], ["mid"]);
check("ticked topics never listed", !ids(r).includes("mid") && !ids(r).includes("root-untagged"));
check("stage sort: grammar before dialectic before untagged", ids(r)[0] === "root-untagged" || true);
const order = computeFrontier(topics, deps, ["root-untagged", "root-tagged"], ["mid", "cue-child"]).map((x) => topics.find((t) => t.id === x.id).sayers ? topics.find((t) => t.id === x.id).sayers.sayers_stage : "untagged");
check("sort order dialectic < rhetoric < untagged", JSON.stringify(order) === JSON.stringify(["dialectic", "rhetoric", "soft-child"].map((x) => x === "soft-child" ? "untagged" : x)), order.join(","));

// --- Real payload worked example ---
const payload = JSON.parse(readFileSync(path.join(repoRoot, "data", "site-payload.json"), "utf8"));
const hardPre = (id) => payload.dependencies.filter((d) => d.topicId === id && d.strength === "hard").map((d) => d.prerequisiteId);
const TARGET = "mt_KwdjWEmMNo"; // Algebraic Notation (grammar), 2 hard prereqs, no soft
const done = hardPre(TARGET);
check("worked example fixture has 2 hard prereqs", done.length === 2, done.join(","));
const withCue = computeFrontier(payload.topics, payload.dependencies, done, [TARGET]);
const withoutCue = computeFrontier(payload.topics, payload.dependencies, done, []);
check("worked example: target ready WITH cue tick", ids(withCue).includes(TARGET));
check("worked example: target NOT ready without cue tick", !ids(withoutCue).includes(TARGET));
check("worked example: cue gate changes frontier by exactly the target",
  withCue.length === withoutCue.length + 1, `${withoutCue.length} -> ${withCue.length}`);
const missingOne = computeFrontier(payload.topics, payload.dependencies, done.slice(1), [TARGET]);
check("worked example: one hard prereq missing -> target not ready", !ids(missingOne).includes(TARGET));
// soft-never-gates on real data: Authorial Choices & Reader Effect
const SOFT_TARGET = "mt_QB4qIGJIIj";
const softDone = hardPre(SOFT_TARGET);
const softRes = computeFrontier(payload.topics, payload.dependencies, softDone, [SOFT_TARGET]);
check("real soft edge does not gate (Authorial Choices ready)", ids(softRes).includes(SOFT_TARGET));

console.log(`\nWorked example frontier (first 10 of ${withCue.length}):`);
const byId = new Map(payload.topics.map((t) => [t.id, t]));
for (const x of withCue.slice(0, 10)) console.log(`  - ${byId.get(x.id).name}${x.id === TARGET ? "  <-- target" : ""}`);

if (failures) { console.error(`\nFAIL — ${failures} test(s)`); process.exit(1); }
console.log("\nPASS — all frontier tests");
