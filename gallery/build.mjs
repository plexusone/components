#!/usr/bin/env node
// Gallery generator. Reads ../contracts/*.json (the source of truth) plus example
// sidecars (./examples/<id>.json) and emits a SELF-CONTAINED interactive gallery
// into ../docs/gallery/ — index.html + components/<id>.html + copied assets + copied
// lit modules. Self-contained means it works both when served raw and when MkDocs
// copies docs/ verbatim into its built site. Zero dependencies.
//
//   node gallery/build.mjs        (run from the repo root)
//
// The per-component pages are DERIVED from the contracts — props, variants, states,
// theming contract, a11y, and usage all come straight from the JSON, so the docs
// cannot drift from the spec. Only the live example DATA lives outside the contract
// (in ./examples), because a contract describes shape, not instances.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateAll } from './validate.mjs';

const SELF = dirname(fileURLToPath(import.meta.url));   // gallery/
const ROOT = join(SELF, '..');                          // repo root
const CONTRACTS = join(ROOT, 'contracts');
const EXAMPLES = join(SELF, 'examples');
const ASSETS_SRC = join(SELF, 'assets');
const LIT_SRC = join(ROOT, 'lit');
const OUT = join(ROOT, 'docs', 'gallery');              // generated, self-contained

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tagFor = (id) => `pds-${id}`;

function readJSON(p) { return JSON.parse(readFileSync(p, 'utf8')); }

function loadContracts() {
  return readdirSync(CONTRACTS)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJSON(join(CONTRACTS, f)))
    .sort((a, b) => (b.llm?.priorityScore || 0) - (a.llm?.priorityScore || 0));
}

function loadExamples(id) {
  const p = join(EXAMPLES, `${id}.json`);
  return existsSync(p) ? readJSON(p) : { examples: [] };
}

function copyDir(src, dst, filter) {
  mkdirSync(dst, { recursive: true });
  for (const f of readdirSync(src)) {
    if (filter && !filter(f)) continue;
    copyFileSync(join(src, f), join(dst, f));
  }
}

// ---- shared chrome -------------------------------------------------------

function head(title, rel) {
  return `<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${rel}assets/brands.css" />
<link rel="stylesheet" href="${rel}assets/gallery.css" />`;
}

function topbar(rel) {
  return `<div class="topbar">
  <a class="brandmark" href="${rel}index.html">plexus<span class="dot">/</span>components</a>
  <div class="spacer"></div>
  <div class="brandswitch"><span class="lbl">Brand</span></div>
</div>`;
}

function footer() {
  return `<footer><div class="wrap">
    <span>@plexusone/components — one component, every brand.</span>
    <span>·</span>
    <span>Pages generated from <code class="mono">contracts/*.json</code> by <code class="mono">gallery/build.mjs</code>.</span>
  </div></footer>`;
}

// ---- component page ------------------------------------------------------

function propsTable(props) {
  if (!props?.length) return '';
  const rows = props.map((p) => `<tr>
      <td><span class="name">${esc(p.name)}</span>${p.required ? '<span class="req">req</span>' : ''}</td>
      <td><code>${esc(p.type || 'string')}</code>${p.default !== undefined ? ` <span class="muted">= ${esc(p.default)}</span>` : ''}</td>
      <td class="muted">${esc(p.description || '')}</td>
    </tr>`).join('');
  return `<div class="spec"><div class="cap">Props</div><table>
    <thead><tr><th>Name</th><th>Type</th><th>Description</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function listTable(cap, items, cols) {
  if (!items?.length) return '';
  const rows = items.map((it) => `<tr>
      <td><span class="name">${esc(it.id || it.name)}</span>${it.isDefault ? ' <span class="muted">(default)</span>' : ''}</td>
      <td class="muted">${esc(it.description || it.name || '')}</td>
    </tr>`).join('');
  return `<div class="spec"><div class="cap">${esc(cap)}</div><table>
    <thead><tr><th>${esc(cols[0])}</th><th>${esc(cols[1])}</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function themingTable(tc) {
  if (!tc?.tokens?.length) return '';
  const rows = tc.tokens.map((t) => `<tr>
      <td><code>${esc(t.cssProperty || t.id)}</code>${t.shared ? '<span class="shared">shared</span>' : ''}</td>
      <td class="muted">${esc(t.semantic || '')}</td>
      <td class="muted">${esc(t.description || '')}</td>
    </tr>`).join('');
  return `<div class="spec"><div class="cap">Theming contract — prefix <code>--${esc(tc.prefix)}-*</code></div>
    <table><thead><tr><th>CSS property</th><th>Semantic</th><th>Notes</th></tr></thead>
    <tbody>${rows}</tbody></table>
    ${tc.description ? `<div class="cap" style="border-top:1px solid var(--line);border-bottom:none;text-transform:none;letter-spacing:0;color:var(--text-muted);font-family:var(--font-sans)">${esc(tc.description)}</div>` : ''}</div>`;
}

function usageBlock(c) {
  const a = c.accessibility || {};
  const l = c.llm || {};
  const li = (arr, cls) => (arr || []).map((x) => `<li class="${cls || ''}">${esc(x)}</li>`).join('');
  return `<div class="usage">
    ${l.intent ? `<h4>Intent</h4><p class="muted">${esc(l.intent)}</p>` : ''}
    ${l.exampleUsage?.length ? `<h4>Example usage</h4><ul>${l.exampleUsage.map((x) => `<li><code>${esc(x)}</code></li>`).join('')}</ul>` : ''}
    ${l.antiPatterns?.length ? `<h4>Anti-patterns</h4><ul>${li(l.antiPatterns, 'anti')}</ul>` : ''}
    ${a.ariaPattern || a.role || a.screenReaderNotes ? `<h4>Accessibility</h4><ul>${a.ariaPattern ? `<li>APG pattern: <code>${esc(a.ariaPattern)}</code></li>` : ''}${a.role ? `<li>ARIA role: <code>${esc(a.role)}</code></li>` : ''}${(a.requiredAttributes || []).map((x) => `<li>Requires: ${esc(x)}</li>`).join('')}${a.screenReaderNotes ? `<li class="muted">${esc(a.screenReaderNotes)}</li>` : ''}</ul>` : ''}
  </div>`;
}

function attrStr(attrs) {
  return Object.entries(attrs || {}).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`)).join('');
}

// A "unit" is either { data } (data-driven, populated at runtime via [data-ex]) or
// { html, attrs } (slot-based, rendered inline as authored markup). Slot components
// (e.g. card) use html units; data components use data.
function renderUnit(tag, unit, marker) {
  if (unit && unit.html != null) return `<${tag}${attrStr(unit.attrs)}>${unit.html}</${tag}>`;
  return `<${tag} ${marker}></${tag}>`;
}

function canvasClass(e) {
  if (e.layout === 'grid') return 'grid';
  if (e.layout === 'wrap' || e.items) return 'wrap-items';
  return 'stage';
}

function exampleEls(ex, i) {
  const tag = ex.tag;
  if (ex.items) {
    return ex.items.map((it, j) => renderUnit(tag, it, `data-ex="${i}" data-item="${j}"`)).join('\n        ');
  }
  if (ex.html != null) {
    const hs = ex.height ? ` style="display:block;height:${ex.height}px;width:100%"` : '';
    return `<${tag}${attrStr(ex.attrs)}${hs}>${ex.html}</${tag}>`;
  }
  const style = ex.height ? ` style="display:block;height:${ex.height}px;width:100%"` : '';
  return `<${tag} data-ex="${i}"${style}></${tag}>`;
}

function componentPage(c) {
  const ex = loadExamples(c.id);
  const tag = tagFor(c.id);
  const examplesHTML = ex.examples.map((e, i) => `<div class="example">
      <div class="ex-head"><h3>${esc(e.title || 'Example')}</h3>${e.note ? `<p>${esc(e.note)}</p>` : ''}</div>
      <div class="canvas ${canvasClass(e)}"${e.layout === 'grid' && e.cols ? ` style="--cols:${e.cols}"` : ''}>
        ${exampleEls(e, i)}
      </div>
    </div>`).join('\n    ');

  const body = `${topbar('../')}
<div class="wrap">
  <div class="page-head">
    <div class="cat">${esc(c.category || 'component')}</div>
    <h1>${esc(c.name)}</h1>
    <p class="desc">${esc(c.description)}</p>
  </div>

  <section class="block">
    <h2 class="sec">Live examples — <span data-now-brand>AIStandards.io</span></h2>
    ${examplesHTML || '<p class="muted">No examples yet.</p>'}
  </section>

  <section class="block">
    <h2 class="sec">API</h2>
    ${propsTable(c.props)}
    ${listTable('Variants', c.variants, ['Variant', 'Description'])}
    ${listTable('States', c.states, ['State', 'Description'])}
    ${themingTable(c.themingContract)}
  </section>

  <section class="block">
    <h2 class="sec">Usage</h2>
    ${usageBlock(c)}
  </section>
</div>
${footer()}

<script type="application/json" id="ex-data">${JSON.stringify(ex)}</script>
<script type="module">
  import '../lit/${tag}.js';
  const ex = JSON.parse(document.getElementById('ex-data').textContent);
  ex.examples.forEach((e, i) => {
    if (e.items) {
      e.items.forEach((it, j) => {
        const el = document.querySelector('[data-ex="' + i + '"][data-item="' + j + '"]');
        if (el) el.data = it.data;
      });
    } else {
      const el = document.querySelector('[data-ex="' + i + '"]');
      if (el) el.data = e.data;
    }
  });
</script>
<script src="../assets/gallery.js"></script>`;

  return `<!doctype html>\n<html lang="en">\n<head>\n${head(c.name + ' — plexus/components', '../')}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

// ---- index ---------------------------------------------------------------

function indexPage(contracts) {
  const previews = {};
  const cards = contracts.map((c) => {
    const ex = loadExamples(c.id);
    const first = ex.examples[0];
    const pv = ex.preview;
    const tag = tagFor(c.id);
    // Slot-based preview (html) renders inline; data preview is populated at runtime.
    let previewEl;
    if (pv && pv.html != null) {
      previewEl = `<${tag}${attrStr(pv.attrs)}>${pv.html}</${tag}>`;
    } else {
      const previewData = pv?.data || (first ? (first.items ? first.items[0].data : first.data) : null);
      if (previewData) previews[c.id] = previewData;
      const height = pv ? pv.height : (first && !first.items ? 150 : null);
      const prevStyle = height ? ` style="display:block;height:${height}px;width:100%"` : '';
      previewEl = `<${tag} data-preview="${esc(c.id)}"${prevStyle}></${tag}>`;
    }
    return `<a class="card" href="components/${esc(c.id)}.html">
      <div class="preview">${previewEl}</div>
      <div class="meta">
        <div class="cat">${esc(c.category || 'component')}</div>
        <h3>${esc(c.name)}</h3>
        <p>${esc((c.description || '').split('. ')[0])}.</p>
        <div class="tags">${(c.llm?.tags || []).map((t) => `<span class="tag-pill">${esc(t)}</span>`).join('')}</div>
      </div>
    </a>`;
  }).join('\n    ');

  const body = `${topbar('')}
<div class="wrap">
  <header class="hero">
    <div class="eyebrow">Design System · Components</div>
    <h1>One component.<br />Every brand.</h1>
    <p class="lead">A brand-neutral component library. Each component commits only to its data shape and a token contract — no colors, no brand. Every design system skins the same implementation. Flip the brand switcher above and watch the whole page — chrome and components — reskin live.</p>
    <p class="now-brand">Now showing: <b data-now-brand>AIStandards.io</b> · try PlexusOne and ProductBuildersHQ (light) in the switcher.</p>
  </header>

  <section class="block">
    <h2 class="sec">Components</h2>
    <div class="cards">
    ${cards}
    </div>
  </section>
</div>
${footer()}

<script type="application/json" id="preview-data">${JSON.stringify(previews)}</script>
<script type="module">
  ${contracts.map((c) => `import './lit/${tagFor(c.id)}.js';`).join('\n  ')}
  const pv = JSON.parse(document.getElementById('preview-data').textContent);
  Object.keys(pv).forEach((id) => {
    const el = document.querySelector('[data-preview="' + id + '"]');
    if (el) el.data = pv[id];
  });
</script>
<script src="assets/gallery.js"></script>`;

  return `<!doctype html>\n<html lang="en">\n<head>\n${head('plexus/components — one component, every brand', '')}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

// ---- run -----------------------------------------------------------------

// Gate the build on the contract lint — a malformed contract fails fast.
const lint = validateAll();
if (lint.errors.length) {
  console.error(`✗ contract lint failed (${lint.errors.length} error(s)):`);
  for (const e of lint.errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ contract lint: ${lint.count} contract(s) OK`);

const contracts = loadContracts();

// Fresh, self-contained output tree.
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'components'), { recursive: true });
copyDir(ASSETS_SRC, join(OUT, 'assets'));
copyDir(LIT_SRC, join(OUT, 'lit'), (f) => f.endsWith('.js'));

for (const c of contracts) {
  writeFileSync(join(OUT, 'components', `${c.id}.html`), componentPage(c));
  console.log(`  docs/gallery/components/${c.id}.html`);
}
writeFileSync(join(OUT, 'index.html'), indexPage(contracts));
console.log('  docs/gallery/index.html  (+ assets/, lit/ copied)');
console.log(`Generated self-contained gallery for ${contracts.length} component(s).`);
