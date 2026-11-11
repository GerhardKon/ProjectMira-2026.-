// Validates the explicit, textbook-verified event relations used by the graph view.
//
// Fails with exit code 1 when:
//   * a relation uses a verb outside VERIFIED_RELATION_TYPES, or
//   * a relation endpoint is not an event id discoverable in src/data.
//
// Event ids are discovered with the same import-or-regex strategy as
// scripts/attachPolityIds.mjs: the corpus is assembled exactly like src/App.js does,
// then every other module under src/data is imported as pure ESM as a safety net.
//
// Usage: node scripts/validateEventGraph.mjs [--verbose]

import path from 'node:path';
import fs from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';

import { importDataModule, loadEventCorpus } from './lib/loadEventData.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataRoot = path.resolve(here, '../src/data');

const verbose = process.argv.includes('--verbose');

function normalizeId(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'string') return value.trim();
  return '';
}

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile() && /\.(js|mjs|cjs)$/.test(entry.name)) yield full;
  }
}

function looksLikeEvent(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return false;
  if (!normalizeId(record.id)) return false;
  const titled = Boolean(record.title || record.event || record.name);
  const dated = record.year !== undefined || record.date !== undefined;
  const described = Boolean(record.summary || record.description || record.causalSignificance);
  return titled && dated && described;
}

function collectEventIds(value, sink, depth = 0) {
  if (depth > 5 || value == null) return;
  if (Array.isArray(value)) {
    for (const item of value) collectEventIds(item, sink, depth + 1);
    return;
  }
  if (typeof value !== 'object') return;
  if (looksLikeEvent(value)) sink.add(normalizeId(value.id));
  for (const nested of Object.values(value)) {
    if (nested && typeof nested === 'object') collectEventIds(nested, sink, depth + 1);
  }
}

async function discoverEventIds() {
  const ids = new Set();
  const corpus = await loadEventCorpus();
  for (const event of corpus) {
    const id = normalizeId(event?.id);
    if (id) ids.add(id);
  }
  const corpusSize = ids.size;

  const skipped = [];
  let scannedModules = 0;
  for await (const file of walk(dataRoot)) {
    if (path.basename(file) === 'eventPolityIndex.js') continue;
    const rel = path.relative(path.resolve(here, '..'), file);
    try {
      const moduleNamespace = await import(pathToFileURL(file).href);
      scannedModules += 1;
      for (const exported of Object.values(moduleNamespace)) collectEventIds(exported, ids);
    } catch (error) {
      skipped.push(`${rel} (${error?.code || error?.name})`);
    }
  }

  return { ids, corpusSize, skipped, scannedModules };
}

async function main() {
  const { VERIFIED_EVENT_RELATIONS: relations, VERIFIED_RELATION_TYPES } = await importDataModule('../src/data/verifiedEventRelations.js');
  const polityIndex = await importDataModule('../src/data/eventPolityIndex.js');
  const { ids: knownIds, corpusSize, skipped, scannedModules } = await discoverEventIds();

  const vocabulary = new Set(VERIFIED_RELATION_TYPES);
  const problems = [];
  const seen = new Set();
  const extraNotes = [];
  let duplicates = 0;

  relations.forEach((relation, index) => {
    const from = normalizeId(relation?.from);
    const to = normalizeId(relation?.to);
    const kind = typeof relation?.relation === 'string' ? relation.relation.trim() : '';
    const at = `relation #${index} (${from || '?'} -> ${to || '?'} ${kind || '?'})`;

    if (!from || !to) problems.push(`${at}: missing endpoint id`);
    if (!vocabulary.has(kind)) {
      problems.push(`${at}: relation type "${kind || 'none'}" is outside the verified vocabulary [${[...vocabulary].join(', ')}]`);
    }
    if (from && to && from === to) problems.push(`${at}: self loop`);

    for (const endpoint of [from, to]) {
      if (!endpoint) continue;
      if (!knownIds.has(endpoint)) problems.push(`${at}: "${endpoint}" is not present in any src/data event record`);
    }

    const key = `${from}|${to}|${kind}`;
    if (seen.has(key)) {
      duplicates += 1;
      problems.push(`${at}: duplicate edge`);
    }
    seen.add(key);
  });

  const directional = relations.filter((relation) => relation.relation !== 'contemporary').length;
  const contemporary = relations.length - directional;
  const polityEntries = Object.keys(polityIndex.EVENT_POLITY_MAP);
  const politiesMatched = polityEntries.filter((id) => (polityIndex.EVENT_POLITY_MAP[id].polityIds || []).length).length;

  if (skipped.length) extraNotes.push(`skipped modules: ${skipped.length}`);
  if (duplicates) extraNotes.push(`duplicate edges: ${duplicates}`);

  const stats = `verified relations: ${relations.length} (${directional} directional, ${contemporary} contemporary) | `
    + `endpoints validated against ${knownIds.size} event ids (${corpusSize} from the App.js corpus, ${scannedModules} src/data modules scanned) | `
    + `EVENT_POLITY_MAP: ${politiesMatched}/${polityEntries.length} events with polities`
    + (extraNotes.length ? ` | ${extraNotes.join(' | ')}` : '');

  if (problems.length) {
    console.error(`event graph validation FAILED (${problems.length} problem(s)):`);
    for (const problem of problems) console.error(`  - ${problem}`);
    console.error(stats);
    process.exit(1);
  }

  if (verbose) {
    if (skipped.length) console.log('skipped modules:', skipped.join(', '));
    for (const relation of relations) console.log(`  ok: ${relation.from} -${relation.relation}-> ${relation.to}`);
  }
  console.log(`event graph validation OK. ${stats}`);
}

main().catch((error) => {
  console.error('event graph validation crashed:', error);
  process.exit(1);
});
