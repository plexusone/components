# Theming

A component is skinned entirely through **CSS custom properties**. It reads them; a brand
sets them. There are two kinds of contract: **shared** (system-wide, open vocabulary) and
**component-local** (structural).

## Shared color contracts (open vocabulary)

These are **system-wide** — read by every component that has that axis, so a brand binds
each palette **once** and skins everything.

### `--role-color-<role>` — identity / semantic role

A component colored by "role" emits its color as `var(--role-color-<role>, currentColor)`.
The role name is **open**: `agent`, `human`, `workload`, `primary`, `accent`, `muted`, …
The component enumerates none of them.

```css
/* AIStandards.io */                     /* another brand */
--role-color-agent:    var(--agent);     --role-color-primary: var(--brand-primary);
--role-color-workload: var(--workload);  --role-color-accent:  var(--brand-accent);
```

### `--status-color-<status>` — lifecycle / verification state

For components with a state axis (e.g. `identity-badge`): `verified`, `pending`,
`unverified`, `revoked`, … Same open pattern:

```css
--status-color-verified: var(--status-adopted);
--status-color-pending:  var(--status-pending);
--status-color-revoked:  var(--status-danger);
```

## Component-local structural surfaces

Non-color, non-semantic surfaces keep a **component prefix**, because a lifeline rule or a
badge radius means nothing to another component:

```css
--seq-lifeline: var(--border-hover);
--seq-label-color: var(--text);
--badge-radius: 999px;
--badge-bg: color-mix(in srgb, var(--role-color-agent) 8%, transparent);
```

## Rules

- Every themed value reads a custom property with a **`currentColor` (or sensible)
  fallback**, so a component renders even with **zero** tokens bound.
- Set bindings on `:root`. They inherit into **light DOM** (the Go widget) **and through
  the Shadow DOM boundary** (Lit components) — one binding skins both renderers.
- A role/status name is sanitized to a CSS-ident-safe token before it becomes a property
  name, identically in both renderers, so the same string yields the same slot everywhere.

## A complete brand skin

A design system's entire component skin is one `tokens.css` (see
`aistandardsio-design-system/web-components/tokens.css`):

```css
:root {
  /* palette */
  --agent: #ff6b00; --human: #00d4ff; --workload: #a855f7;
  --status-adopted: #4ade80; --status-pending: #f5a623; --status-danger: #ff5470;

  /* SHARED role contract */
  --role-color-agent: var(--agent);
  --role-color-human: var(--human);
  --role-color-workload: var(--workload);
  --role-color-muted: var(--text-dim);

  /* SHARED status contract */
  --status-color-verified: var(--status-adopted);
  --status-color-pending:  var(--status-pending);
  --status-color-revoked:  var(--status-danger);

  /* component-local structural */
  --seq-lifeline: var(--border-hover);
  --badge-radius: 999px;
}
```

## Re-skin vs open vocabulary

Two distinct capabilities, both proven:

- **Re-skin** — the same role *names*, different palettes per brand. This is what the
  gallery's brand switcher demonstrates: flip a brand, every component recolors.
- **Open vocabulary** — different role *names* per brand (`agent`/`workload` vs
  `primary`/`accent`). Shown in `demo/demo.html`, where three brands each use their own
  role names against the same component.

## Why shared, not per-component

Originally roles were `--seq-color-<role>` (per-component). Adding a second component that
also colors by identity kind showed this forced a brand to bind the same palette under
multiple prefixes and coupled the vocabulary to one component. Role and status colors are
**design-system semantics**, not component concerns — so they became shared contracts,
and only structure stayed component-local. See [TRD §7](specs/TRD.md).
