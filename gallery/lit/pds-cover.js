// <pds-cover> — a title/closing hero layout. Slot-based: it centers slotted content
// (wordmark, heading, lead, footer) with hero spacing and typography. `align`
// chooses left or center. Structural surfaces use --cover-* tokens. No brand tokens.
//
//   import './pds-cover.js';
//   <pds-cover align="center">
//     <span slot="wordmark">AIStandards.io</span>
//     <h1>Identity for <em>every</em> HTTP client.</h1>
//     <p>Agents that act on our behalf need an identity the web can verify.</p>
//     <div slot="footer">…</div>
//   </pds-cover>
import { LitElement, html, css } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

export class PdsCover extends LitElement {
  static properties = { align: { type: String } };

  static styles = css`
    :host { display: block; height: 100%; }
    .cover {
      box-sizing: border-box; height: 100%;
      display: flex; flex-direction: column; justify-content: center; gap: 18px;
      padding: var(--cover-pad, 56px 72px);
      text-align: var(--_align, left); align-items: var(--_ai, flex-start);
    }
    ::slotted([slot="wordmark"]) {
      font-family: var(--font-mono, monospace); font-weight: 700; font-size: 18px;
      letter-spacing: -0.01em; margin-bottom: 6px;
    }
    ::slotted(h1) {
      margin: 0; font-family: var(--font-mono, monospace); font-weight: 700;
      font-size: var(--cover-title-size, 64px); letter-spacing: -0.02em; line-height: 1.06;
      color: var(--cover-title-color, inherit); max-width: 22ch;
    }
    ::slotted(p) {
      margin: 0; font-size: 22px; line-height: 1.5;
      color: var(--cover-lead-color, inherit); max-width: 52ch;
    }
    ::slotted([slot="footer"]) { margin-top: 14px; width: 100%; }
  `;

  render() {
    const center = this.align === 'center';
    return html`
      <div class="cover" style=${`--_align:${center ? 'center' : 'left'};--_ai:${center ? 'center' : 'flex-start'}`}>
        <slot name="wordmark"></slot>
        <slot></slot>
        <slot name="footer"></slot>
      </div>`;
  }
}

customElements.define('pds-cover', PdsCover);
