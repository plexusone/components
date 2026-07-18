# Architecture

Four tiers, each owned by a different repo, coupled only through **contracts** and
**CSS custom-property theming contracts**.

```
tokens + bindings        →   contracts + renderers      →   template + theme        →   deck / page IR
(per-brand design system)    (@plexusone/components)        (presentation-spec)         (data)
tokens.css                   contracts/*.json               templ/themes/<brand>        aauth.json
                             lit/*.js  (canonical)          templ/widgets/*             pages / apps
```

**Invariant:** a component commits only to (a) its data shape and (b) its theming
contract. It hardcodes no color, no brand, no fixed vocabulary. Everything visual is a
token a brand supplies.

## Repos & responsibilities

| Repo | Owns | Must **not** contain |
|------|------|----------------------|
| `plexusone/components` | Component contracts + canonical Lit renderers + gallery | Brand palettes/colors |
| `plexusone/design-system-spec` | The Component **schema** contracts conform to; `dss` CLI | Components themselves |
| `aistandardsio/aistandardsio-design-system` (and peers) | `tokens.css` — palette + contract bindings (the skin) | Component code |
| `grokify/presentation-spec` | Go widget renderers (static/capture) + themes | Brand tokens (live in themes) |

## Two renderers, one contract

Each component has a canonical **Lit Web Component** (`lit/pds-<id>.js`) for live
targets — sites, apps, docs, slides. Components that also appear in presentations have a
**Go widget** in `grokify/presentation-spec` realizing the *same* contract, for the
static-HTML → video capture pipeline.

Both renderers emit the same class names and read the same `--role-color-*` / structural
tokens, so **one skin drives both** and their output is pixel-identical. (Verified: the
`sequence-diagram` slide is byte-for-byte identical between the Go-rendered deck and the
Lit component — sha256 match.)

Not every component needs a Go widget — only those used in presentations. Web-only
components (e.g. `identity-badge`) skip it to avoid double maintenance.

| Target | Renderer |
|--------|----------|
| Website, app, docs, live slides | Lit Web Component (`lit/`) |
| Static HTML / video capture | `grokify/presentation-spec` Go widget |

## Naming convention

Contract `id` = `<id>` · element = `pds-<id>` · Lit module = `lit/pds-<id>.js`.
`pds-` = **P**lexusOne **D**esign **S**ystem — the one shared, brand-neutral component
namespace. Brands are token skins, not component namespaces. Full rationale:
[Naming & namespacing](naming.md).

## The gallery is generated from contracts

`gallery/build.mjs` reads `contracts/*.json` (source of truth) plus example sidecars
(`gallery/examples/<id>.json`) and emits a self-contained interactive gallery into
`docs/gallery/`. Every API table — props, variants, states, theming contract,
accessibility, usage — is **derived from the contract**, so the docs cannot drift from
the spec. Only the live example *data* lives outside the contract, because a contract
describes shape, not instances.

See [Creating a Component](creating-components.md) and the [TRD](specs/TRD.md) for detail.
