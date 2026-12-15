# Lost Tools Taxonomy

A homeschool learning framework built on Dorothy Sayers' essay "The Lost
Tools of Learning" (Oxford, 1947). It places her three tools of learning over
the open Marble Skill Taxonomy graph, so a parent can see what tool work a
child is ready to practise on any topic next, and what readiness looks like
at the kitchen table.

Live site: https://tmfnk.github.io/Lost-Tools-Taxonomy/

## About

Sayers' complaint in 1947 was simple. Schools teach subjects. They rarely
teach children how to learn, how to test an argument, or how to say what they
think clearly. A pupil can memorise enough for one subject and still be stuck
when the next subject arrives, because nobody taught the method that carried
him through the first one.

This project takes the opposite order. It starts with the tools. First a
child stores knowledge accurately. Then he learns to test it: define terms,
check statements, spot the bad argument. Then he learns to say it out loud to
a real listener and defend it under questioning. Marble topics supply the
material for that practice. They are never edited, renamed, or reordered.

The parent teaches at home, and the parent goes first. Daily practice by the
parent is a prerequisite in this project, not an optional extra. Sayers put
it plainly: teachers must have done the discipline themselves before they set
it for anybody else.

## Description

The site works from a small overlay file, `data/sayers-overlay.json`, joined
to a slim copy of the Marble graph at build time. Each tagged topic records
the tool work practised on that material, a readiness cue a parent can
actually observe, a one-line reason tied to the topic's own evidence, and
parent preparation for the harder tags. Untagged topics say so. Nothing is
guessed.

| Stage | Tool | Child in Sayers' essay | Sayers' sketch of ages |
| --- | --- | --- | --- |
| Grammar | store | Poll-parrot, happy to recite and resisting "why" | From the earliest chanting years; formal sketch about 9 to 11 |
| Dialectic | test | Pert, arguing back and asking how you know | About 12 to 14 |
| Rhetoric | say | Poetic, wanting a hearing and revising for effect | From about 14 |

A tag names the tool work a Marble topic gives practice in, not a grade
level. Tags sit on the Marble topics themselves: Marble's own age range
stays with each topic and is shown on every panel. Many tagged topics are
younger than Sayers' sketch, because a child can practise a tool move early.
Her ages are a sketch from the essay, not a timetable; the readiness cue and
the parent's observation decide what fits a child.

What the site does:

- Browse all 1,810 Marble topics by tool, subject, type, or search, in a list
  or on a simple map. Colour means tool work, never subject worth.
- Open any topic to see its description, evidence to watch for, an assessment
  question, what must come first, and what it unlocks next.
- Tick topics your child can do unaided at home, plus the readiness cue where
  one exists. Tagged topics whose hard prerequisites are ticked, with the cue
  observed, appear under "Ready for next". Soft prerequisites are shown as
  "would help" and never block anything.
- Follow the symptoms checklist. If a child cannot define terms, the test
  tool needs work. If he cannot hold a listener, the say habit needs work.
  Sayers herself listed symptoms before syllabuses.
- Work from the classical language spine: Latin and/or Greek, and Classical
  Chinese for the ancient texts behind Asian civilisations. Marble contains
  no such language topics, so the spine is parallel material for the store
  tool, with the parent learning each day's material first.
- Keep a simple progress record: ticked topics with observation dates,
  readiness cues, and a dated log of daily parent practice, shown as a
  seven-day strip and current streak.

Ticks, cue dates, parent practice history, and the child's first name stay in
the browser's local storage. Export downloads a dated JSON copy (summary,
ticked topics and dates, cue dates, and parent practice log; the child's name
is never included). Import reads one back, including older version-1 exports.
Clear removes everything. There are no accounts and no server copy of
anything.

## Screenshots

![Home: the three tools, parent-first practice, language spine](screenshots/site-top.png)

![Topic panel: readiness cue gate, parent prep, ticks](screenshots/topic-panel.png)

## Status

The site is live. The overlay carries 227 draft tags: every Marble META
(141) and LANGUAGE (85) topic plus one PROCEDURAL Learning to Learn topic
(87 grammar, 128 dialectic, 12 rhetoric). The remaining 1,583 topics are
deliberately untagged until tagging reaches them on the same evidence-first
rule. Draft means draft: a tag flips to reviewed only after a parent has
actually seen the cue at home.

## Run locally

You need Node.js 18+ and the pinned upstream taxonomy clone (see "Data pin"
below). The helper fetches the upstream clone at the pinned commit:

```
npm run fetch-upstream   # clone/fetch ../os-taxonomy at the pinned commit
npm run validate         # check overlay IDs and fields
npm test                 # frontier unit tests
npm run build            # rebuild data/site-payload.json
npm run check            # validate + tests + payload-drift check
python3 -m http.server   # then open http://localhost:8000
```

The same node commands work directly:

```
node scripts/fetch-upstream.mjs ../os-taxonomy
node scripts/validate-overlay.mjs ../os-taxonomy
node scripts/test-frontier.mjs
node scripts/build-site.mjs ../os-taxonomy --out=data/site-payload.json
python3 -m http.server   # then open http://localhost:8000
```

GitHub Actions runs `npm run check` on every push and pull request: it
fetches the pinned upstream, validates the overlay, runs the tests, and
verifies the committed `data/site-payload.json` matches a fresh build.

Open the site over HTTP, not as a local file. The page fetches its data file,
and browsers will not allow that from `file://`.

## Data pin and licences

The payload is built from `withmarbleapp/os-taxonomy` at commit
`d0e68328407b5c60a45f1e40bc0ef3a4e601284e` (1,810 topics, 3,796 dependencies).
Checksums, slim field lists, exclusions, and the pin-bump checklist are in
[`docs/UPSTREAM.md`](docs/UPSTREAM.md). Upstream is read only. The build fails
loudly if checksums drift, if the clone is not at the pinned commit, or if an
overlay ID stops existing.

Marble Skill Taxonomy (v1) · © Generative Spark, Inc. (Marble) · https://withmarble.com · licensed under ODbL 1.0 (database) and CC BY-SA 4.0 (content).

| Part | Licence | File |
| --- | --- | --- |
| Database (slim topics and dependencies) | ODbL 1.0 | `LICENSE` |
| Marble-authored text | CC BY-SA 4.0 | `LICENSE-CONTENT` |
| Our code and overlay | GNU AGPL v3.0 | `LICENSE-CODE` |

No curriculum standards text is shipped. Those files carry third-party
licences of their own, and this project does not need them.

## Project documents

Longer reasoning lives in `docs/`, not in this README.

- [`docs/SAYERS-ALIGNMENT.md`](docs/SAYERS-ALIGNMENT.md) records the tenets of
  the 1947 essay, page by page, and how each one shaped the design.
- [`docs/LANGUAGE-SPINE.md`](docs/LANGUAGE-SPINE.md) covers Latin, Greek, and
  Classical Chinese, including how the three languages honestly differ and
  how the parent prerequisite works in practice.
- [`docs/PROOF-AND-ITERATION.md`](docs/PROOF-AND-ITERATION.md) states what the
  project is trying to prove (transfer to new subjects, unaided) and how tags
  get reviewed and improved from home observation.
- [`docs/UPSTREAM.md`](docs/UPSTREAM.md) is the data pin, checksum, and licence
  record.

## What this project does not do

- No accounts, no backend, no analytics, and no child data leaves the browser.
- No live AI. The site is static HTML, CSS, and JavaScript.
- No editing of Marble topics, IDs, or edges, and no invented topic IDs.
- No subject coverage scores, rankings, or "behind" labels. A topic that is
  not ready yet is simply not ready yet.
- No claims that draft tags are reviewed, that Sayers' percentage estimates
  are measured facts, or that any body endorses this project. Her guesses stay
  in her voice, in the design documents.
