# @plexusone/components

Shared, **brand-neutral** design-system components. One implementation of each
component; every brand skins it with its own tokens. No component is forked per
brand.

**Docs & live gallery:** run `npm run docs:serve` and open <http://127.0.0.1:8000>.
The gallery has a **brand switcher** — flip between three brands (incl. a light one)
and the whole page reskins live. Key docs: [Workflow](docs/workflow.md) ·
[Architecture](docs/architecture.md) · [Theming](docs/theming.md) ·
[Creating a Component](docs/creating-components.md).

```
components/
├── contracts/    # component contracts — the source of truth (conform to design-system-spec)
│   └── *.json    # 9: card, compare-panel, cover, identity-badge, legend,
│                 #    section-divider, sequence-diagram, stepper, system-diagram
├── lit/          # canonical renderers — Lit Web Components (pds-<id>.js, one per contract)
├── demo/         # open-vocabulary cross-brand proof
│   └── demo.html
├── gallery/      # gallery build tooling (build.mjs, examples/, assets/) — build-time
├── docs/         # MkDocs site (Material); docs/gallery/ is generated
├── mkdocs.yml
├── CLAUDE.md     # guidance for Claude Code in this repo
└── README.md
```

## Why build our own?

**Multi-brand token theming is not the reason.** One component restyled per brand — even
live-swapped — is table stakes: Material (`ThemeProvider`), Shadcn (CSS variables), and
Salesforce Lightning all do it, and a live brand switcher is just swapping CSS-variable
values. For ordinary single-runtime web UI, an existing token-themed library would serve
just as well.

The actual forcing functions are narrower:

- **Two renderers from one contract** — components must render both as live Web Components
  *and* as static, server-generated HTML (a Go widget in `presentation-spec`) for the
  deck → video/capture pipeline. No off-the-shelf library spans a browser runtime and a Go
  static renderer from a single contract. This is the real reason we couldn't just adopt.
- **Domain / presentation components** — protocol sequence diagrams, AAuth identity badges,
  the deck patterns — aren't available off the shelf.
- **Open standards, minimal deps** — Web Components + CSS custom properties + JSON Schema:
  a deliberate framework-agnostic, low-lock-in base (a preference, not a necessity).

For commodity, accessibility-heavy widgets (dialog, combobox) we'd skin a headless primitive
rather than reinvent — none are on the roadmap. Full rationale:
[Build vs. adopt (PRD §8b)](docs/specs/PRD.md).

## How we build: invent direct, refactor to components

New decks/pages/UI are **invented directly** in HTML/CSS aimed at the real target —
maximum flexibility, no premature constraints. Once the design stabilizes, the
**recurring / multi-target** pieces are **refactored into components** for reuse and
maintenance. One-offs stay direct; don't componentize everything. Full rationale and
checklist in [docs/workflow.md](docs/workflow.md).

## The idea: one component, many skins

A **component** here is a contract plus a renderer, and it commits to two things
only: its **data shape** (props) and its **theming contract** (the CSS custom
properties it reads). It hardcodes no colors and no brand decisions. A **design
system** is then just a *skin* — a palette plus the bindings that fill in the
theming contract. See `demo/demo.html`: the same `<pds-sequence-diagram>`,
the same flow data, rendered under three real brands (AIStandards.io, PlexusOne,
ProductBuildersHQ) purely by swapping token bindings — including light vs dark.

### Open role vocabulary — a *shared* contract

Components don't enumerate roles. Where an element carries a semantic role `X`,
the renderer reads `var(--role-color-X, currentColor)`. `--role-color-*` is a
**shared, system-wide** contract: identity roles (agent/human/workload) are a
design-system semantic, not a per-component one, so *every* role-colored
component reads the same slots. A brand binds its palette **once** and skins them
all:

```css
/* AIStandards.io */                       /* another brand */
--role-color-agent:    var(--agent);       --role-color-primary: var(--brand-primary);
--role-color-workload: var(--workload);    --role-color-accent:  var(--brand-accent);
```

So `agent`/`workload`, `primary`/`accent`, `client`/`server` are all valid — the
component neither knows nor cares. With no binding it falls back to
`currentColor`, so it always renders. Components with a lifecycle/verification
axis read a second shared contract, `--status-color-<status>`, the same way.
Component-local *structural* surfaces keep a component prefix (`--seq-*`,
`--badge-*`).

## Two renderers, one contract

Each component has a canonical **Lit Web Component** here (`lit/`) for live
targets — sites, apps, docs, slides. A **second renderer** realizes the *same
contract* elsewhere: the `sequence-diagram` component is also a Go widget in
[`grokify/presentation-spec`](https://github.com/grokify/presentation-spec) for
static/capture pipelines (server-side HTML → video). Both emit the same class
names and read the same shared `--role-color-*` contract, so **one skin drives both**
and their output is pixel-identical (verified: byte-for-byte, sha256 match). Pick the
renderer that fits the target; the contract and the skin stay put.

| Target | Renderer |
|--------|----------|
| Website, app, docs, live slides | Lit Web Component (`lit/`) |
| Static HTML / video capture | `grokify/presentation-spec` Go widget |

## Components

Nine components — each a contract + a `pds-<id>` Lit element (deck-facing ones also have a
Go widget). Full API, live examples, and per-component code are in the
**[gallery](docs/gallery/index.html)**.

| Component | Element | Category | What |
|-----------|---------|----------|------|
| `card` | `<pds-card>` | layout | themed glow/tinted content card (slot-based) |
| `compare-panel` | `<pds-compare-panel>` | data-display | side-by-side comparison columns |
| `cover` | `<pds-cover>` | layout | title/closing hero (slot-based) |
| `identity-badge` | `<pds-identity-badge>` | identity | verifiable AAuth identity chip (kind × status) |
| `legend` | `<pds-legend>` | data-display | role/status color key |
| `section-divider` | `<pds-section-divider>` | layout | numbered section title |
| `sequence-diagram` | `<pds-sequence-diagram>` | diagram | protocol sequence (actors + messages) |
| `stepper` | `<pds-stepper>` | navigation | presentational stage / lifecycle track |
| `system-diagram` | `<pds-system-diagram>` | diagram | node/edge architecture diagram (SVG) |

Components are either **data-driven** (set `.data`) or **slot-based** (author markup inside) —
one of each:

```js
// data-driven — sequence-diagram
import '@plexusone/components/lit/pds-sequence-diagram.js';
el.data = {
  heading: 'Sign. Verify. Access.',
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

```html
<!-- slot-based — card (kind → --role-color-<kind> skins the frame) -->
<pds-card kind="agent">
  <span slot="eyebrow">Now · the assembled agent</span>
  <h3>Assembled at runtime</h3>
  <p>Picks its tool chain live, one call at a time.</p>
</pds-card>
```

Full contracts: [`contracts/`](contracts/) · live examples + API: the
[gallery](docs/gallery/index.html).

## Consuming

```js
import '@plexusone/components/lit/pds-sequence-diagram.js';
```

A component reads its skin from the shared `--role-color-*` / `--status-color-*`
contracts (plus its own `--<prefix>-*` structural tokens) on an ancestor, typically
`:root`. Provide them from your design system's tokens — e.g.
[`aistandardsio-design-system/web-components/tokens.css`](https://github.com/aistandardsio/aistandardsio-design-system/tree/main/web-components).
Custom properties inherit through the shadow boundary, so setting them on the page
skins the Web Component too. See [Theming](docs/theming.md).

## Accessibility

Policy: **align to the standard (WAI-ARIA APG), own the API, defer library leverage.**
Every component declares its APG pattern in `accessibility.ariaPattern` — an APG widget
pattern (`Dialog`, `Tabs`, …) or `non-interactive` for presentational components. We align
*behavior* (roles/keyboard/focus) to the APG, never reshape our data-driven API to mirror a
vendor; meaning is never carried by color alone. We don't adopt a third-party a11y library
today (most are React-coupled and fight the Web-Component/standards choice, and our current
set is presentational). See [Accessibility](docs/accessibility.md).

## Docs & build

```bash
npm run docs:build   # regenerate the interactive gallery into docs/gallery/
npm run docs:serve   # regenerate + MkDocs preview at http://127.0.0.1:8000
npm run docs:site    # regenerate + build the static site to ./site
npm run validate     # dss contract validate ./contracts
npm run demo         # serve this dir; open /demo/demo.html (open-vocabulary demo)
```

`docs/gallery/` and `site/` are generated build output (gitignored) — regenerate with
`node gallery/build.mjs`, don't hand-edit.

## License

MIT
