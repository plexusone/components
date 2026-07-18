// <pds-legend> — a compact key: colored swatches + labels. Data-driven. Each
// item's swatch reads the shared role contract via `role` (open) →
// var(--role-color-<role>). Structural surfaces use --legend-* tokens. No brand tokens.
//
//   import './pds-legend.js';
//   el.data = { prefix: 'Identity', items: [
//     { label: 'Human / Principal', role: 'human' },
//     { label: 'Agent / LLM workload', role: 'agent' },
//     { label: 'Deterministic service', role: 'workload' },
//   ] };
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

export class PdsLegend extends LitElement {
  static properties = { data: { type: Object } };

  static styles = css`
    :host { display: block; }
    .legend { display: flex; flex-wrap: wrap; align-items: center; gap: var(--legend-gap, 18px);
      font-family: var(--font-mono, ui-monospace, monospace); font-size: var(--legend-size, 13px); }
    .prefix { color: var(--legend-prefix-color, currentColor); opacity: 0.7; }
    .item { display: inline-flex; align-items: center; gap: 7px; color: var(--legend-label-color, inherit); }
    .dot { width: 10px; height: 10px; border-radius: 999px; flex: none; background: var(--_c, currentColor); }
  `;

  render() {
    const d = this.data || {};
    return html`
      <div class="legend" role="list" aria-label=${d.label || 'legend'}>
        ${d.prefix ? html`<span class="prefix">${d.prefix}</span>` : nothing}
        ${(d.items || []).map((it) => {
          const k = ident(it.role);
          const c = k ? `var(--role-color-${k}, currentColor)` : 'currentColor';
          return html`<span class="item" role="listitem" style=${`--_c:${c}`}><span class="dot"></span>${it.label}</span>`;
        })}
      </div>`;
  }
}

customElements.define('pds-legend', PdsLegend);
