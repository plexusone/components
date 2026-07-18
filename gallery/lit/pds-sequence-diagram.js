// <pds-sequence-diagram> — Lit Web Component for the `sequence-diagram`
// contract (../contracts/sequence-diagram.json).
//
// Brand- AND vocabulary-neutral. It emits only semantic hooks (data-role,
// data-dir, geometry custom props) and derives each color from the SHARED OPEN
// role contract: for a message/actor with role "X" it reads var(--role-color-X).
// It hardcodes no roles — aistandardsio uses agent/human/workload, another brand
// may use client/server/store; each design system defines the matching
// --role-color-* tokens. With none set, the diagram renders in currentColor.
//
// One implementation; every brand skins it by binding --role-color-* to its own
// palette. Because --role-color-* is shared across components, that one binding
// also skins the identity-badge and any other role-colored component — and it
// inherits through the shadow boundary, so it skins the Go widget in
// presentation-spec too. Structural surfaces use component-local --seq-* tokens.
//
//   import './pds-sequence-diagram.js';
//   el.data = { actors:[{id,label,role}], messages:[{from,to,label,note,role,dashed}], ... };
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

// Keep a role safe for use inside a CSS custom-property name.
const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

export class PdsSequenceDiagram extends LitElement {
  static properties = { data: { type: Object } };

  static styles = css`
    :host { display: block; height: 100%; color: var(--text, currentColor); }
    .wrap { display: flex; flex-direction: column; height: 100%; }

    .head { margin-bottom: 20px; }
    .eyebrow {
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 13px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--accent, currentColor); display: flex; align-items: center; gap: 10px; margin-bottom: 12px;
    }
    .eyebrow::before { content: ""; width: 22px; height: 2px; background: var(--accent, currentColor); display: inline-block; }
    h2 { margin: 0; font-family: var(--font-mono, ui-monospace, monospace); font-size: 34px; font-weight: 700; letter-spacing: -0.01em; text-transform: uppercase; color: var(--text, inherit); }
    .lead { margin: 6px 0 0; font-size: 20px; line-height: 1.5; color: var(--text-muted, inherit); }

    /* ---- sequence-diagram base: structure only; color via --seq-*-color ---- */
    .seq { display: flex; flex-direction: column; flex: 1; min-height: 0; }
    .seq-head { display: grid; grid-template-columns: repeat(var(--n), 1fr); margin-bottom: 4px; }
    .seq-actor { display: flex; justify-content: center; }
    .seq-badge {
      display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 999px;
      font-family: var(--font-mono, ui-monospace, monospace); font-size: 12.5px; font-weight: 600; white-space: nowrap;
      color: var(--seq-actor-color, currentColor);
      border: 1px solid color-mix(in srgb, var(--seq-actor-color, currentColor) 50%, transparent);
      background: color-mix(in srgb, var(--seq-actor-color, currentColor) 8%, transparent);
      box-shadow: 0 0 20px -8px color-mix(in srgb, var(--seq-actor-color, currentColor) 40%, transparent);
    }
    .seq-dot { width: 9px; height: 9px; border-radius: 999px; flex: none; background: var(--seq-actor-color, currentColor); }
    .seq-body { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .seq-lifelines { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--n), 1fr); pointer-events: none; z-index: 0; }
    .seq-lifelines i { justify-self: center; width: 2px; background: var(--seq-lifeline, currentColor); opacity: 0.5; }
    .seq-msgs { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; padding: 8px 0; }
    .seq-msg { display: grid; grid-template-columns: repeat(var(--n), 1fr); grid-template-rows: auto auto; row-gap: 4px; }
    .seq-label { grid-row: 1; grid-column: var(--from) / var(--to); align-self: end; text-align: center; font-family: var(--font-mono, ui-monospace, monospace); font-size: 12px; line-height: 1.3; color: var(--seq-label-color, currentColor); padding: 0 6px; }
    .seq-label small { color: var(--seq-note-color, currentColor); opacity: 0.75; }
    .seq-line { grid-row: 2; grid-column: var(--from) / var(--to); align-self: center; height: 0; margin: 0 10px; position: relative; border-top: 2px solid var(--seq-msg-color, currentColor); }
    .seq-msg[data-dashed] .seq-line { border-top-style: dashed; }
    .seq-msg[data-dir="ltr"] .seq-line::after { content: ""; position: absolute; right: -2px; top: -5px; border: 5px solid transparent; border-left: 9px solid var(--seq-msg-color, currentColor); }
    .seq-msg[data-dir="rtl"] .seq-line::after { content: ""; position: absolute; left: -2px; top: -5px; border: 5px solid transparent; border-right: 9px solid var(--seq-msg-color, currentColor); }
    .seq-self { grid-row: 2; grid-column: var(--from) / var(--to); align-self: center; justify-self: center; height: 18px; width: 60%; position: relative; border: 2px solid var(--seq-msg-color, currentColor); border-left: none; border-radius: 0 6px 6px 0; }
    .seq-self::after { content: ""; position: absolute; left: -2px; bottom: -6px; border: 5px solid transparent; border-right: 9px solid var(--seq-msg-color, currentColor); }
    .seq-footnote { margin-top: 6px; font-size: 12px; font-family: var(--font-mono, ui-monospace, monospace); color: var(--seq-footnote-color, currentColor); opacity: 0.85; }
  `;

  _index(actors, id) { const i = actors.findIndex((a) => a.id === id); return i < 0 ? 1 : i + 1; }
  _fromTo(actors, from, to) { let a = this._index(actors, from), b = this._index(actors, to); if (a > b) [a, b] = [b, a]; return [a, b + 1]; }
  // Resolve a role to its color slot, open-vocabulary: role "X" → var(--role-color-X).
  // --role-color-* is the SHARED, cross-component identity/role color contract;
  // every component that colors by role reads the same slots, so a brand binds
  // its palette once and skins them all.
  _roleColor(role) { const r = ident(role); return r ? `var(--role-color-${r}, currentColor)` : 'currentColor'; }

  render() {
    const d = this.data || {};
    const actors = d.actors || [];
    const n = actors.length;
    return html`
      <div class="wrap">
        ${d.eyebrow || d.heading || d.subhead ? html`
          <div class="head">
            ${d.eyebrow ? html`<div class="eyebrow">${d.eyebrow}</div>` : nothing}
            ${d.heading ? html`<h2>${d.heading}</h2>` : nothing}
            ${d.subhead ? html`<p class="lead">${d.subhead}</p>` : nothing}
          </div>` : nothing}
        <div class="seq" style=${`--n:${n}`}>
          <div class="seq-head" part="head">
            ${actors.map((a) => html`
              <div class="seq-actor" data-role=${a.role || nothing} part="actor"
                   style=${`--seq-actor-color:${this._roleColor(a.role)}`}>
                <span class="seq-badge"><span class="seq-dot"></span>${a.label}</span>
              </div>`)}
          </div>
          <div class="seq-body">
            <div class="seq-lifelines">${actors.map(() => html`<i></i>`)}</div>
            <div class="seq-msgs">
              ${(d.messages || []).map((m) => {
                const self = m.from === m.to;
                const [from, to] = this._fromTo(actors, m.from, m.to);
                const dir = self ? nothing : (this._index(actors, m.from) <= this._index(actors, m.to) ? 'ltr' : 'rtl');
                return html`
                  <div class="seq-msg" part="message"
                       data-role=${m.role || nothing} data-dir=${dir}
                       ?data-dashed=${!!m.dashed} ?data-self=${self}
                       style=${`--from:${from};--to:${to};--seq-msg-color:${this._roleColor(m.role)}`}>
                    <div class="seq-label">${m.label}${m.note ? html` <small>${m.note}</small>` : nothing}</div>
                    ${self ? html`<div class="seq-self"></div>` : html`<div class="seq-line"></div>`}
                  </div>`;
              })}
            </div>
          </div>
        </div>
        ${d.footnote ? html`<div class="seq-footnote">${d.footnote}</div>` : nothing}
      </div>`;
  }
}

customElements.define('pds-sequence-diagram', PdsSequenceDiagram);
