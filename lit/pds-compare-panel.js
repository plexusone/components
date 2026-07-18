// <pds-compare-panel> — a side-by-side comparison of two or more columns, each a
// titled list of statements (optionally key/value rows). Data-driven. Each column's
// accent reads the shared role contract via `kind`. Structural surfaces use
// component-local --cmp-* tokens. No brand tokens.
//
//   import './pds-compare-panel.js';
//   el.data = { columns: [
//     { title: 'OAuth Scope',   kind: 'workload', items: [ { label: 'What', value: 'Standing permission' } ] },
//     { title: 'AAuth Mission', kind: 'agent',    items: [ { label: 'What', value: 'Bounded objective' } ] },
//   ] };
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

export class PdsComparePanel extends LitElement {
  static properties = { data: { type: Object } };

  static styles = css`
    :host { display: block; height: 100%; }
    .wrap { display: flex; flex-direction: column; height: 100%; }
    .head { margin-bottom: 18px; }
    .eyebrow { font-family: var(--font-mono, monospace); font-size: 13px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--accent, currentColor); margin-bottom: 10px; }
    .head h2 { margin: 0; font-family: var(--font-mono, inherit); font-size: 30px; font-weight: 700; letter-spacing: -0.01em; text-transform: uppercase; color: var(--cmp-heading-color, inherit); }
    .head .lead { margin: 6px 0 0; font-size: 18px; color: var(--cmp-subhead-color, inherit); }
    .foot { margin-top: 16px; font-size: 15px; color: var(--cmp-footnote-color, inherit); }
    .cols { display: grid; grid-template-columns: repeat(var(--n, 2), 1fr); gap: 18px; flex: 1; min-height: 0; }
    .col {
      --a: var(--_a, currentColor);
      display: flex; flex-direction: column; min-width: 0;
      border: 1px solid var(--cmp-border, color-mix(in srgb, var(--a) 24%, transparent));
      border-radius: 14px; padding: 18px 20px;
      background: var(--cmp-bg, color-mix(in srgb, var(--a) 5%, transparent));
    }
    .col h3 { margin: 0 0 10px; font-family: var(--font-mono, inherit); font-size: 17px; font-weight: 700; color: var(--a); }
    .row { display: flex; gap: 12px; padding: 9px 0; border-top: 1px solid var(--cmp-divider, color-mix(in srgb, currentColor 12%, transparent)); }
    .row.first { border-top: none; }
    .k { flex: 0 0 32%; font-family: var(--font-mono, inherit); font-size: 12px; line-height: 1.4; color: var(--cmp-key-color, inherit); opacity: 0.72; }
    .v { flex: 1; min-width: 0; font-size: 14px; line-height: 1.45; color: var(--cmp-value-color, inherit); }
  `;

  render() {
    const d = this.data || {};
    const cols = d.columns || [];
    return html`
      <div class="wrap">
        ${d.eyebrow || d.heading || d.subhead ? html`
          <div class="head">
            ${d.eyebrow ? html`<div class="eyebrow">${d.eyebrow}</div>` : nothing}
            ${d.heading ? html`<h2>${d.heading}</h2>` : nothing}
            ${d.subhead ? html`<p class="lead">${d.subhead}</p>` : nothing}
          </div>` : nothing}
        <div class="cols" style=${`--n:${cols.length || 2}`} role="group" aria-label=${d.label || 'comparison'}>
          ${cols.map((c) => {
            const k = ident(c.kind);
            const a = k ? `var(--role-color-${k}, currentColor)` : 'currentColor';
            return html`
              <div class="col" style=${`--_a:${a}`}>
                ${c.title ? html`<h3>${c.title}</h3>` : nothing}
                ${(c.items || []).map((it, i) => html`
                  <div class="row ${i === 0 ? 'first' : ''}">
                    ${it.label ? html`<span class="k">${it.label}</span>` : nothing}
                    <span class="v">${it.value}</span>
                  </div>`)}
              </div>`;
          })}
        </div>
        ${d.footnote ? html`<div class="foot">${d.footnote}</div>` : nothing}
      </div>`;
  }
}

customElements.define('pds-compare-panel', PdsComparePanel);
