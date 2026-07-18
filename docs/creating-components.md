# Creating a Component

The workflow is [invent direct, then refactor](workflow.md). This page covers the
**refactor** step: turning a stabilized, reused pattern into a first-class component.

## Steps

### 1. Write the contract

Add `contracts/<id>.json`, conforming to the design-system-spec Component schema. Capture:

- `id`, `name`, `description`, `category`
- `props[]` — the data shape (`{ name, type, required?, default?, description }`)
- `variants[]`, `states[]` — structural/visual modes
- `themingContract` — `{ prefix, description, tokens[] }`; flag shared role/status tokens
  with `"shared": true`
- `accessibility` — **`ariaPattern`** (the [WAI-ARIA APG](accessibility.md) pattern it
  implements, e.g. `Dialog`/`Tabs`, or "non-interactive" for presentational components),
  plus role, required attributes, screen-reader notes
- `llm` — `intent`, `allowedContexts`, `exampleUsage`, `antiPatterns`, `tags`,
  `priorityScore` (ordering weight in the gallery)
- `tokensUsed: []` — reference the shared/local contracts, **never** brand tokens

### 2. Write the Lit renderer

Add `lit/pds-<id>.js` — one custom element named `pds-<id>`, accepting data via a
`.data` property (and/or attributes). It must:

- emit only semantic hooks (class names, `data-*`) plus the **resolved** role/status color
  **inline** as `var(--role-color-<x>)` / `var(--status-color-<x>)`;
- read colors only through the shared contracts and its own `--<prefix>-*` structural
  tokens;
- contain **no brand tokens** and **no hardcoded colors** — with nothing bound it renders
  in `currentColor`.

### 3. (If used in presentations) write the Go widget

Add a matching widget in `grokify/presentation-spec` (`templ/widgets/`) that realizes the
**same** contract: same class names, same inline `var(--role-color-<x>)` resolution, same
structural tokens. Skip this for web-only components.

### 4. Add example data

Add `gallery/examples/<id>.json`:

```json
{
  "preview": { "data": { "...": "..." } },
  "examples": [
    { "title": "…", "note": "…", "tag": "pds-<id>", "data": { "...": "..." } },
    { "title": "…", "tag": "pds-<id>", "items": [ { "data": { "...": "..." } } ] }
  ]
}
```

- `data` = one instance · `items[]` = a matrix (e.g. variant × state).
- `preview` overrides the gallery-card teaser · `height` fixes a stage example's height.

### 5. Generate & preview

```bash
node gallery/build.mjs   # regenerates docs/gallery/ (props/variants/states/theming from the contract)
mkdocs serve             # preview the whole site
```

No edits to the generator are needed — a new contract + example file is picked up
automatically.

## Definition of done

- [ ] Contract validates against the design-system-spec Component schema.
- [ ] Lit renderer present; Go widget present **iff** used in presentations.
- [ ] Reads only shared contracts + own `--<prefix>-*`; **no** brand tokens in source.
- [ ] Example sidecar added; generated gallery page renders under all three brands.
- [ ] **APG pattern declared** in `accessibility.ariaPattern` (an [APG](accessibility.md)
      widget pattern, or "non-interactive"); behavior aligned to the APG, not to a vendor.
- [ ] Accessibility block populated; status/role is never conveyed by color alone.

## Skinning it

The component is brand-neutral. A design system skins it by binding the shared contracts
in its `tokens.css` — see [Theming](theming.md). Nothing about a new component requires a
brand to change code; a brand that doesn't bind a role simply renders it in `currentColor`.
