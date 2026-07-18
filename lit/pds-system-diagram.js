// <pds-system-diagram> — a node/edge architecture diagram. Data-driven: nodes are
// boxes at author-provided coordinates (in the diagram's viewBox space); edges
// connect node ids and are auto-clipped to the node borders with an arrowhead.
// Node color reads the shared role contract via `role`. Structural surfaces use
// --sys-* tokens. No brand tokens. (Colors are applied via CSS `style` because SVG
// presentation attributes don't accept var()/color-mix().)
//
//   import './pds-system-diagram.js';
//   el.data = {
//     viewBox: '0 0 1140 400',
//     nodes: [ { id: 'human', label: 'Human', sublabel: 'principal', role: 'human', x: 40, y: 160, w: 170, h: 84 } ],
//     edges: [ { from: 'human', to: 'agent', label: 'delegates', dashed: false } ],
//   };
import { LitElement, html, css, svg, nothing } from 'https://cdn.jsdelivr.net/npm/lit@3/+esm';

const ident = (r) => String(r || '').replace(/[^a-zA-Z0-9-]/g, '');

// Point on node n's border along the ray from n's center toward (tx, ty).
function borderPoint(n, tx, ty) {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  const dx = tx - cx, dy = ty - cy;
  if (dx === 0 && dy === 0) return [cx, cy];
  const sx = dx !== 0 ? (n.w / 2) / Math.abs(dx) : Infinity;
  const sy = dy !== 0 ? (n.h / 2) / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return [cx + dx * s, cy + dy * s];
}

export class PdsSystemDiagram extends LitElement {
  static properties = { data: { type: Object } };

  static styles = css`
    :host { display: block; height: 100%; }
    svg { width: 100%; height: 100%; font-family: var(--font-mono, ui-monospace, monospace); }
  `;

  render() {
    const d = this.data || {};
    const nodes = d.nodes || [];
    const edges = d.edges || [];
    const byId = {};
    nodes.forEach((n) => { byId[n.id] = n; });
    const roleColor = (r) => { const k = ident(r); return k ? `var(--role-color-${k}, currentColor)` : 'currentColor'; };
    const edgeStroke = 'var(--sys-edge-color, currentColor)';

    return html`
      <svg viewBox=${d.viewBox || '0 0 1140 400'} role="img" aria-label=${d.label || 'system diagram'}>
        <defs>
          <marker id="pds-arrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto">
            <path d="M0,0 L7,3 L0,6 Z" style=${`fill:${edgeStroke}`}></path>
          </marker>
        </defs>
        ${edges.map((e) => {
          const a = byId[e.from], b = byId[e.to];
          if (!a || !b) return nothing;
          const ac = [a.x + a.w / 2, a.y + a.h / 2];
          const bc = [b.x + b.w / 2, b.y + b.h / 2];
          const [x1, y1] = borderPoint(a, bc[0], bc[1]);
          const [x2, y2] = borderPoint(b, ac[0], ac[1]);
          return svg`
            <line x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke-width="1.5"
              stroke-dasharray=${e.dashed ? '5 4' : nothing}
              marker-end="url(#pds-arrow)" style=${`stroke:${edgeStroke}`}></line>
            ${e.label ? svg`<text x=${(x1 + x2) / 2} y=${(y1 + y2) / 2 - 6} font-size="11" text-anchor="middle"
              style="fill:var(--sys-edge-label-color, currentColor);opacity:0.85">${e.label}</text>` : nothing}`;
        })}
        ${nodes.map((n) => {
          const c = roleColor(n.role);
          const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
          return svg`
            <g>
              <rect x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx="12"
                stroke-dasharray=${n.dashed ? '5 4' : nothing}
                style=${`fill:color-mix(in srgb, ${c} 8%, transparent);stroke:${c};stroke-opacity:0.6`}></rect>
              <text x=${cx} y=${n.sublabel ? cy - 4 : cy + 5} font-size="15" font-weight="700"
                text-anchor="middle" style=${`fill:${c}`}>${n.label}</text>
              ${n.sublabel ? svg`<text x=${cx} y=${cy + 15} font-size="11" text-anchor="middle"
                style="fill:var(--sys-sublabel-color, currentColor);opacity:0.7">${n.sublabel}</text>` : nothing}
            </g>`;
        })}
      </svg>`;
  }
}

customElements.define('pds-system-diagram', PdsSystemDiagram);
