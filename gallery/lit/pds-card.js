// <pds-card> — themed content container (the "glow/tinted card").
//
// A SLOT-BASED component (unlike our data-driven widgets): the card themes a
// frame + eyebrow and you slot the body. `kind` is an OPEN role read from the
// shared contract — var(--role-color-<kind>) drives the accent, tint, and glow.
// Structural surfaces use component-local --card-* tokens. No brand tokens.
//
//   import './pds-card.js';
//   <pds-card kind="agent" variant="row">
//     <span slot="lead">1</span>                 <!-- optional leading element -->
//     <span slot="eyebrow">Then · written client</span>
//     <h3>Authored &amp; registered</h3>
//     <ul><li>…</li></ul>
//   </pds-card>
import { LitElement, html, css } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

export class PdsCard extends LitElement {
  static properties = { kind: { type: String }, variant: { type: String } };

  static styles = css`
    :host { display: block; height: 100%; }
    .card {
      --a: var(--_accent, currentColor);
      box-sizing: border-box; height: 100%;
      display: flex; flex-direction: column; gap: 12px;
      border-radius: var(--card-radius, 16px);
      padding: var(--card-pad, 22px 24px);
      background: var(--card-bg, color-mix(in srgb, var(--a) 7%, transparent));
      border: 1px solid var(--card-border, color-mix(in srgb, var(--a) 32%, transparent));
      box-shadow: var(--card-glow, 0 0 44px -20px color-mix(in srgb, var(--a) 55%, transparent));
      color: var(--card-fg, inherit);
      font-family: var(--font-sans, inherit);
    }
    .card.row { flex-direction: row; align-items: center; gap: 18px; }
    .body { display: flex; flex-direction: column; gap: 8px; min-width: 0; }

    ::slotted([slot="lead"]) {
      flex: none; font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 34px; font-weight: 700; line-height: 1; color: var(--a);
    }
    ::slotted([slot="eyebrow"]) {
      display: block; font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 12px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase;
      color: var(--a); margin-bottom: 2px;
    }
    ::slotted(h3) { margin: 0; font-family: var(--font-mono, inherit); font-size: 19px; font-weight: 700; color: var(--card-heading, inherit); }
    ::slotted(p) { margin: 0; font-size: 15px; line-height: 1.5; color: var(--card-fg, inherit); }
    ::slotted(ul) { margin: 0; padding-left: 18px; font-size: 14px; line-height: 1.6; color: var(--card-fg, inherit); }
    ::slotted(.code) {
      font-family: var(--font-mono, monospace); font-size: 13px; line-height: 1.5; white-space: pre-wrap;
      background: color-mix(in srgb, currentColor 6%, transparent); border-radius: 8px; padding: 12px 14px;
    }
  `;

  _accent() { const k = ident(this.kind); return k ? `var(--role-color-${k}, currentColor)` : 'currentColor'; }

  render() {
    return html`
      <div class="card ${this.variant === 'row' ? 'row' : ''}" style=${`--_accent:${this._accent()}`} part="card">
        <slot name="lead"></slot>
        <div class="body">
          <slot name="eyebrow"></slot>
          <slot></slot>
        </div>
      </div>`;
  }
}

customElements.define('pds-card', PdsCard);
