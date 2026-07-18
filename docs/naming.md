# Naming & Namespacing

## The one namespace: `pds-`

Every shared component is a custom element prefixed **`pds-`** — **P**lexusOne
**D**esign **S**ystem. There is exactly one component namespace, because there is one
shared component library.

```
pds-card   pds-sequence-diagram   pds-identity-badge   pds-stepper   …
```

Serious design systems get a distinctive, ownable name and derive the prefix from it —
IBM **Carbon** → `cds-`, Adobe **Spectrum** → `sp-`, Google **Material** → `md-`,
Salesforce **Lightning** → `lightning-`. Generic `ds-` is the outlier; a named system is
the norm, precisely so it can be referenced in a crowded field. `pds-` is ours.

`pds-` is **not** `dss-`: `dss` is the identity of
[`design-system-spec`](https://github.com/plexusone/design-system-spec) (its CLI, the
schema our contracts conform to). The spec is implementation-neutral — any library can
conform. These components are *one consumer* of it, not the spec itself, so they must not
wear its name.

## Brands are token skins, not namespaces

There is **no** `px-`, `ais-`, or `pbhq-` component namespace. A brand is a `tokens.css`
file, never a set of components. This falls out of taking "one component, every brand"
seriously:

- **Layouts are components too.** The thing that *feels* brand-specific — slide layouts,
  page layouts — is the most genericizable of all: variants + slots + tokens. A title
  slide, section divider, hero, and content grid are `pds-` components.
- Once layouts are components, **the only things that vary per brand are**: the **skin**
  (tokens), brand **assets** (logo/imagery, fed as data), and **composition** (which
  components a page uses, arranged how — an app concern). None of those is a component.

So a brand needs no component namespace. The three design-system repos
(`aistandardsio-design-system`, `productbuildershq-design-system`, …) hold **tokens +
assets**, not components.

### Escape hatch (rare)

The one genuine brand/product-specific component is a true bespoke one-off — a unique
interactive marketing/product widget only ever used in one product. When one appears, it
lives in **that product's app repo**, named there — never in `@plexusone/components`, and
we don't reserve a namespace for the hypothetical (YAGNI).

## Component `id` naming

- **`id` = element tag minus the prefix**: `pds-card` → id `card`. Clean, unprefixed.
- **Use the universal noun** when the pattern has one (`card`, `badge`, `stepper`,
  `tabs`, `table`, `divider`). Don't coin `content-card` when `card` is the word.
- **Use a domain name only when genuinely domain-specific.** `identity-badge` earns its
  name (it adds AAuth-specific `kind`/`status` axes) but is understood as a specialization
  of `badge`. `sequence-diagram`, `system-diagram` are recognized diagram types.

## Category goes in metadata, not the name

Don't encode family in the name (`card-content`, `panel-x`). Group by the contract's
**`category`** field — `layout`, `data-display`, `navigation`, `feedback`, `diagram`,
`identity`, … — which the gallery sorts and sections by. This gives family-grouping at
scale without awkward names, matching how Ant/Polaris/Carbon organize (docs categories,
plain names).

## Compound parts: `<family>-<part>`

The *one* place type-first hyphenation is correct is the sub-parts of a compound
component used together — `card-header`, `card-body`, `card-footer` (as MUI/Carbon do).
That's a component with named regions, not a grouping convention for unrelated components.

## Summary

| Concern | Rule |
|---|---|
| Shared component tag | `pds-<id>` (one namespace) |
| Component id | universal noun; domain name only when domain-specific |
| Family / grouping | `category` metadata, **not** the name |
| Compound sub-parts | `<family>-<part>` (e.g. `card-header`) |
| Per-brand variation | `tokens.css` skin — **no** component namespace |
| True one-off product widget | that product's app repo, named there (rare) |
