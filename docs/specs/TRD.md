# TRD — @plexusone/components

**Status:** Draft · living document
**Last updated:** 2026-07-16
**Related:** [PRD.md](./PRD.md) · [PLAN.md](./PLAN.md) · [ROADMAP.md](./ROADMAP.md)

## 1. Architecture overview

Four tiers, each owned by a different repo, coupled only through **contracts** and
**CSS custom-property theming contracts**:

```
tokens + bindings        →   contracts + renderers      →   template + theme        →   deck / page IR
(per-brand design system)    (@plexusone/components)        (presentation-spec)         (data)
tokens.css                   contracts/*.json               templ/themes/<brand>        aauth.json
                             lit/*.js  (canonical)          templ/widgets/*             pages / apps
```

The invariant: **a component commits only to (a) its data shape and (b) its theming
contract.** It hardcodes no color, no brand, no fixed vocabulary. Everything visual is a
token a brand supplies.

## 2. Repos & responsibilities

| Repo | Owns | Must NOT contain |
|------|------|------------------|
| `plexusone/components` | Component contracts + canonical Lit renderers + gallery | Brand palettes/colors |
| `plexusone/design-system-spec` | The Component **schema** contracts conform to; `dss` CLI | Components themselves |
| `aistandardsio/aistandardsio-design-system` (and peers) | `tokens.css` — palette + contract bindings (the skin) | Component code |
| `grokify/presentation-spec` | Go widget renderers (static/capture) + themes | Brand tokens (live in themes) |

## 3. Theming contract system

### 3.1 Shared color contracts (open vocabulary)

Two **system-wide** contracts, read by any component with that axis:

- `--role-color-<role>` — identity / semantic role color. `<role>` is an **open** token
  (agent, human, workload, primary, accent, muted, …). A component with a message of role
  `X` emits its color as `var(--role-color-X, currentColor)`.
- `--status-color-<status>` — lifecycle / verification state color (verified, pending,
  unverified, revoked, …). Same open pattern.

Rationale: identity roles and statuses are **design-system semantics**, not component
concerns. Making them shared means a brand binds each palette **once** and skins every
component. (This was the key lesson from adding the second component; see §7.)

### 3.2 Component-local structural surfaces

Non-color, non-semantic surfaces keep a **component prefix**: `--seq-label-color`,
`--seq-lifeline`, `--badge-radius`, `--badge-bg`, etc. These are per-component because a
lifeline rule or a badge radius means nothing to another component.

### 3.3 Rules

- Every themed value reads a custom property with a **`currentColor` (or sensible)
  fallback**, so a component renders even with **zero** tokens bound.
- Bindings are set on `:root`, so they inherit into **light DOM** (the Go widget) **and
  through the Shadow DOM boundary** (Lit components) — one binding skins both renderers.
- A role/status name is sanitized to a CSS-ident-safe token before interpolation
  (`[^a-zA-Z0-9-]` stripped) in **both** renderers, identically, so the same role string
  yields the same slot name everywhere.

### 3.4 A brand skin (excerpt)

```css
:root {
  /* SHARED */
  --role-color-agent:    var(--agent);
  --role-color-workload: var(--workload);
  --status-color-verified: var(--status-adopted);
  --status-color-pending:  var(--status-pending);
  /* component-local structural */
  --seq-lifeline: var(--border-hover);
  --badge-radius: 999px;
}
```

## 4. Renderers

### 4.1 Lit Web Component — canonical

- One custom element per component, named `pds-<id>` (e.g. `pds-sequence-diagram`,
  `pds-identity-badge`). Historical prefix; kept stable.
- Accepts data via a `.data` property (object) and/or reflected attributes.
- Emits only **semantic hooks** (class names, `data-role`/`data-status`, geometry custom
  properties) plus the **resolved role/status color inline** as `var(--role-color-<x>)`.
- Shadow styles consume only `--role-color-*`, `--status-color-*`, and the component's
  own `--<prefix>-*`. No brand tokens appear in component source.

### 4.2 Go widget — presentation / capture

- For components that appear in decks, `grokify/presentation-spec` has a Go widget
  (`templ/widgets/*`) that realizes the **same contract**: same class names, same inline
  `var(--role-color-<x>)` resolution, same structural tokens.
- Used by the static-HTML → video pipeline (instant-transition capture mode).
- **Not** every component needs a Go widget — only those used in presentations. Web-only
  components (e.g. `identity-badge`) skip it to avoid double maintenance.

### 4.3 One skin, both renderers

Because both renderers read the same `--role-color-*` / structural tokens, a single brand
binding drives both. Verified: the `sequence-diagram` slide renders **byte-for-byte
identical** (sha256 match) between the Go-rendered deck and the Lit component.

## 5. Component contract

Each `contracts/<id>.json` conforms to the design-system-spec Component schema. Key fields:

- `id`, `name`, `description`, `category`
- `props[]` — `{ name, type, required?, default?, description }`
- `variants[]`, `states[]` — `{ id, name?, description, isDefault? }`
- `themingContract` — `{ prefix, description, tokens[] }`; role/status tokens flagged
  `"shared": true`
- `accessibility` — `{ role, requiredAttributes, screenReaderNotes, focusManagement }`
- `llm` — `{ intent, allowedContexts, forbiddenContexts, exampleUsage, antiPatterns, tags, priorityScore }`
- `tokensUsed: []` — components reference the shared/local contracts, not brand tokens

Naming convention binds contract → renderer: contract `id` = `<id>`, element = `pds-<id>`,
Lit module = `lit/pds-<id>.js`.

## 6. Docs generator

`docs/build.mjs` — zero-dependency Node ESM script (`node docs/build.mjs`).

- **Inputs:** `contracts/*.json` (source of truth) + optional `docs/examples/<id>.json`
  (live example *data* — instances, which a contract does not describe).
- **Outputs:** `docs/index.html` (gallery landing + cards) and `docs/components/<id>.html`
  (per-component page).
- **Derivation:** all API tables (props, variants, states, theming, a11y, usage) are built
  from the contract, so docs cannot drift from spec. Only example data lives outside.
- **Examples sidecar** shape: `{ preview?, examples: [{ title, note?, tag, height?, data | items }] }`.
  `data` = one instance; `items[]` = a matrix (e.g. kind × status). `preview` overrides the
  gallery-card teaser.
- Component pages `import '../../lit/pds-<id>.js'` and populate elements from embedded
  JSON at runtime.

### 6.1 Brand switcher

- `docs/assets/brands.css` — three complete brand skins scoped to `:root[data-brand="…"]`
  (palette + shared contracts + structural + page-chrome vars).
- `docs/assets/gallery.js` — swaps `document.documentElement[data-brand]`, persists to
  `localStorage`, supports `?brand=<id>` deep-links, updates `[data-now-brand]` labels.
- Switching the attribute reskins chrome **and** every Web Component live (custom
  properties inherit into shadow roots).
- The switcher demonstrates **re-skinning** (same role names, different palettes). **Open
  vocabulary** (different role *names* per brand) is shown separately in `demo/demo.html`.

## 7. Key design decision: shared vs per-component role colors

Originally roles were `--seq-color-<role>` (per-component). Adding `identity-badge` — which
also colors by identity kind — showed this forced a brand to bind the same palette under
multiple prefixes and coupled the vocabulary to one component. Resolution: promote role and
status colors to **shared** contracts (`--role-color-*`, `--status-color-*`), keep only
structure component-local. Migration was a mechanical rename across both renderers + the
theme; the deck re-rendered byte-identical (sha256 match). `--seq-color-*` is fully retired.

## 8. Constraints & known gaps

- **Lit is imported from a CDN** (`jsdelivr`) in the components today — fine for demos, not
  for production/offline/capture. Must be bundled + version-pinned. (PLAN §Bundling.)
- No automated **contract validation** in the gallery build yet (`dss contract validate`
  exists; wire it in). (PLAN.)
- No visual-regression harness in CI yet; verification is manual screenshot + checksum.
- Element prefix is `pds-` (PlexusOne Design System) — the single shared, brand-neutral
  component namespace; brands are token skins, not namespaces. See [Naming](../naming.md).

## 9. Verification

- **Cross-renderer parity:** render the same contract via Lit and Go; compare screenshots;
  require sha256 match for capture-mode frames.
- **Cross-brand:** screenshot the gallery under each `?brand=` and eyeball reskin + light/dark.
- **Contract conformance:** `dss contract validate ./contracts` (to be wired into `build.mjs`).
