# Lost Tools Taxonomy

Dorothy Sayers argued in 1947 that schools teach subjects but fail to teach
*how to learn*: "the sole true end of education is simply this: to teach men
how to learn for themselves." Her three tools — store (Grammar), test
(Dialectic), say (Rhetoric) — are not subjects but *methods of dealing with
any subject*, forged first, in that order, on whatever material comes handy.
This project puts those tools on top of the open Marble Skill Taxonomy graph
as a colour, filter and readiness lens, without changing one Marble topic,
ID or edge. Marble supplies material and prerequisite order; the overlay
records the *tool work practised* on that material. Success is not subject
coverage — it is a child tackling a new subject unaided. See
[`docs/SAYERS-ALIGNMENT.md`](docs/SAYERS-ALIGNMENT.md).

A homeschool resource: the parent/educator is the teacher, and parents do
the tool exercises first, daily — that is a prerequisite, not an enhancement.
Latin and/or Greek, and Classical Chinese for the ancient texts behind Asian
civilisations, form the classical language spine: the store-tool material
the child will one day read unaided (see
[`docs/LANGUAGE-SPINE.md`](docs/LANGUAGE-SPINE.md)).

**Status: Chunk 4 complete — site polished (accessibility pass, screenshots)
and acceptance-checked; 227 tags drafted (all META + LANGUAGE topics),
awaiting home review before any flips to `reviewed`.** Ready-for-next
frontier with local ticks, export/import/clear (`frontier.js`, unit-tested
in `scripts/test-frontier.mjs`). Stage placement
follows Sayers' stated age bands (Grammar from the earliest chanting years,
formal sketch ≈9–11; Dialectic ≈12–14; Rhetoric from ≈14), confirmed by
readiness cues; Marble ages are secondary. Live site via GitHub Pages from
this repo's root: https://tmfnk.github.io/Lost-Tools-Taxonomy/

## Screenshots

![Home: the three tools, parent-first practice, language spine](screenshots/site-top.png)

![Topic panel: readiness cue gate, parent prep, ticks](screenshots/topic-panel.png)

## How the overlay works

- [`data/sayers-overlay.json`](data/sayers-overlay.json) is our only added
  data: one entry per `mt_` ID naming the tool work practised on that
  material — stage, tool, a parent-visible readiness cue, a one-line reason,
  and `parent_prep` (Sayers: the teacher does the discipline first). A cue
  counts only when the child does the operation unaided, ideally once on new
  material. New tags are `draft` until a human flips them to `reviewed`.
  Tags are justified per topic, never by subject or type alone.
- Tags cover all 141 META topics (tool work by definition) and all 85
  LANGUAGE topics (terminology/notation stock), each classified by the
  dominant operation in its own evidence — 227 draft tags in total. The
  remaining 1,583 topics are deliberately untagged until evidence-based
  tagging reaches them; untagged renders as untagged — never guessed.
- [`scripts/build-site.mjs`](scripts/build-site.mjs) joins a slim copy of the
  pinned upstream topics/dependencies to the overlay by ID.

## Upstream pin and licences

Pinned to `withmarbleapp/os-taxonomy` commit
`d0e68328407b5c60a45f1e40bc0ef3a4e601284e` (1,810 topics, 3,796
dependencies). Details, checksums and exclusions: [`docs/UPSTREAM.md`](docs/UPSTREAM.md).

Marble Skill Taxonomy (v1) · © Generative Spark, Inc. (Marble) ·
https://withmarble.com · licensed under ODbL 1.0 (database) and CC BY-SA 4.0
(content). Our code and overlay: GNU AGPL v3.0. See `LICENSE`,
`LICENSE-CONTENT`, `LICENSE-CODE`.

## Run locally

```
node scripts/validate-overlay.mjs ../os-taxonomy
node scripts/build-site.mjs ../os-taxonomy --out=data/site-payload.json
node scripts/test-frontier.mjs   # unit tests for the ready-next computation
python3 -m http.server   # then open http://localhost:8000 — file:// will not fetch the payload
```

Design reasoning: [`docs/SAYERS-ALIGNMENT.md`](docs/SAYERS-ALIGNMENT.md)
(tenets + audit), [`docs/LANGUAGE-SPINE.md`](docs/LANGUAGE-SPINE.md)
(Latin/Greek/Classical Chinese + parent prerequisite),
[`docs/PROOF-AND-ITERATION.md`](docs/PROOF-AND-ITERATION.md) (what would
count as the tools transferring, and how tags iterate). Marble version bumps
are maintenance only — see the pin-bump checklist in
[`docs/UPSTREAM.md`](docs/UPSTREAM.md).

## What this deliberately does not do

No accounts, no backend, no child data leaving the browser, no live AI, and
the upstream taxonomy is never edited. Mastery ticks (in the later website
chunks) mean "observed unaided at home", stored only in local browser
storage, with export/import/clear.
