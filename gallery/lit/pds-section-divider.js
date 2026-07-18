// <pds-section-divider> — a slide/section title marker: a large index number,
// a heading, and an optional lead. Data-driven. The accent reads the shared
// role contract when `kind` is set, else a component-local --sd-accent token
// (default currentColor). Structural surfaces use --sd-* tokens. No brand tokens.
//
//   import './pds-section-divider.js';
//   el.data = { number: '01', title: 'The Shift', lead: 'Why the ground moved.', kind: 'agent' };
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

export class PdsSectionDivider extends LitElement {
  static properties = { data: { type: Object } };

  static styles = css`
    :host { display: block; height: 100%; }
    .wrap { display: flex; flex-direction: column; justify-content: center; height: 100%; gap: 14px; }
    .num { font-family: var(--font-mono, monospace); font-size: 88px; font-weight: 700; line-height: 1; color: var(--_accent, currentColor); }
    h2 { margin: 0; font-family: var(--font-mono, inherit); font-size: 46px; font-weight: 700; letter-spacing: -0.02em; color: var(--sd-title-color, inherit); }
    .lead { margin: 0; font-size: 20px; line-height: 1.5; color: var(--sd-lead-color, inherit); max-width: 60ch; }
  `;

  render() {
    const d = this.data || {};
    const k = ident(d.kind);
    const accent = k ? `var(--role-color-${k}, currentColor)` : 'var(--sd-accent, currentColor)';
    return html`
      <div class="wrap" style=${`--_accent:${accent}`} role="group" aria-label=${d.title || nothing}>
        ${d.number ? html`<div class="num">${d.number}</div>` : nothing}
        ${d.title ? html`<h2>${d.title}</h2>` : nothing}
        ${d.lead ? html`<p class="lead">${d.lead}</p>` : nothing}
      </div>`;
  }
}

customElements.define('pds-section-divider', PdsSectionDivider);
