# Upstream pin and data notes

## Pinned upstream

| Item | Value |
| --- | --- |
| Upstream repo | https://github.com/withmarbleapp/os-taxonomy |
| Pinned commit | `d0e68328407b5c60a45f1e40bc0ef3a4e601284e` |
| Commit title/date | "Wave 5 polish: cross-domain deduplication & zero backwards hard edges (#183)", 2026-11-30 |
| Default local clone | `../os-taxonomy` beside this repo (created/fetched by `scripts/fetch-upstream.mjs`) |
| Manifest generatedAt | 2026-11-02T21:58:14.606Z |
| Topics / dependencies | 1,810 / 3,796 (2,162 hard, 1,634 soft) |

Trust `data/manifest.json` and the data files, not the upstream README headline
counts (which are stale at this commit).

## Checksums (from upstream `data/manifest.json`, verified locally)

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `topics.json` | 2,799,138 | `f81676d305ecdaaff44e958747dc454c225debd431ecfd6a56c88ba0e12cf63e` |
| `dependencies.json` | 825,848 | `feadbe9b81af289b4928b4c9bcc0981ef33d0f01d85d4155bd6d86bf0bfd8771` |

Verify with the upstream validator (read-only, run inside the clone):

```
node scripts/validate.mjs
# ✓ valid — 1810 topics, 3796 dependencies, 8721 standards, 177 clusters,
#   1790 research records. Referential integrity + checksums OK.
```

Verified 2026-12-15 at the pinned commit. `scripts/build-site.mjs` re-checks
both SHA-256 values and the manifest counts on every build, and refuses to
run against a clone whose `HEAD` is not the pinned commit (override with
`--no-pin-check` only deliberately, then update this file).

## What we ship, what we exclude

Shipped (slim fields only, values unedited):

- From `topics.json`: `id`, `name`, `description`, `type`, `subject`, `domain`,
  `ageRangeStart`, `ageRangeEnd`, `evidence`, `assessmentPrompt`.
- From `dependencies.json`: `topicId`, `prerequisiteId`, `strength`, `reason`.
- From `clusters.json` (177 parent-facing summaries, CC BY-SA 4.0 Marble text):
  `subject`, `domain`, `ageRangeStart`, `summary`. They feed the Progress
  tab. They cover 42 of the 74 domains and age bands 5–10 only, so the page
  falls back to a plain list of topic names where no summary exists or where
  the nearest summary was written for a child more than a year older. The
  build verifies the file's SHA-256 and count against the manifest.
- Our own `data/sayers-overlay.json`, joined by `mt_` ID at build time.

Overlay semantics: a tag does **not** give a topic an inherent Sayers stage.
It records the tool work (store/test/say) the child practises on that piece
of material, in tool order — Marble topics are the material/grist, forged
tools are the point (see `docs/SAYERS-ALIGNMENT.md`). The same material can
be stored first and argued with later; the primary tag names the first tool
work the topic's own evidence describes.

Excluded: `teaching-research.json` (~30 MB), `archived-teaching-research.json`,
`curriculum-standards.json` (third-party framework texts under separate
licences — see upstream `PROVENANCE.md`; we ship none of that text),
`curriculum-alignments.json`, embeddings.

## Licences

Marble Skill Taxonomy (v1) · © Generative Spark, Inc. (Marble) ·
https://withmarble.com · licensed under ODbL 1.0 (database) and CC BY-SA 4.0
(content).

| Part | Licence | File |
| --- | --- | --- |
| Database (slim topics/dependencies copy) | ODbL 1.0 | `LICENSE` (upstream text) |
| Marble-authored text (names, descriptions, evidence, prompts) | CC BY-SA 4.0 | `LICENSE-CONTENT` (upstream text) |
| Our code and overlay | GNU AGPL v3.0 | `LICENSE-CODE` (repo owner's choice; the original agent instruction suggested MIT/Apache-2.0 — superseded by the owner) |

Share-alike applies to derivative databases/content. The Sayers overlay is
keyed by upstream `mt_` IDs and is published under AGPL-3.0 as part of this
repo; downstream redistribution of the combined payload must honour all three
licences above.

## Build and validate

```
npm run fetch-upstream   # clone/fetch ../os-taxonomy at the pinned commit
npm run validate         # overlay IDs and fields
npm test                 # frontier and progress unit tests
npm run build            # rebuild committed data/site-payload.json
npm run check            # validate + tests + payload-drift check (CI runs this)
```

The underlying node scripts are stdlib only:

```
node scripts/fetch-upstream.mjs [targetDir]
node scripts/validate-overlay.mjs [upstreamDir] [overlayPath]
node scripts/test-frontier.mjs
node scripts/test-progress.mjs
node scripts/check-payload.mjs [upstreamDir]
node scripts/build-site.mjs [upstreamDir] [--overlay=path] [--out=path] [--no-pin-check]
```

Defaults resolve the upstream clone as `../os-taxonomy` beside this repo.
`npm run build` writes the compact committed `data/site-payload.json`; the
script default writes `dist/site-payload.json` (gitignored). The build fails
on: checksum/count mismatch, wrong upstream HEAD, unknown overlay ID, invalid
stage/tool/status, duplicate overlay ID, dialectic tag without `parent_prep`,
or a dependency referencing a missing topic. `scripts/check-payload.mjs`
rebuilds to a temp file and fails if the committed payload has drifted.
GitHub Actions runs the same check on push and pull request. Untagged topics
ship with `"sayers": null` (rendered "not tagged yet").

## Bumping the pin (future)

1. Check out the new commit in the upstream clone; run `node scripts/validate.mjs`.
2. Update the commit, counts and SHA-256 table above.
3. Update `PINNED_COMMIT` in `scripts/build-site.mjs`.
4. Run `npm run validate` — retired upstream IDs are flagged by ID, never
   silently dropped; retag or remove them deliberately.
5. Run `npm run build` to regenerate `data/site-payload.json`, then
   `npm run check` and commit both the overlay and payload changes.
