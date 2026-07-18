// <pds-identity-badge> — Lit Web Component for the `identity-badge` contract
// (../contracts/identity-badge.json).
//
// A verifiable identity chip for an AAuth principal (agent / human / workload),
// with two OPEN, SHARED color axes:
//   - kind   → var(--role-color-<kind>)     shared with sequence-diagram & co.
//   - status → var(--status-color-<status>) shared with any status-bearing component
// It hardcodes no roles, no statuses, no colors. A brand binds --role-color-*
// and --status-color-* once (e.g. in tokens.css) and skins every component.
// Component-local structure uses --badge-* tokens. With nothing bound it renders
// in currentColor, so it always shows.
//
//   import './pds-identity-badge.js';
//   el.data = { identifier, label, kind, status, fingerprint, variant };
//   // or attributes: <pds-identity-badge identifier="aauth:a@x" kind="agent" status="verified">
import { LitElement, html, css, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

// Keep a token safe for use inside a CSS custom-property name.
const ident = (s) => String(s || '').replace(/[^a-zA-Z0-9-]/g, '');

// Fallback glyphs per conventional status (purely decorative; text tag carries meaning).
const STATUS_GLYPH = { verified: '✓', pending: '⧗', unverified: '?', revoked: '⊘' };

export class PdsIdentityBadge extends LitElement {
  static properties = {
    data: { type: Object },
    identifier: { type: String },
    label: { type: String },
    kind: { type: String },
    status: { type: String },
    fingerprint: { type: String },
    variant: { type: String },
  };

  static styles = css`
    :host { display: inline-block; color: var(--text, currentColor); }
    :host([hidden]) { display: none; }

    .badge {
      --kind: var(--_kind-color, currentColor);
      --stat: var(--_status-color, var(--kind));
      font-family: var(--font-mono, ui-monospace, monospace);
      color: var(--badge-label-color, currentColor);
      background: var(--badge-bg, transparent);
      border: 1px solid color-mix(in srgb, var(--kind) 55%, transparent);
      box-shadow: 0 0 22px -10px color-mix(in srgb, var(--kind) 45%, transparent);
    }

    /* chip */
    .badge.chip {
      display: inline-flex; align-items: center; gap: 9px;
      padding: 7px 13px; border-radius: var(--badge-radius, 999px);
      font-size: 13px; line-height: 1; white-space: nowrap;
    }
    .pip { width: 9px; height: 9px; border-radius: 999px; flex: none; background: var(--stat); box-shadow: 0 0 8px -1px var(--stat); }
    .chip .id { color: var(--badge-id-color, currentColor); opacity: 0.72; }
    .chip .name { font-weight: 600; }
    .chip .sep { opacity: 0.35; }
    .tag {
      font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
      color: var(--stat);
      padding: 3px 7px; border-radius: 6px;
      border: 1px solid color-mix(in srgb, var(--stat) 40%, transparent);
      background: color-mix(in srgb, var(--stat) 12%, transparent);
      display: inline-flex; align-items: center; gap: 5px;
    }
    .tag .g { font-size: 12px; }

    /* card */
    .badge.card {
      display: flex; flex-direction: column; gap: 10px;
      padding: 16px 18px; border-radius: calc(var(--badge-radius, 999px) / 44 + 10px);
      border-left: 3px solid var(--kind);
      min-width: 260px;
    }
    .card .row { display: flex; align-items: center; gap: 10px; }
    .card .name { font-weight: 700; font-size: 15px; }
    .card .kindtag {
      font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--kind); margin-left: auto;
    }
    .card .id { font-size: 13px; color: var(--badge-id-color, currentColor); word-break: break-all; }
    .card .fp { font-size: 11.5px; color: var(--badge-fingerprint-color, currentColor); opacity: 0.85; }
    .card .status-row { display: flex; align-items: center; gap: 8px; }
  `;

  _kind() { return this.data?.kind ?? this.kind ?? ''; }
  _status() { return this.data?.status ?? this.status ?? ''; }
  _identifier() { return this.data?.identifier ?? this.identifier ?? ''; }
  _label() { return this.data?.label ?? this.label ?? ''; }
  _fingerprint() { return this.data?.fingerprint ?? this.fingerprint ?? ''; }
  _variant() { return this.data?.variant ?? this.variant ?? 'chip'; }

  _kindColor() { const k = ident(this._kind()); return k ? `var(--role-color-${k}, currentColor)` : 'currentColor'; }
  _statusColor() { const s = ident(this._status()); return s ? `var(--status-color-${s}, var(--role-color-${s}, currentColor))` : ''; }

  _tag() {
    const s = this._status();
    if (!s) return nothing;
    const g = STATUS_GLYPH[s.toLowerCase()];
    return html`<span class="tag">${g ? html`<span class="g" aria-hidden="true">${g}</span>` : nothing}${s}</span>`;
  }

  render() {
    const id = this._identifier();
    const label = this._label();
    const kind = this._kind();
    const status = this._status();
    const kindColor = this._kindColor();
    const statusColor = this._statusColor();
    // Inline the resolved slots once; shadow CSS references --_kind-color / --_status-color.
    const vars = `--_kind-color:${kindColor};${statusColor ? `--_status-color:${statusColor};` : ''}`;
    const aria = `${label || id}${kind ? `, ${kind}` : ''}${status ? `, ${status}` : ''}`;

    if (this._variant() === 'card') {
      const fp = this._fingerprint();
      return html`
        <div class="badge card" role="group" aria-label=${aria} data-kind=${kind || nothing} data-status=${status || nothing} style=${vars}>
          <div class="row">
            <span class="pip"></span>
            <span class="name">${label || id}</span>
            ${kind ? html`<span class="kindtag">${kind}</span>` : nothing}
          </div>
          ${label ? html`<div class="id">${id}</div>` : nothing}
          ${fp ? html`<div class="fp">${fp}</div>` : nothing}
          <div class="status-row">${this._tag()}</div>
        </div>`;
    }

    return html`
      <div class="badge chip" role="group" aria-label=${aria} data-kind=${kind || nothing} data-status=${status || nothing} style=${vars}>
        <span class="pip"></span>
        ${label
          ? html`<span class="name">${label}</span><span class="sep">·</span><span class="id">${id}</span>`
          : html`<span class="id">${id}</span>`}
        ${this._tag()}
      </div>`;
  }
}

customElements.define('pds-identity-badge', PdsIdentityBadge);
