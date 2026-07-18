# Workflow: Invent Direct, Refactor to Components

This is the recommended way to build decks, pages, and UI in the PlexusOne ecosystem.
It is a deliberate two-phase workflow, learned from building the AAuth deck both ways.

> **Invent direct for flexibility. Refactor to DSS + Components for reuse and maintenance.**

## The two phases

### 1. Invent direct

Author in **plain HTML/CSS/JS**, with the brand's design tokens applied, aimed straight
at the ultimate target — no framework, no IR, no contract in the way.

- **Full flexibility.** Novel visual language can't be discovered through a JSON schema
  or a component API. Direct authoring is where the design thinking happens, and it is
  3–5× faster than any templated path.
- **Design against the real target.** Build the actual slide, at the actual size, with
  the actual content. What you see is what ships.
- **No premature constraints.** Don't force a layout to fit an existing component or an
  IR before you even know the design is right.

### 2. Refactor to DSS + Components

Once the design has stabilized, **harvest the parts that earn it** into design-system
components (contracts + renderers) and, if needed, into presentation templates.

- **Reuse.** A pattern that recurs across slides, decks, the website, and the app should
  exist once.
- **Maintenance.** One implementation, themed per brand, fixed in one place.
- **Multi-target.** A component can render live (Lit) and in the static/capture pipeline
  (the presentation-spec Go widget) from one contract.

## What to refactor — and what to leave

Refactoring has a cost (a contract, sometimes two renderers, a theming contract).
**Pay it only where there is reuse or a second target.** Leave genuinely one-off UI as
direct HTML.

| Signal | Action |
|--------|--------|
| Used ≥3×, or across slides/site/app | **Make it a component** |
| Colored by identity/role or status | Component + the shared color contracts |
| Needs to render in a deck **and** a video/PDF | Component with both renderers + a template |
| One-off narrative slide, single deck | **Leave it direct** |
| Still exploring the design | **Leave it direct** (refactor later) |

!!! note "Evidence from the AAuth deck"
    Authored direct first (29 slides). On refactor, exactly **one** slide became a real
    component — the sequence diagram (recurs, reused on the website, needs two renderers).
    The other 28 stayed as direct HTML behind an escape hatch. That ratio is the lesson:
    componentize what reuse justifies, not everything.

## When to reach for each tool

| Concern | Direct HTML/CSS | Component (DSS) | Template (presentation-spec IR) |
|---|---|---|---|
| Novel visual exploration | **Best** | poor | poor |
| A UI unit used ≥3× / across targets | drifts | **Best** | — |
| One deck → HTML **and** PDF **and** video | manual | — | **Best** |
| One-off slide, single deck | **Best** | overkill | overkill |
| Consistent chrome across many decks | copy-paste drift | — | **Best** |

The rule underneath: **components earn their cost above a reuse threshold; templates earn
theirs above a format/output threshold.** A one-off, single-format deck clears neither —
so direct is *correct*, not lazy.

## The balance shifts as the library grows

Today (a handful of components) a new deck is mostly direct authoring. As the library
grows to cover the common vocabulary (compare-table, callout, system-diagram, …), a new
deck becomes increasingly *composition of existing components* plus a few novel direct
slides. **Start-from-components becomes the default only once the library is rich enough
to make it faster than starting blank.** Let the library's maturity decide the ratio —
not principle.

## One rule: don't keep two sources of truth

While proving this out, the AAuth deck exists in both `direct/` and `presentation-spec/`
form — justified *only* for comparison. For a real deliverable, **pick one lane**. If you
templatize, the IR becomes the source and the direct HTML is retired (or vice versa).
Maintaining both is a standing tax with no payer.

## Checklist

- [ ] Invented direct, against the real target, with brand tokens applied.
- [ ] Design is stable — no longer actively exploring.
- [ ] Identified the recurring / multi-target pieces (reuse or second-format signal).
- [ ] Refactored **those** into components; left one-offs as direct HTML.
- [ ] Components read only the shared/local theming contracts — **no brand tokens** in
      component source (see [Theming](theming.md)).
- [ ] Templatized **only** if the deck must become a video or multi-format deliverable.
- [ ] Retired the direct source if it was superseded — one source of truth.
