# PLAN — @plexusone/components

**Status:** Living document
**Last updated:** 2026-07-16
**Related:** [PRD.md](./PRD.md) · [TRD.md](./TRD.md) · [ROADMAP.md](./ROADMAP.md)

Legend: ✅ done · 🔜 next · ⬜ later · 🔬 needs decision

## 1. Current state (done)

- ✅ Repo scaffold: `contracts/`, `lit/`, `demo/`, `docs/`, `package.json`, `README.md`.
- ✅ Shared open theming contracts: `--role-color-<role>`, `--status-color-<status>`;
  component-local structural tokens (`--seq-*`, `--badge-*`). `--seq-color-*` retired.
- ✅ Component **sequence-diagram**: contract + Lit renderer + conforming Go widget in
  `presentation-spec`. Verified byte-identical (sha256) across renderers.
- ✅ Component **identity-badge**: contract + Lit renderer (chip/card variants; verified/
  pending/unverified/revoked states; kind + status axes). Web-only (no Go widget).
- ✅ Contract-driven gallery: `docs/build.mjs` generator, `index.html` + per-component pages,
  API tables derived from contracts, example sidecars.
- ✅ Live brand switcher: 3 real brand skins (aistd, plexus, pbhq/light), `?brand=` deep-link,
  reskins chrome + Web Components. Screenshot-verified all three.
- ✅ Design systems reduced to **tokens + bindings only** (aistandardsio `tokens.css` +
  importmap demo). Component code removed from the design-system repo.
- ✅ Single component namespace **`pds-`** (renamed from `aistd-`); brands are token skins,
  not namespaces. (`docs/naming.md`)
- ✅ **Accessibility policy adopted**: align to WAI-ARIA APG; every contract declares
  `accessibility.ariaPattern`; own the API; library leverage deferred. (`docs/accessibility.md`)
- ✅ **Wave 1 complete.** 5 components: `card` (slot-container — generator now supports
  slot/HTML examples), `compare-panel`, `section-divider` (all verified across 3 brands), plus
  the migration of all 4 remaining `seq-*` deck slides onto the existing `sequence-diagram`
  component (via `gen_spec.py`). All 5 deck sequence slides now render from the component.
- ✅ **Wave 2 complete.** 9 components total — added `legend`, `stepper` (mission lifecycle,
  presentational), `system-diagram` (SVG nodes/edges, auto-clipped arrows), `cover` (slot-based
  hero). All verified across 3 brands. Every deck pattern is now a `pds-` component.
- ✅ **Hardening: contract lint** (`gallery/validate.mjs`) gates `build.mjs` and `npm run
  validate` — enforces our invariants (ariaPattern required, id↔filename, unique ids,
  tokensUsed:[], Lit renderer exists, example integrity). `dss contract validate` is for a full
  DS spec (meta file), so it doesn't fit a standalone component library.
- ✅ **Go widgets: `section_divider` + `compare_panel`** added to presentation-spec (spec types,
  render fns, base CSS, templ, dispatch, CSS composition) — mirror the Lit components, light-DOM
  prefixed classes. Compare-panel header (eyebrow/heading/subhead/footnote) added to BOTH
  renderers + contract for parity.
- ✅ **All 6 deck widget types implemented** in presentation-spec: `sequence_diagram`,
  `section_divider`, `compare_panel`, `system_diagram` (SVG, borderPoint ported to Go), `cover`
  (slot-based hero), `card_grid` (grid of pds-card frames + authored HTML body).
- ✅ **Deck migration → 27/29 slides are first-class components** (5 seq + 6 section + 2 compare +
  2 system + 2 cover + 10 card_grid). Card slides auto-extracted from the direct deck by a parser
  in `gen_spec.py`. Only `crypto-identity` + `mission-lifecycle` (mixed layouts) remain as HTML.

## 2. Workstreams

### A. Production-hardening the renderers

- 🔜 **Bundle Lit** instead of the `jsdelivr` CDN import; pin the version. Provide both an
  ESM bundle and a plain `<script>` build for no-bundler consumers.
- 🔜 Decide dependency strategy: Lit as a real `dependency` vs `peerDependency`; document
  the import-map story for CDN-less local use.
- ⬜ Offline/capture build so the presentation pipeline needs no network.

### B. Contract tooling & CI

- ✅ Contract lint (`gallery/validate.mjs`) fails the build on an invalid contract; wired into
  `build.mjs` + `npm run validate`. (Enforces our conventions — stronger than the generic schema.)
  🔜 add it to CI.
- ⬜ Visual-regression check: render each component (Lit + Go) headless, diff against golden
  PNGs, fail on drift. Reuse the sha256 capture-frame method.
- ⬜ Lint that component source contains **zero** brand-token references (grep guard).
- ⬜ Add `ariaPattern` to the design-system-spec `accessibility` schema (today it's an
  additive field in our contracts); make it required by `dss contract validate`.

### C. Component set (breadth)

- 🔜 Third component to keep stress-testing the contract shape — candidate: `system-diagram`
  (already referenced as a relatedElement) or a `callout`/`principal-list`.
- ⬜ Migrate remaining AAuth deck widgets that are currently `content_block(html)` escape
  hatches into real components (compare-table, tinted-card, identity-legend, other seq-*).
- 🔬 Decide the recommended **core role/status vocabulary** vs fully free-form per brand.

### D. Gallery / docs polish

- 🔜 Per-example **code snippet** (show the `.data` payload + the element tag) on component
  pages, generated alongside the live example.
- ⬜ Copy-to-clipboard for usage snippets; anchor links per section.
- ⬜ MkDocs integration proof: embed `docs/` output in a plexusone MkDocs site build.
- ⬜ "Tokens" reference page generated from the union of theming contracts across components.

### E. Distribution

- ⬜ npm publish pipeline for `@plexusone/components`; semver policy (contract changes =
  minor/major rules).
- 🔬 Framework wrappers (React/Vue) or rely on native custom-element interop.
- 🔬 Element prefix decision (`pds-` → brand-neutral `px-`); breaking, needs a migration path.

## 3. Near-term sequence (recommended order)

1. Wire contract validation into the build (B) — cheap, prevents drift now.
2. Bundle + pin Lit (A) — unblocks production/offline use.
3. Add per-example code snippets to the gallery (D) — biggest docs value per effort.
4. Third component (C) — continue validating the abstraction beyond N=2.
5. Visual-regression CI (B) — lock in cross-renderer/cross-brand parity.

## 4. Definition of done (per component)

- Contract in `contracts/<id>.json`, validates against the design-system-spec schema.
- Lit renderer `lit/pds-<id>.js`; Go widget **iff** used in presentations.
- Reads only shared contracts + own `--<prefix>-*`; **no** brand tokens in source.
- Example sidecar `docs/examples/<id>.json`; generated gallery page renders under all brands.
- Accessibility block populated; status/role never color-only.
