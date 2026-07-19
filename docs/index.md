# PlexusOne Components

A **brand-neutral** component library. There is exactly **one implementation of each
component**; every brand skins it with its own design tokens. No component is forked
per brand.

The library serves three brands today — **AIStandards.io**, **PlexusOne**, and
**ProductBuildersHQ** — across presentations, websites, docs, and apps.

## See it

The **[Live Gallery](gallery/index.html)** renders every component with a **brand
switcher** — flip between the three brands (including a light one) and watch the whole
page, chrome and components alike, reskin instantly. That's a clean demonstration of the
token model (though multi-brand theming itself is table stakes — Material and Shadcn do it
too; what actually sets this library apart is the [build-vs-adopt rationale](specs/PRD.md)).

## The idea

A **component** commits to only two things: its **data shape** (props) and its
**theming contract** (the CSS custom properties it reads). It hardcodes no colors and no
brand decisions. A **design system** is then just a *skin* — a palette plus the bindings
that fill in the contract.

- Identity/semantic **role** colors are a *shared, system-wide* contract
  (`--role-color-<role>`), read by every role-colored component.
- Lifecycle/verification **status** colors are a second shared contract
  (`--status-color-<status>`).
- Everything structural stays component-local (`--seq-*`, `--badge-*`).

A brand binds each shared contract **once** and skins every component. See
[Theming](theming.md).

## How we build

Decks and pages are **invented directly** in HTML/CSS for maximum flexibility, then the
recurring, multi-target pieces are **refactored into components** for reuse and
maintenance. This is a deliberate workflow, not an accident — read
**[Workflow](workflow.md)**.

## Where things live

| Path | What |
|------|------|
| `contracts/*.json` | Component contracts — the source of truth |
| `lit/*.js` | Canonical renderers (Lit Web Components) |
| `demo/demo.html` | Open-vocabulary demo (three brands, different role *names*) |
| `gallery/` | Gallery generator + example data + chrome assets (build-time) |
| `docs/` | This MkDocs site (incl. the generated `docs/gallery/`) |
| `docs/specs/` | [PRD](specs/PRD.md) · [TRD](specs/TRD.md) · [Plan](specs/PLAN.md) · [Roadmap](specs/ROADMAP.md) |

## Quick start

```js
import '@plexusone/components/lit/pds-sequence-diagram.js';

el.data = {
  actors: [
    { id: 'a', label: 'Agent',    role: 'agent' },
    { id: 'b', label: 'Resource', role: 'workload' },
  ],
  messages: [
    { from: 'a', to: 'b', label: 'Signed request', role: 'agent' },
    { from: 'b', to: 'a', label: '200 OK', role: 'workload', dashed: true },
  ],
};
```

Provide the skin from your design system's tokens (`--role-color-*` etc.) on an
ancestor; custom properties inherit through the shadow boundary, so setting them on the
page skins the component too.

## Build the docs

```bash
node gallery/build.mjs   # regenerate the interactive gallery into docs/gallery/
mkdocs serve             # preview this site at http://127.0.0.1:8000
```
