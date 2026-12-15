# The classical language spine: Latin, Greek, Classical Chinese

Owner decision, 2026-12-15: Latin and/or Greek are critical — the backbone of
European civilisation — and Ancient (Classical) Chinese is equally critical
for reading the ancient texts that are the backbone of Asian civilisations.
Parents/educators must acquire the languages beforehand as a prerequisite.
This document records how that decision is built into the project honestly,
including where the three languages differ in ways that matter.

## Why a spine at all (Sayers, essay pp.11–13)

In Sayers' scheme the Grammar stage needs one inflected language learned
properly: its structure internalised by chanting and recitation while memory
is pleasurable, before analysis. She argues firmly for Latin grammar as that
discipline (p.11), with classical Greek as also worth saying (p.11) and
Russian as a more primitive-grammar alternative. The *tool* is store:
accurate forms held ready for Dialectic to work on. Any language material
can serve as the grist, but the spine languages are the project's chosen
grist — the texts the child will one day read unaided.

## The three spines and their honest differences

| | Latin | Greek (Ancient) | Classical Chinese |
| --- | --- | --- | --- |
| Type | Inflected (cases, conjugations) | Inflected (cases, conjugations, particles) | Analytic/logographic: no inflection; grammar in word order + particles (之乎者也矣焉) |
| Store work | Chant paradigms ("amo, amas, amat", p.12), declensions, memorised texts | Declensions/conjugations, memorised texts (e.g. Homer, Plato, NT passages) | Character stock + memorised texts recited aloud (e.g. Analects, 詩詞) |
| Civilisational texts | Rome, Church, Renaissance science — backbone of European learning | Homer, Plato/Aristotle, New Testament — the other root of European learning; also the source of scientific vocabulary | Analects, 史記, 詩經, Tang poetry — backbone texts of Chinese civilisation |
| Fit to Sayers' argument | Direct: her key exercise (p.12) | Same pattern as Latin; she mentions it approvingly (p.11) | Not in Sayers. The chant-and-memorise *method* transfers (traditional Chinese pedagogy itself memorised the classics young); her inflection rationale does not. The store tool here is character/text stock held ready for later analysis. |

**Claims discipline.** The project adopts the spine as its core material
choice. It does *not* claim Sayers' empirical-sounding assertions as proven
facts — e.g. that rudimentary Latin "cuts down the labor … by at least
50 percent" (p.11) or that tool-users master new subjects in "half the time
and with a quarter of the effort" (p.19). Those are recorded in her voice in
`docs/SAYERS-ALIGNMENT.md`, never promised by the site. The rationale stated
to families is civilisational and practical: these are the languages the
backbone texts are written in, and their accurate forms are the store-tool
material the rest of the Trivium works on.

## Parent prerequisite, operationalised honestly

Sayers: teachers must have undergone the Trivium themselves before imposing
it (p.17) and teach in all three parts (pp.19–20). For a homeschool parent
the owner rule is stronger: **daily or multiple parent exercises are
mandatory and critical; the educator must be well versed — this is a
prerequisite, not an enhancement.**

"Acquiring fluency beforehand" in three classical languages, completed
before day one, would delay every family by years and is not how any living
tradition transmits these languages (Beijing's derivative likewise marks
machine-proposed material unreviewed rather than pretending mastery — see
below). The project therefore operationalises the prerequisite as
**parent-ahead, every day**:

1. **Parent first, same day.** Each tool exercise is done by the parent on
   their own material first (memorise/recite, define/test/cut, narrate/defend),
   then set for the child. The parent stays ahead of the child in each spine
   language — foundations first, then learn the next text alongside, always
   one step ahead and never faking a text neither has read.
2. **Daily, multiple, short.** Store: chant/recite the day's paradigm,
   character set or passage aloud, parent first. Test: define today's terms,
   spot one fallacy in print, cut one of the parent's own paragraphs by a
   quarter. Say: parent narrates a passage back in their own words to a real
   listener before the child does.
3. **Honesty labels travel with the material.** Anything neither parent nor
   child has actually mastered is chunk material to learn together, labelled
   as such — never presented as taught mastery. (Same honesty rule as the
   `draft` overlay tags and Beijing's `machine` vs `reviewed` edge labels.)

This is a deliberate, stated interpretation to revisit in review — the
prerequisite is non-negotiable; "completed fluency in three classical
languages before starting" is the part operationalised as parent-ahead
daily practice, because the alternative is no start at all.

## What Marble does and does not contain

Checked 2026-12-15 at the pinned commit: Marble has **no Latin, Greek or
Chinese language topics**. English topics mention Greek/Latin roots and
spellings (real bridge material — those topics can carry spine vocabulary),
and there are 4 Français pronunciation/spelling topics. Therefore:

- Spine languages are **parallel material**, recorded in this repo under an
  own namespace if/when spine topics are written (proposed prefix `lt_`,
  separate file, bridge `lt`→`mt_` dependencies — following Beijing's
  `mtc_` + `cn-bridge-dependencies.json` pattern). No `mt_` ID is ever
  invented for spine content.
- Spine study is *not* tagged onto Marble topics as a "stage", and Marble
  syncing never drives the spine. The spine is chosen by the homeschool
  aim: masters of the tools, reading backbone texts unaided.

## Reference: Beijing derivative (luw2007/os-taxonomy-beijing)

Patterns adopted from it: (1) parallel-layer files keyed by upstream ID with
clean diffs on upstream sync; (2) own topics in a separate file with own ID
prefix plus explicit bridge dependencies; (3) review status on every
proposed item (`reviewed` shown in the child's path, `machine` degraded,
`rejected` hidden) — adapted here as overlay `draft`/`reviewed` honesty;
(4) provenance notes distinguishing project-made identifiers from official
ones. Not adopted: curriculum-standards alignment (our authority is Sayers'
essay, not a ministry standard) and machine translation (no translated
Marble text is shipped).
