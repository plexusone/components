# PRD — @plexusone/components

**Status:** Draft · living document
**Last updated:** 2026-07-16
**Owner:** Plexus (platform / design-system)

## 1. Summary

`@plexusone/components` is a **brand-neutral** design-system component library. There
is exactly **one implementation of each component**; every brand skins it with its
own design tokens. No component is forked per brand.

The library exists to serve **three brands** today — AIStandards.io, PlexusOne, and
ProductBuildersHQ — each with its own design system, across **multiple targets**:
presentations, websites, docs, and apps.

## 2. Problem

Each brand has a design system (palette + tokens). Without a shared component layer,
every brand re-implements the same UI (a sequence diagram, an identity badge, …), and
every *target* re-implements it again (a slide deck renders it one way, the website
another). That is O(brands × targets × components) of duplicated, drifting UI code.

Existing component libraries (Shadcn, Bootstrap, Salesforce Lightning) solve reuse
*within one brand*. None is built to present the **same component set restyled across
several brands**, and none treats its component contracts as a machine-readable spec
that multiple renderers conform to.

## 3. Goals

- One component implementation reused across **all brands** and **all targets**.
- A brand is **only** a set of tokens + bindings — never component code.
- Components commit to a **data shape** and a **token contract**, nothing else — no
  hardcoded colors, no brand assumptions, no fixed role vocabulary.
- Contracts are the **source of truth**: documentation, prop tables, and validation
  are derived from them, so they cannot drift.
- A component authored once must render **identically** whether drawn by the live
  (Lit) renderer or the static/capture (Go) renderer.
- A public **component gallery** that showcases every component and lets a viewer
  **switch brands live** — the whole page reskins instantly.

## 4. Non-goals

- Not a general CSS framework or utility library. It is a set of *components*.
- Not a single-brand theme. Brand neutrality is the point.
- Not (yet) a full application framework — no routing, data-fetching, or state layer.
- Not committing to React/Vue/Svelte wrappers in v0. Lit Web Components are framework-
  agnostic and consumable from any of them; native wrappers come later if demanded.

## 5. Users

- **Design-system maintainers** (per brand) — author `tokens.css`: the palette and the
  bindings for the shared contracts. Never touch component code.
- **Application / website engineers** — import a component, drop it in, inherit the
  page's brand tokens.
- **Presentation authors** — use the same components in decks via the presentation-spec
  Go widget (static HTML → video capture).
- **LLM agents / tooling** — read the JSON contracts (props, variants, states, theming,
  `llm` intent + anti-patterns) to place and configure components correctly.

## 6. What makes this different (the wedge)

**Not** multi-brand theming — one component restyled per brand, even live-swapped, is table
stakes (Material, Shadcn, and Salesforce Lightning all do it via tokens/CSS variables). The
gallery's brand switcher is a nice *demonstration* of the token model, not a capability others
lack. The genuine wedge is narrower: **two renderers from one contract** — the same component
as a live Web Component *and* as static, server-generated HTML (a Go widget in
`presentation-spec`) for the deck → video/capture pipeline, which no off-the-shelf library
spans — plus **domain/presentation components** (protocol diagrams, identity badges) that
aren't off the shelf. For ordinary single-runtime web UI, an existing token-themed library
would serve. See [§8b Build vs. adopt](#8b-build-vs-adopt).

## 7. Functional requirements

- **FR-1 Open role vocabulary.** A component colored by "role" reads
  `var(--role-color-<role>, currentColor)`. It enumerates no roles; each brand defines
  the role *names* it uses and binds them. Unbound → `currentColor` (always renders).
- **FR-2 Shared contracts.** Role colors (`--role-color-*`) and status colors
  (`--status-color-*`) are **system-wide**, read by every component that has that axis,
  so a brand binds each once. Structural surfaces stay component-local (`--seq-*`, `--badge-*`).
- **FR-3 Two conforming renderers.** Each component has a canonical Lit Web Component;
  components that appear in presentations also have a Go widget in `presentation-spec`
  realizing the *same* contract. One skin drives both; output is pixel-identical.
- **FR-4 Contract-first docs.** Component pages are generated from `contracts/*.json`.
  Props, variants, states, theming contract, accessibility, and usage come from the
  contract — never hand-authored per page.
- **FR-5 Brand switcher.** The gallery switches brand live (and via `?brand=` deep-link),
  reskinning chrome and all components without reload.
- **FR-6 MkDocs-compatible.** The gallery is raw, self-contained HTML under `docs/` so a
  MkDocs (or any static) site can copy it verbatim.
- **FR-7 Accessibility.** Status/role color is decorative; meaning is always also in text.
  Each component declares its ARIA role and required attributes in its contract.

## 8. Success criteria

- A new brand is onboarded by adding **one `tokens.css`** — zero component changes.
- A component renders **byte-identical** across the Lit and Go renderers from one skin
  (verified: sequence-diagram, sha256 match).
- Every shipped component has a contract that **validates** against the design-system-spec
  Component schema and a **generated** gallery page.
- Adding a component requires **no edits** to the gallery generator.

## 8b. Build vs. adopt

We build the **differentiated core** ourselves, on **open standards**, with a minimal
dependency surface:

- **Standards, not a framework.** Web Components + CSS custom properties + JSON Schema.
  No opinionated UI framework to lock us in; components interop with React/Vue/Astro/plain
  HTML. Even Lit is a thin, optional convenience over native custom elements.
- **The architecture forces it.** No off-the-shelf library offers one contract realized by
  *both* a live Lit renderer and a static Go renderer for a video-capture pipeline, plus
  one-component-many-brands live re-skinning. That is bespoke by necessity.
- **Domain + presentation components aren't off the shelf** — `identity-badge`,
  `sequence-diagram`, `system-diagram`, the deck cards/dividers. These are ours regardless.
- **Independence.** Owning the core insulates us from upstream breakage, abandonment, and
  license/vendor risk (e.g. MkDocs Material announcing a backward-incompatible 2.0 with no
  migration path — exactly the risk of building *on* someone's framework).

Where we would **not** rebuild from scratch: commodity, accessibility-heavy interactive
widgets (dialog, combobox, menu, date-picker) — if/when needed, skin a **headless,
standards-based primitive** rather than reinvent focus-trapping and ARIA. None are on the
current roadmap (our components are largely presentational), so "build our own" is
unambiguous today. The one cost to own consciously: **accessibility and cross-browser
correctness** for any future *interactive* component we author ourselves.

**Decision (kept): the Go pipeline stays.** The two-renderer design is contingent on
rendering decks through `presentation-spec` (Go) rather than in a browser with the Lit
components — a browser-only path would collapse to one renderer and weaken the case for a
bespoke library. We considered that and chose to keep the Go IR: presentations-as-code,
HTML **and** PDF from one source, deterministic server-side rendering, and Go-ecosystem fit
outweigh the dual-renderer cost. So the two-renderer contract is a deliberate, retained
architecture, and "write the Go widget" remains a definition-of-done step for deck-facing
components.

## 9. Open questions

- Do we ship framework wrappers (React/Vue) or rely on native custom-element interop?
- Where does the canonical role/status **vocabulary** live — free-for-all per brand, or a
  recommended core set documented centrally?
- Versioning/distribution: npm publish cadence, semver policy for contract changes.

## 10. References

- Architecture & design: [TRD.md](./TRD.md)
- Delivery plan: [PLAN.md](./PLAN.md)
- Roadmap: [ROADMAP.md](./ROADMAP.md)
- Docs home: [../index.md](../index.md) · Workflow: [../workflow.md](../workflow.md)
