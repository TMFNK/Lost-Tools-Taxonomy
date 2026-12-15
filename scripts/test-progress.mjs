#!/usr/bin/env node
// Unit tests for ../progress.js (loaded in a VM, same file the page uses).
// Run: node scripts/test-progress.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(readFileSync(path.join(repoRoot, "progress.js"), "utf8"), sandbox);
const P = sandbox.window.LTProgress;
if (!P) { console.error("FAIL — progress.js did not expose LTProgress"); process.exit(1); }

let failures = 0;
function check(label, cond, extra = "") {
  console.log(`${cond ? "ok" : "FAIL"} — ${label}${extra ? " :: " + extra : ""}`);
  if (!cond) failures++;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const T = (id, subject, domain, start) => ({ id, name: id, subject, domain, ageRangeStart: start, ageRangeEnd: start + 2 });
const topics = [
  T("m1", "Mathematics", "Counting", 5),
  T("m2", "Mathematics", "Counting", 6),
  T("m3", "Mathematics", "Fractions", 9),
  T("e1", "English", "Phonics", 5),
  T("s1", "Science", "Plants", 7),
];
const ids = (ts) => ts.map((t) => t.id);

// --- scopeTopics ---
check("no age: everything in scope", same(ids(P.scopeTopics(topics, null, [], false)), ["m1", "m2", "m3", "e1", "s1"]));
check("age 6: only topics introduced at or below 6", same(ids(P.scopeTopics(topics, 6, [], false)), ["m1", "m2", "e1"]));
check("age 6 + includeOlder: everything", ids(P.scopeTopics(topics, 6, [], true)).length === 5);
check("a ticked older topic stays in scope", same(ids(P.scopeTopics(topics, 6, new Set(["m3"]), false)), ["m1", "m2", "m3", "e1"]));

// --- rollup ---
const r = P.rollup(P.scopeTopics(topics, 6, new Set(["m1", "e1"]), false), new Set(["m1", "e1"]));
check("rollup: subjects sorted by size", same(r.map((s) => s.subject), ["Mathematics", "English"]));
check("rollup: maths 1 of 2 ticked", r[0].done === 1 && r[0].total === 2);
check("rollup: english 1 of 1 ticked", r[1].done === 1 && r[1].total === 1);
check("rollup: domain counts", r[0].domains.length === 1 && r[0].domains[0].domain === "Counting" && r[0].domains[0].done === 1);
const all = P.rollup(topics, []);
check("rollup: domains sorted by earliest age", same(all[0].domains.map((d) => d.domain), ["Counting", "Fractions"]));
check("rollup: nothing ticked gives zero done", all.every((s) => s.done === 0));

// --- pickCluster ---
const clusters = [
  { subject: "Mathematics", domain: "Counting", ageRangeStart: 5, summary: "five" },
  { subject: "Mathematics", domain: "Counting", ageRangeStart: 7, summary: "seven" },
  { subject: "Mathematics", domain: "Counting", ageRangeStart: 9, summary: "nine" },
];
check("cluster: exact age", P.pickCluster(clusters, "Mathematics", "Counting", 7).summary === "seven");
check("cluster: between bands takes the lower", P.pickCluster(clusters, "Mathematics", "Counting", 8).summary === "seven");
check("cluster: one year below the youngest band still takes it", P.pickCluster(clusters, "Mathematics", "Counting", 4).summary === "five");
check("cluster: more than a year below the youngest band is null", P.pickCluster(clusters, "Mathematics", "Counting", 3) === null);
check("cluster: above oldest band takes the oldest", P.pickCluster(clusters, "Mathematics", "Counting", 14).summary === "nine");
check("cluster: no age takes the youngest", P.pickCluster(clusters, "Mathematics", "Counting", null).summary === "five");
check("cluster: unknown domain is null", P.pickCluster(clusters, "Mathematics", "Fractions", 7) === null);

// --- weeklyCounts ---
const dates = { a: "2026-12-15", b: "2026-12-09", c: "2026-12-08", d: "2026-11-24", e: "2026-01-01", f: "2027-01-01", g: "nope" };
// today Tue 2026-12-15: week 0 = 12-09..12-15 (a,b), week 1 = 12-02..12-08 (c), 11-24 is 21 days ago -> week 3
check("weekly: bucket boundaries, window and bad dates", same(P.weeklyCounts(dates, "2026-12-15", 4), [1, 0, 1, 2]), JSON.stringify(P.weeklyCounts(dates, "2026-12-15", 4)));

// --- recentTicks ---
check("recent: newest first, limited", same(P.recentTicks({ x: "2026-12-01", y: "2026-12-10", z: "2026-12-05", bad: "x" }, 2), [{ id: "y", date: "2026-12-10" }, { id: "z", date: "2026-12-05" }]));

// --- daysSince ---
check("daysSince: ISO timestamp", P.daysSince("2026-12-01T10:00:00.000Z", "2026-12-15") === 14);
check("daysSince: null input", P.daysSince(null, "2026-12-15") === null);

if (failures) { console.error(`\nFAIL — ${failures} check(s) failed`); process.exit(1); }
console.log("\nPASS — all progress tests");
