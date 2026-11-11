// Shared event-corpus loader for the offline MIRA data scripts.
//
// The event data files are plain ESM JavaScript, but the repository ships a
// CommonJS package.json (CRA) and the files use extensionless relative
// specifiers, so `await import()` needs the module hooks in scripts/miraDataLoader.mjs.
// No dependencies, no transpiling, and no regex fallback was required.

import { register } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const scriptsRoot = path.resolve(here, '..');

let hooksRegistered = false;
export function ensureHooks() {
  if (hooksRegistered) return;
  register(pathToFileURL(path.join(scriptsRoot, 'miraDataLoader.mjs')).href, import.meta.url);
  hooksRegistered = true;
}

ensureHooks();

export async function importDataModule(relativeFromScripts) {
  ensureHooks();
  return import(pathToFileURL(path.resolve(scriptsRoot, relativeFromScripts)).href);
}

/**
 * Assembles the event corpus exactly like src/App.js does (same order, same enrichment),
 * so the generated indices share provenance with the runtime event list.
 */
export async function loadEventCorpus() {
  const { historicalEvents } = await importDataModule('../src/data/mockData.js');
  const { curatedHistoricalEvents } = await importDataModule('../src/data/curatedEvents.js');
  const { verifiedHistoricalEventSupplement } = await importDataModule('../src/data/verifiedHistoricalEventSupplement.js');
  const { globalRegionalHistorySupplement } = await importDataModule('../src/data/globalRegionalHistorySupplement.js');
  const { globalTimelineEventsExpander } = await importDataModule('../src/data/globalTimelineEventsExpander.js');
  const { wikipediaEventEnrichment, wikipediaHistoricalEvents } = await importDataModule('../src/data/wikipediaEventEnrichment.js');
  const { examHistoricalEvents } = await importDataModule('../src/data/examHistoricalEvents.js');
  const { modernAndGlobalEventsSupplement } = await importDataModule('../src/data/modernAndGlobalEventsSupplement.js');
  const { globalTwentiethCenturySupplement } = await importDataModule('../src/data/globalTwentiethCenturySupplement.js');
  const { historicalConnectionsSupplement } = await importDataModule('../src/data/historicalConnectionsSupplement.js');
  const { russiaEurasiaMasterEncyclopedia } = await importDataModule('../src/data/russia/index.js');
  const { normalizeLegacyEvents } = await importDataModule('../src/data/legacyEventCorrections.js');

  const enrichCuratedEvent = (event) => {
    const enrichment = wikipediaEventEnrichment[event.id];
    if (!enrichment) return event;
    const { sources: additionalSources = [], relatedEvents: additionalRelations = [], ...details } = enrichment;
    const sourcesByUrl = new Map();
    [...(event.sources || []), ...additionalSources].forEach((source) => {
      if (source?.url && !sourcesByUrl.has(source.url)) sourcesByUrl.set(source.url, source);
    });
    return {
      ...event,
      ...details,
      sources: Array.from(sourcesByUrl.values()),
      relatedEvents: Array.from(new Set([...(event.relatedEvents || []), ...additionalRelations])),
    };
  };

  return [
    ...normalizeLegacyEvents(historicalEvents),
    ...curatedHistoricalEvents.map(enrichCuratedEvent),
    ...verifiedHistoricalEventSupplement,
    ...globalRegionalHistorySupplement,
    ...globalTimelineEventsExpander,
    ...wikipediaHistoricalEvents,
    ...examHistoricalEvents,
    ...modernAndGlobalEventsSupplement,
    ...globalTwentiethCenturySupplement,
    ...historicalConnectionsSupplement,
    ...russiaEurasiaMasterEncyclopedia,
  ];
}

export default loadEventCorpus;
