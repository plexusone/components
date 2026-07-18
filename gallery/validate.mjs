#!/usr/bin/env node
// Contract lint — gates the build on the library's invariants. Stronger and more
// specific than the generic Component JSON Schema: it enforces OUR conventions
// (ariaPattern required, no brand tokens, id↔filename, example integrity) that the
// growing contract set must not drift from.
//
//   node gallery/validate.mjs      # standalone: prints + exits 1 on any error
//   import { validateAll }         # from build.mjs: throws on any error
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = dirname(fileURLToPath(import.meta.url));
const ROOT = join(SELF, '..');
const CONTRACTS = join(ROOT, 'contracts');
const LIT = join(ROOT, 'lit');
const EXAMPLES = join(SELF, 'examples');

export function validateAll() {
  const errors = [];
  const err = (f, m) => errors.push(`${f}: ${m}`);
  const files = readdirSync(CONTRACTS).filter((f) => f.endsWith('.json'));
  const seenIds = new Map();

  for (const file of files) {
    const path = join(CONTRACTS, file);
    let c;
    try { c = JSON.parse(readFileSync(path, 'utf8')); }
    catch (e) { err(file, `invalid JSON: ${e.message}`); continue; }

    const expectId = basename(file, '.json');
    // id ↔ filename
    if (c.id !== expectId) err(file, `id "${c.id}" must equal filename "${expectId}"`);
    // uniqueness
    if (seenIds.has(c.id)) err(file, `duplicate id "${c.id}" (also in ${seenIds.get(c.id)})`);
    else seenIds.set(c.id, file);

    // required top-level fields
    for (const k of ['name', 'description', 'category', 'themingContract', 'accessibility']) {
      if (c[k] == null) err(file, `missing required field "${k}"`);
    }
    if (!Array.isArray(c.props)) err(file, `"props" must be an array`);

    // OUR rules
    if (!Array.isArray(c.tokensUsed) || c.tokensUsed.length !== 0)
      err(file, `"tokensUsed" must be [] — components reference the shared/local contracts, not brand tokens`);

    const a = c.accessibility || {};
    if (typeof a.ariaPattern !== 'string' || !a.ariaPattern.trim())
      err(file, `accessibility.ariaPattern is required (an APG pattern, or "non-interactive")`);

    const tc = c.themingContract || {};
    if (!Array.isArray(tc.tokens) || tc.tokens.length === 0)
      err(file, `themingContract.tokens must be a non-empty array`);

    // canonical renderer must exist
    const litFile = join(LIT, `pds-${c.id}.js`);
    if (!existsSync(litFile)) err(file, `missing Lit renderer lit/pds-${c.id}.js`);

    // example sidecar integrity (optional file, but if present must be well-formed)
    const exPath = join(EXAMPLES, `${c.id}.json`);
    if (existsSync(exPath)) {
      let ex;
      try { ex = JSON.parse(readFileSync(exPath, 'utf8')); }
      catch (e) { err(`examples/${c.id}.json`, `invalid JSON: ${e.message}`); ex = null; }
      if (ex) {
        const tag = `pds-${c.id}`;
        (ex.examples || []).forEach((e, i) => {
          if (e.tag && e.tag !== tag) err(`examples/${c.id}.json`, `example ${i} tag "${e.tag}" must be "${tag}"`);
          const units = e.items || [e];
          units.forEach((u, j) => {
            if (u.data == null && u.html == null)
              err(`examples/${c.id}.json`, `example ${i}${e.items ? ` item ${j}` : ''} needs "data" or "html"`);
          });
        });
      }
    }
  }
  return { errors, count: files.length };
}

// Run standalone.
if (import.meta.url === `file://${process.argv[1]}`) {
  const { errors, count } = validateAll();
  if (errors.length) {
    console.error(`✗ contract lint: ${errors.length} error(s) across ${count} contract(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`✓ contract lint: ${count} contract(s) OK`);
}
