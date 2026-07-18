// <pds-stepper> — a presentational sequence of stages/steps (e.g. a lifecycle:
// proposed → approved → active → complete), each a labeled node with an optional
// description, connected by arrows. Data-driven. Each stage's accent reads the
// shared role contract via `role`. Structural surfaces use --step-* tokens. No
// brand tokens.
//
//   import './pds-stepper.js';
//   el.data = { stages: [
//     { label: 'Proposed', description: 'Agent submits objective + permissions', role: 'muted' },
//     { label: 'Approved', description: 'Human grants a subset / constrains', role: 'human' },
//     { label: 'Active',   description: 'Agent operates within the envelope', role: 'agent' },
//     { label: 'Complete', description: 'Authority ends with the goal', role: 'success' },
//   ] };
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

export class PdsStepper extends LitElement {
  static properties = { data: { type: Object } };

  static styles = css`
    :host { display: block; }
    .track { display: flex; align-items: stretch; width: 100%; }
    .stage {
      --c: var(--_c, currentColor);
      flex: 1; display: flex; flex-direction: column; gap: 6px;
      padding: 14px 16px; border-radius: 12px;
      border: 1px solid var(--step-border, color-mix(in srgb, var(--c) 32%, transparent));
      background: var(--step-bg, color-mix(in srgb, var(--c) 6%, transparent));
    }
    .lbl { font-family: var(--font-mono, monospace); font-size: 13px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--c); }
    .desc { font-size: 13px; line-height: 1.4; color: var(--step-desc-color, inherit); }
    .sep { display: flex; align-items: center; padding: 0 12px; font-size: 18px; color: var(--step-connector-color, currentColor); opacity: 0.5; }
  `;

  render() {
    const d = this.data || {};
    const stages = d.stages || [];
    return html`
      <div class="track" role="list" aria-label=${d.label || 'stages'}>
        ${stages.map((s, i) => {
          const k = ident(s.role);
          const c = k ? `var(--role-color-${k}, currentColor)` : 'currentColor';
          return html`
            ${i > 0 ? html`<div class="sep" aria-hidden="true">→</div>` : nothing}
            <div class="stage" role="listitem" style=${`--_c:${c}`}>
              <span class="lbl">${s.label}</span>
              ${s.description ? html`<span class="desc">${s.description}</span>` : nothing}
            </div>`;
        })}
      </div>`;
  }
}

customElements.define('pds-stepper', PdsStepper);
