# Component Backlog — harvested from the AAuth deck

**Status:** Living document
**Last updated:** 2026-07-16
**Source:** `aistandardsio-content/aauth/direct/index.html` (29 slides)
**Related:** [PLAN.md](./PLAN.md) · [Workflow](../workflow.md)

A [harvest audit](../workflow.md) of the AAuth deck: every slide classified as *reuse
existing* ♻️ / *new component* ✅ / *leave direct* ▫️, with the recurring patterns ranked
into a build backlog.

## Headline finding

The deck is **card-dominated**, not a long tail of bespoke slides. Two patterns cover the
majority of it:

- **content-card** (the glow/tinted card) appears on **~13 of 29 slides**, dozens of
  instances. It is also the universal website/app primitive. Highest leverage by far.
- **sequence-diagram** (already a component) covers **5 slides** — 1 done, 4 to migrate.

Componentizing those two alone covers **~17 of 29 slides**. There is relatively little to
"leave direct" because the design is systematic — which is exactly why componentizing pays.

## Ranked backlog

| # | Component | Slides | New shape? | Effort | Why |
|---|-----------|:-----:|-----------|:------:|-----|
| 1 | **content-card** (glow/tinted card) | ~13 | ✅ slot **container** (new *kind*) | Med | Highest leverage; unlocks most of the deck; universal on sites/apps. Tests slot-based contracts. |
| 2 | **sequence-diagram** — migrate | 4 | ♻️ already built | Low | Free reuse; proves the claim inside the real deck (only 1 of 5 uses it today). |
| 3 | **compare-panel** (2-col comparison) | 2 | ✅ tabular/comparison | Low–Med | The deck's **thesis** (scope vs mission); high website value; new shape. |
| 4 | **section-divider** | 6 | ✅ simple | Low | Very regular; cheap win. |
| 5 | **legend** (role/status key) | ~5 | ✅ small | Low | Reuses `--role-color-*`; pairs with `identity-badge`. |
| 6 | **stage-track** (lifecycle pipeline) | 1 | ✅ stepped | Low–Med | Reusable concept (status lifecycle); low frequency now. |
| 7 | **system-diagram** (SVG nodes/edges) | 2 | ✅ graph | **High** | Hardest to tokenize / keep layout-stable. Defer. |
| 8 | **cover** (title/closing hero) | 2 | ✅ hero | Med | Brand-bespoke; leave direct until it earns a component. |

## Per-slide classification

| # | Slide | Pattern | Verdict |
|---|-------|---------|---------|
| 01 | Title | cover + legend | ▫️ leave direct (cover); legend → #5 |
| 02 | Section: The Shift | section divider | ✅ section-divider |
| 03 | Software Is Changing | content-card ×2 | ✅ content-card |
| 04 | Clients Never Got Identity | content-card ×3 (+ icon) | ✅ content-card |
| 05 | Section: Why OAuth Breaks | section divider | ✅ section-divider |
| 06 | OAuth's Model | SVG system diagram + legend | ✅ system-diagram (defer) |
| 07 | Six Mismatches | content-card ×6 | ✅ content-card |
| 08 | Scope vs Mission | **compare** | ✅ compare-panel |
| 09 | Pending Is First-Class | content-card ×2 (+ code) | ✅ content-card |
| 10 | Section: Core Concepts | section divider | ✅ section-divider |
| 11 | Cryptographic Identity | content-card ×2 (+ code) | ✅ content-card |
| 12 | Proof of Possession | content-card ×3 (+ code) | ✅ content-card |
| 13 | Three Token Types | content-card ×3 (+ pill) | ✅ content-card |
| 14 | The Participants | SVG system diagram | ✅ system-diagram (defer) |
| 15 | Delegation & Mission | content-card ×2 (+ code) | ✅ content-card |
| 16 | Section: Four Access Modes | section divider | ✅ section-divider |
| 17 | Modes Overview | content-card ×4 (stat) + ladder | ✅ content-card |
| 18 | Identity-Only Flow | sequence | ♻️ **done** |
| 19 | Resource-Managed Flow | sequence | ♻️ migrate |
| 20 | PS-Asserted Flow | sequence | ♻️ migrate |
| 21 | Federated Flow | sequence (4 actors) | ♻️ migrate |
| 22 | Section: Missions | section divider | ✅ section-divider |
| 23 | Mission Lifecycle | stage-track + card + legend + code | ✅ stage-track (+ content-card) |
| 24 | Per-Call Consent | sequence | ♻️ migrate |
| 25 | Mission vs Scope Recap | **compare** | ✅ compare-panel |
| 26 | Section: Getting Started | section divider | ✅ section-divider |
| 27 | The SDK | content-card ×2 (+ code) | ✅ content-card |
| 28 | Takeaways | content-card ×5 (stat, row) | ✅ content-card |
| 29 | Closing | cover + content-card ×3 | ▫️ leave direct (cover); cards → content-card |

Cross-cutting sub-patterns seen inside cards — **code block** (already a presentation-spec
`code` widget), **pill/token badge**, **stat/step number**, **checks list**. Extract these
as their own tiny components only if they turn up standalone; for now they live as content
inside `content-card`.

## Recommended build order

**Wave 1 (covers ~25 of 29 slides):**

1. ✅ **card** (`pds-card`) — built. Slot-container (new contract *kind*); the generator now
   supports slot/HTML examples. Contrast + row variants verified across 3 brands.
2. ✅ **compare-panel** (`pds-compare-panel`) — built. The scope-vs-mission thesis; verified.
3. ✅ **section-divider** (`pds-section-divider`) — built; verified.
4. ✅ **migrated the 4 sequence slides** (`seq-resource`, `seq-ps`, `seq-federated`, `per-call`)
   onto the existing `sequence-diagram` component via `gen_spec.py` `SEQUENCE_DATA`. All 5 of the
   deck's sequence slides now render from the component (0 hand-authored). Verified.

**Wave 1 complete.**

**Wave 2 — complete.** All built + verified across 3 brands:

- ✅ **legend** (`pds-legend`) — role color key.
- ✅ **stepper** (`pds-stepper`) — the mission lifecycle (named per the universal noun, not
  "stage-track"; presentational, not the interactive APG stepper).
- ✅ **system-diagram** (`pds-system-diagram`) — SVG nodes at author coords + edges auto-clipped
  to node borders with arrowheads. The high-effort one; done.
- ✅ **cover** (`pds-cover`) — slot-based title/closing hero.

**Library now = 9 components.**

**Deck migration status — 27/29 slides are first-class components.**

Go widgets added to presentation-spec for every deck pattern: `sequence_diagram`,
`section_divider`, `compare_panel`, `system_diagram` (SVG, `borderPoint` ported to Go),
`cover` (slot-based hero), `card_grid` (grid of themed pds-card frames + authored HTML body).

- ✅ 5 sequence · 6 section-divider · 2 compare_panel · 2 system_diagram · 2 cover · **10
  card_grid** (auto-extracted from the direct deck by `gen_spec.py` — parses the slide-head +
  grid of `.tinted-card`s, maps `c-*`/glow colors to open roles).
- ▫️ **2 remain as HTML** by design: `crypto-identity` (a plain-div wrapper inside its grid) and
  `mission-lifecycle` (a stepper row + grid — mixed layout). Left as content_block.

**Hardening:** ✅ contract lint gates the build (`gallery/validate.mjs`).

**Leave direct:** the two hero/cover slides, until a `cover` component earns its cost.

**Pair with:** wire `dss contract validate` into `gallery/build.mjs` before the set grows
(cheap; prevents drift). See [PLAN.md](./PLAN.md).
