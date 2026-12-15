// Ready-for-next frontier (Chunk 3). Pure function, no DOM access:
// the page loads this as a classic script (window.computeFrontier),
// scripts/test-frontier.mjs loads the same file in a VM to unit-test it.
//
// Rules (Sayers-aligned, essay p.18 — never "behind"):
// - A topic is ready when every HARD prerequisite is ticked "can do unaided".
// - SOFT prerequisites never gate; unticked ones are reported as would-help.
// - A tagged topic additionally needs its readiness cue ticked (observed at
//   home): graph-ready is not tool-ready. Untagged topics have no cue gate.
// - Ticked topics themselves are never listed.
function computeFrontier(topics, dependencies, doneIds, cueIds) {
  var done = doneIds instanceof Set ? doneIds : new Set(doneIds || []);
  var cues = cueIds instanceof Set ? cueIds : new Set(cueIds || []);
  var stageOrder = { grammar: 0, dialectic: 1, rhetoric: 2, "cross-stage": 3 };
  var hard = {}, soft = {};
  dependencies.forEach(function (d) {
    if (d.strength === "hard") { (hard[d.topicId] = hard[d.topicId] || []).push(d.prerequisiteId); }
    else { (soft[d.topicId] = soft[d.topicId] || []).push(d.prerequisiteId); }
  });
  var ready = [];
  topics.forEach(function (t) {
    if (done.has(t.id)) return;
    var hs = hard[t.id] || [];
    for (var i = 0; i < hs.length; i++) { if (!done.has(hs[i])) return; }
    if (t.sayers && !cues.has(t.id)) return;
    ready.push({
      id: t.id,
      wouldHelp: (soft[t.id] || []).filter(function (p) { return !done.has(p); }),
    });
  });
  var byId = {};
  topics.forEach(function (t) { byId[t.id] = t; });
  ready.sort(function (a, b) {
    var sa = byId[a.id].sayers ? stageOrder[byId[a.id].sayers.sayers_stage] : 4;
    var sb = byId[b.id].sayers ? stageOrder[byId[b.id].sayers.sayers_stage] : 4;
    if (sa !== sb) return sa - sb;
    return byId[a.id].name.localeCompare(byId[b.id].name);
  });
  return ready;
}
if (typeof window !== "undefined") { window.computeFrontier = computeFrontier; }
