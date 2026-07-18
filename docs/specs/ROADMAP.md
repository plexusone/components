# ROADMAP — @plexusone/components

**Status:** Living document
**Last updated:** 2026-07-16
**Related:** [PRD.md](./PRD.md) · [TRD.md](./TRD.md) · [PLAN.md](./PLAN.md)

Horizon-based, not date-committed. Each milestone is a coherent, shippable increment.

## v0.1 — Foundation (current)

**Theme:** Prove the architecture end-to-end on a small, real component set.

- Shared open theming contracts (`--role-color-*`, `--status-color-*`) + component-local
  structural tokens.
- Two components: `sequence-diagram` (Lit + Go, byte-identical) and `identity-badge`
  (Lit, stateful — variants + states).
- Contract-driven gallery with a live 3-brand switcher (incl. a light brand).
- Design systems reduced to tokens + bindings.

_Exit criteria:_ a component renders identically across renderers from one skin; a brand is
a single `tokens.css`; the gallery is generated from contracts. **Met.**

## v0.2 — Hardening & trust

**Theme:** Make it safe to depend on.

- Bundle + version-pin Lit; CDN-free local/offline/capture path.
- Contract validation (`dss`) enforced in the build and CI.
- Visual-regression harness (Lit + Go, per brand) with golden images.
- Zero-brand-token lint guard on component source.
- Per-example code snippets in the gallery.

_Exit criteria:_ CI fails on invalid contract, visual drift, or a brand-token leak; no runtime
CDN dependency.

## v0.3 — Breadth

**Theme:** Enough components to be useful across real pages and decks.

- 3–5 more components (e.g. `system-diagram`, `callout`, `principal-list`, `compare-table`).
- Migrate the remaining AAuth-deck HTML escape hatches into real components.
- Generated "Tokens" reference page (union of all theming contracts).
- MkDocs integration proof in a plexusone docs site.
- Documented recommended core role/status vocabulary.

_Exit criteria:_ the AAuth deck is composed largely of first-class components; the gallery is a
credible catalog.

## v1.0 — Distribution & interop

**Theme:** A published, versioned library other projects consume.

- npm-published `@plexusone/components` with a clear semver policy for contract changes.
- Framework interop story finalized (native custom elements; React/Vue wrappers if warranted).
- Brand-neutral element prefix decision (`pds-` → `px-`) with a migration path.
- Onboarding guide: "add your brand in one file"; "author a new component" playbook.
- Stability guarantees on contracts and theming contracts.

_Exit criteria:_ a new brand or a new consuming app onboards from published packages + docs,
with no source changes to the library.

## Beyond v1.0 (candidates, unordered)

- Additional brands beyond the initial three.
- Motion/interaction tokens as a third shared contract axis.
- Contract-driven **codegen** of the Go widget from the JSON (retire hand-written duplication).
- Design-tool (Figma) token sync into `tokens.css`.
- Per-component analytics of usage across brands/targets.
