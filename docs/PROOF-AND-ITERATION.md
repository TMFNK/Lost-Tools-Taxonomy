# What we are trying to prove, and how we iterate

Project direction (2026-12-15): aligning with Sayers' essay, not with Marble's
subject-and-tag ideology. Marble updates are maintenance (pin bumps), not the
roadmap. The aim: cultivate children who are **masters of the lost tools of
learning**.

## The claim under test

A homeschool that organises daily work by *tools* — store, then test, then
say, gated by observed readiness cues, practised daily by the parent first,
on classical-language spine material plus whatever Marble material serves —
produces children who can **tackle a new subject unaided**: define its terms,
store its forms accurately, test its claims, and explain/defend a position
on it to a real listener. The competing organisation (Sayers' target) is
subject coverage: many subjects, each remembered as material, none as method
— which she predicts leaves the adult unable to transfer (essay pp.6, 18–19).

We are **not** trying to prove: that Marble's graph is correct, that Latin
halves labour (p.11) or that tool-users learn in a quarter of the effort
(p.19) as measured facts, or that any tag certifies mastery. Those remain
Sayers' assertions, in her voice.

## Observable iteration signals

The site records what a parent can tick: dated topic observations ("can do
unaided" and "readiness cue observed") and a dated log of daily parent
practice. Everything is stored locally in the browser and can be exported as
JSON. Transfer probes and symptom trends stay the parent's own observation,
not automated scores.

1. **Transfer probes (the core test).** Periodically hand the child genuinely
   new material — a new short text, topic or problem never taught — and
   watch unaided: Does she store it accurately (say it back in order)? Does
   he define terms and spot the bad inference? Can she narrate it to a
   listener and answer questions? Tool mastery that only works on taught
   examples has failed the piano test (p.6) and the material/parent exercise
   changes.
2. **Readiness cues observed in the wild.** A `draft` tag earns `reviewed`
   only after a parent has actually seen its cue unaided at home (Beijing's
   reviewed-vs-machine honesty, adapted). Cues never observed after honest
   attempts get retagged or dropped — tags follow home evidence, not theory.
3. **Symptoms checklist trend.** Sayers' symptoms (pp.3–6) run backwards:
   shifting term meanings, can't find the passage / judge the sound book,
   sat-in-subjects silos. Fewer symptoms on new material = tools transferring.
4. **Parent practice is the leading indicator.** Daily parent-first exercises
   (all three tools + spine languages) are mandatory in this project; weeks
   where parent practice lapses predict child stalls. Burden is monitored
   honestly: prep that never happens gets simplified, not silently skipped
   and still claimed.

## Iteration loop

1. Tag 20 topics first (done, draft) → use at home → review tags against
   observed cues → flip to `reviewed` or retag.
2. Expand only into candidate pools where tool work is visible in evidence
   (META/LANGUAGE first — drafted 2026-12-15, 227 tags total, all still
   `draft` until home-observed), same draft→reviewed gate. Tags record tool
   work and sit on Marble topics with the topic's own Marble age range;
   Sayers' age bands (Grammar ≈9–11 formal sketch, Dialectic ≈12–14, Rhetoric
   from ≈14; pp.11, 18) stay background sketch, not placement rules, and the
   readiness cue plus home observation decide fit. Spine material grows in
   its own `lt_` namespace with bridge edges, never as invented `mt_` IDs.
3. Marble pin bumps: run the `docs/UPSTREAM.md` bump checklist, revalidate
   overlay IDs, retag retired topics deliberately. Sync is upkeep; the
   roadmap is set by items 1–4 above.
4. The progress record serves this loop: panel ticks mean "observed unaided
   at home" plus a separate readiness-cue tick gating the frontier
   (`frontier.js`, unit-tested by `scripts/test-frontier.mjs` — worked
   example: Algebraic Notation enters the frontier at 249 only when its cue
   is ticked, 248 without). Ticked topics and observed cues keep their dates,
   and the three daily parent-practice boxes are logged by local date, shown
   as a seven-day strip and current streak. The Progress tab rolls ticks up
   by subject and domain (`progress.js`, unit-tested by
   `scripts/test-progress.mjs`), scoped to the topics Marble introduces up
   to the child's age, with Marble's parent summaries beside each domain.
   Each child has their own ticks; parent practice is the household's.
   Export writes a dated version-3 JSON file (summary, age, done/cues,
   observation dates, full parent-practice log); version-1 and -2 files
   still import. Import replaces that child's local progress after
   confirmation and merges the practice log; clear removes everything;
   nothing leaves the browser and the child's name is never exported.

## Failure signals that force changes

- Child performs every taught example, fails every new one → cues/material
  too subject-bound; rotate material, keep tools.
- Parent prep routinely skipped → exercises too heavy; shorten, don't drop
  the parent-first rule.
- Tags feel like subject labels in use → retag by observed work or untag.
- Spine language becomes its own silo subject → reconnect it as store
  material for test/say work in other subjects (essay p.8).
