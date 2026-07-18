# CLAUDE.md — @plexusone/components

Guidance for working in this repo. Read alongside [README.md](./README.md) and
[docs/](./docs/). These rules override default behavior.

## What this repo is

A **brand-neutral** component library. One implementation of each component; every brand
skins it with tokens. **No component is forked per brand, and no brand colors ever live in
component source.**

## The workflow (how we build)

**Invent direct → refactor to components.** Full detail in
[docs/workflow.md](./docs/workflow.md).

1. **Invent direct.** New decks/pages/UI are authored in plain HTML/CSS aimed at the real
   target — maximum flexibility, no premature constraints.
2. **Refactor to components** the parts that earn it (reused ≥3×, or needs a second target
   like video/PDF). Leave one-offs as direct HTML. Don't componentize everything.

When asked to "make a deck/page," default to direct authoring first. Suggest
componentizing only the recurring / multi-target pieces.

## Hard rules for component code

- **No brand tokens, no hardcoded colors** in `lit/*.js` or in any renderer. A component
  reads color only through the theming contracts and falls back to `currentColor`.
- **Shared color contracts** (system-wide, open vocabulary), read by every component with
  that axis:
    - `--role-color-<role>` — identity/semantic role (agent, human, workload, primary, …)
    - `--status-color-<status>` — lifecycle/verification state (verified, pending, …)
- **Component-local structural** tokens keep a component prefix: `--seq-*`, `--badge-*`.
  Structure (radius, lifeline, label color) is per-component; **color semantics are shared**.
- `--seq-color-*` is **retired** — never reintroduce it. Roles resolve via `--role-color-*`.
- Emit the resolved color **inline** (`style="…var(--role-color-<x>)"`), not via
  `[data-role]` CSS rules. `data-role`/`data-status` are debug hooks only.
- Sanitize any role/status string to a CSS-ident-safe token before using it in a property
  name — identically in every renderer (see `ident`/`identCSS`).
- **Accessibility: align to the WAI-ARIA APG**, not a vendor. Declare each component's
  `accessibility.ariaPattern` (an APG widget pattern, or `non-interactive`). **Own the API** —
  align *behavior* (roles/keyboard/focus) to the APG, never reshape prop shapes to mirror a
  library. Never convey meaning by color alone. **Defer** third-party a11y libraries (none
  now; most are React-coupled and fight our WC/standards choice). See [docs/accessibility.md](./docs/accessibility.md).

## Contracts are the source of truth

- `contracts/<id>.json` conforms to the design-system-spec Component schema.
- Docs (props/variants/states/theming/a11y/usage tables) are **generated** from contracts
  by `gallery/build.mjs` — never hand-edit generated pages; edit the contract.
- Naming: contract `id` → element `pds-<id>` → module `lit/pds-<id>.js`. Keep it
  consistent; the generator and consumers rely on it. See [docs/naming.md](./docs/naming.md).

## Two renderers, one contract

- Canonical renderer = **Lit Web Component** (`lit/`).
- Components used in **presentations** also have a **Go widget** in
  `grokify/presentation-spec` realizing the same contract. Web-only components skip it.
- One `--role-color-*`/structural skin must drive **both** identically. When you touch a
  component that has both renderers, verify parity: render the sequence slide via the deck
  and via the Lit component and compare (capture-mode frames should sha256-match).

## Adding a component

Full checklist: [docs/creating-components.md](./docs/creating-components.md). Short form:

1. `contracts/<id>.json` (validates against the schema; declare `accessibility.ariaPattern`).
2. `lit/pds-<id>.js` (Lit; no brand tokens).
3. Go widget in presentation-spec **iff** used in decks.
4. `gallery/examples/<id>.json` (live example data).
5. `node gallery/build.mjs` — the new component appears automatically (no generator edits).

## Layout

```
contracts/*.json     source of truth (schema-conformant)
lit/*.js             canonical Lit renderers
demo/demo.html       open-vocabulary demo (3 brands, different role names)
gallery/             gallery build tooling (build.mjs, examples/, assets/) — NOT served
docs/                MkDocs site (Material). Markdown + specs/ + generated gallery/
  gallery/           GENERATED, self-contained interactive gallery (gitignored)
  specs/             PRD / TRD / PLAN / ROADMAP
mkdocs.yml           MkDocs config
```

## Build & preview

```bash
node gallery/build.mjs     # regenerate docs/gallery/ (self-contained: copies lit + assets)
mkdocs serve               # preview the site at http://127.0.0.1:8000
mkdocs build               # build to site/
npm run validate           # dss contract validate ./contracts  (wire into CI)
```

`docs/gallery/` and `site/` are build output (gitignored) — regenerate, don't hand-edit.

## Verifying visually

Prefer headless Chrome screenshots + checksum over eyeballing:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --window-size=1200,1000 --virtual-time-budget=9000 \
  --screenshot=out.png "http://127.0.0.1:PORT/docs/gallery/index.html?brand=pbhq"
```

Check all three brands (`?brand=aistd|plexus|pbhq`) after any theming change. For
cross-renderer parity, sha256-compare capture-mode frames.

## House rules

- Follow the global CLAUDE.md (error handling, secret files, Conventional Commits,
  blank-line-before-lists in markdown, verify dependency versions).
- Runtime still imports Lit from a CDN — bundling/pinning is a known v0.2 task; don't
  assume offline works yet.
- Commit only when asked. Generated `docs/gallery/` is gitignored — don't commit it.
