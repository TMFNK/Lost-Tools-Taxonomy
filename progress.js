// Parent dashboard logic. Pure functions, no DOM access: the page loads this
// as a classic script (window.LTProgress), scripts/test-progress.mjs loads the
// same file in a VM to unit-test it.
//
// Scope rule: with a child age set, a topic is "in scope" when Marble first
// introduces it at or below that age, or when the parent has already ticked it
// (a ticked topic never disappears from the numbers). With no age, or with
// includeOlder, every topic is in scope.
(function () {
  function scopeTopics(topics, age, doneIds, includeOlder) {
    if (age == null || includeOlder) return topics.slice();
    var done = doneIds instanceof Set ? doneIds : new Set(doneIds || []);
    return topics.filter(function (t) { return t.ageRangeStart <= age || done.has(t.id); });
  }

  // Subjects -> domains with ticked / total counts, over the topics given.
  // Subjects sort by total desc, domains by earliest Marble age then name.
  function rollup(topics, doneIds) {
    var done = doneIds instanceof Set ? doneIds : new Set(doneIds || []);
    var subjects = {};
    topics.forEach(function (t) {
      var s = subjects[t.subject] || (subjects[t.subject] = { subject: t.subject, total: 0, done: 0, domains: {} });
      var dName = t.domain || "Other";
      var d = s.domains[dName] || (s.domains[dName] = { domain: dName, total: 0, done: 0, minAge: t.ageRangeStart, ids: [] });
      s.total++; d.total++; d.ids.push(t.id);
      if (t.ageRangeStart < d.minAge) d.minAge = t.ageRangeStart;
      if (done.has(t.id)) { s.done++; d.done++; }
    });
    return Object.keys(subjects).map(function (k) {
      var s = subjects[k];
      s.domains = Object.keys(s.domains).map(function (dk) { return s.domains[dk]; })
        .sort(function (a, b) { return a.minAge - b.minAge || a.domain.localeCompare(b.domain); });
      return s;
    }).sort(function (a, b) { return b.total - a.total || a.subject.localeCompare(b.subject); });
  }

  // Marble's parent summary for a subject+domain: the one written for the
  // greatest age band <= the child's age. If every band starts after the
  // child's age, the youngest is used only when it is at most one year ahead;
  // a summary written for a much older child would mislead, so return null.
  // No age: the youngest band. No bands for the domain: null.
  function pickCluster(clusters, subject, domain, age) {
    var mine = (clusters || []).filter(function (c) { return c.subject === subject && c.domain === domain; })
      .sort(function (a, b) { return a.ageRangeStart - b.ageRangeStart; });
    if (!mine.length) return null;
    if (age == null) return mine[0];
    if (mine[0].ageRangeStart > age + 1) return null;
    var best = mine[0];
    mine.forEach(function (c) { if (c.ageRangeStart <= age) best = c; });
    return best;
  }

  function dayNumber(iso) {
    var p = iso.split("-").map(Number);
    return Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
  }

  // Ticks per 7-day block ending today, oldest first. Dates are ISO strings
  // keyed by topic id. Ticks older than the window are ignored.
  function weeklyCounts(dates, todayIso, weeks) {
    var out = [];
    for (var i = 0; i < weeks; i++) out.push(0);
    var today = dayNumber(todayIso);
    Object.keys(dates || {}).forEach(function (id) {
      var iso = dates[id];
      if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
      var ago = today - dayNumber(iso);
      if (ago < 0 || ago >= weeks * 7) return;
      out[weeks - 1 - Math.floor(ago / 7)]++;
    });
    return out;
  }

  // Most recent ticks first (ties by id for a stable order).
  function recentTicks(dates, limit) {
    return Object.keys(dates || {})
      .filter(function (id) { return typeof dates[id] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dates[id]); })
      .sort(function (a, b) { return dates[a] < dates[b] ? 1 : dates[a] > dates[b] ? -1 : a < b ? -1 : 1; })
      .slice(0, limit)
      .map(function (id) { return { id: id, date: dates[id] }; });
  }

  // Whole days since an ISO timestamp or date, or null if unparseable.
  function daysSince(isoLike, todayIso) {
    if (!isoLike) return null;
    var day = String(isoLike).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    return dayNumber(todayIso) - dayNumber(day);
  }

  var api = { scopeTopics: scopeTopics, rollup: rollup, pickCluster: pickCluster, weeklyCounts: weeklyCounts, recentTicks: recentTicks, daysSince: daysSince };
  if (typeof window !== "undefined") { window.LTProgress = api; }
})();
