#!/usr/bin/env node
// Deliverable A — offline generator for src/data/eventPolityIndex.js.
//
// For every corpus event that has a numeric year plus latitude/longitude, this script
// finds the Cliopatria / supplemental polities whose inclusive [FromYear, ToYear]
// interval covers the year (the same rule the atlas applies at runtime) and whose
// polygon contains the event point (ray casting; Polygon and MultiPolygon with holes).
//
// The result is written to ONE new data file instead of being injected into the eleven
// event corpora, so source provenance stays untouched; App.js merges the map in one pass.
//
// Usage: node frontend/scripts/attachPolityIds.mjs
// No third-party dependencies: node:zlib unpacks the .gz chunks and the node:module
// hooks in scripts/miraDataLoader.mjs load the ESM data files from plain Node.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import { importDataModule, loadEventCorpus } from './lib/loadEventData.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(here, '..');
const boundariesDir = path.join(frontendRoot, 'public', 'data', 'boundaries');
const outputFile = path.join(frontendRoot, 'src', 'data', 'eventPolityIndex.js');

const MAX_POLITY_IDS_PER_EVENT = 3;

// Cliopatria borders are digitized at map scale, so city and coastal points regularly
// fall into the hairline gaps between neighbouring polities. When the exact point hits
// nothing, an eight-point neighbourhood at these radii (about 7 / 22 / 66 km) is sampled.
// Matches found that way are always reported as 'geo-only' — they are approximate.
const TOLERANCE_RADII = [0.06, 0.2, 0.6];

// Cliopatria ships English names. The shared Russian label dictionary
// (src/data/mapLabelLocalization.js) and the polity encyclopedia cover most of them;
// this short tail only fills the polities the atlas links most often that both miss.
const POLITY_NAME_RU_OVERRIDES = {
  'Union of Soviet Socialist Republics': 'СССР',
  'Republics of the Soviet Union': 'Союзные республики СССР',
  'Tsardom of Russia': 'Русское царство',
  'Grand Principality of Moscow': 'Великое княжество Московское',
  "Kievan Rus'": 'Киевская Русь',
  'Principality of Kiev': 'Киевское княжество',
  'Principality of Ryazan': 'Рязанское княжество',
  'Principality of Chernigov': 'Черниговское княжество',
  'Principality of Rostov-Suzdal': 'Ростово-Суздальское княжество',
  'Novgorod Republic': 'Новгородская республика',
  'Khanate of Sibir': 'Сибирское ханство',
  'Golden Horde': 'Золотая Орда',
  'Blue Horde': 'Синяя Орда',
  Khazaria: 'Хазарский каганат',
  'Volga Bulgaria': 'Волжская Булгария',
  Scythia: 'Скифия',
  'Nazi Germany': 'Нацистская Германия',
  'German Democratic Republic': 'ГДР',
  'Federal Republic of Germany': 'ФРГ',
  'Weimar Republic': 'Веймарская республика',
  'Kingdom of Prussia': 'Королевство Пруссия',
  'Teutonic Order': 'Тевтонский орден',
  'House of Jagiellon': 'Ягеллонское государство',
  'Halych-Volhynia occupation': 'Галицко-Волынское княжество',
  'Greek City-States': 'Города-государства Греции',
  'Viking City-States': 'Викинги (города-государства)',
  'Mayan City-States': 'Города-государства майя',
  'Kingdom of France': 'Королевство Франция',
  'First French Empire': 'Первая Французская империя',
  'French Fifth Republic': 'Пятая Французская республика',
  'Kingdom of England': 'Королевство Англия',
  'Austria-Hungary': 'Австро-Венгрия',
  'Habsburg Monarchy': 'Габсбургская монархия',
  'Swedish Empire': 'Шведская империя',
  'Dutch Republic': 'Республика Соединённых провинций',
  'Ethiopian Empire': 'Эфиопская империя',
  "People's Republic of China": 'КНР',
  'Republic of India': 'Республика Индия',
  'Inca Empire': 'Империя Инков',
  'Chimu Empire': 'Империя Чиму',
  'Mali Empire': 'Империя Мали',
  Babylonia: 'Вавилонское царство',
  Xiongnu: 'Хунну (Сюнну)',
  Hittites: 'Хеттское царство',
};

// ------------------------------------------------------------------- geometry ----

function ringBBox(ring) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of ring) {
    const x = Number(point?.[0]);
    const y = Number(point?.[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY };
}

function boxContains(box, lng, lat) {
  return lng >= box.minX && lng <= box.maxX && lat >= box.minY && lat <= box.maxY;
}

function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = Number(ring[i]?.[0]);
    const yi = Number(ring[i]?.[1]);
    const xj = Number(ring[j]?.[0]);
    const yj = Number(ring[j]?.[1]);
    if (!Number.isFinite(xi) || !Number.isFinite(yi) || !Number.isFinite(xj) || !Number.isFinite(yj)) continue;
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** GeoJSON Polygon coordinates are [outerRing, ...holes]; MultiPolygon nests one level deeper. */
function polygonsOf(geometry) {
  if (!geometry || !Array.isArray(geometry.coordinates)) return [];
  if (geometry.type === 'Polygon') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates;
  return [];
}

function ringArea(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (Number(ring[j][0]) - Number(ring[i][0])) * (Number(ring[j][1]) + Number(ring[i][1]));
  }
  return Math.abs(sum / 2);
}

/** Ray casting with hole rejection: the outer ring contains the point, no hole swallows it. */
function polygonContains(polygon, lng, lat) {
  const [outer, ...holes] = polygon || [];
  if (!Array.isArray(outer) || outer.length < 4) return false;
  if (!boxContains(ringBBox(outer), lng, lat)) return false;
  if (!pointInRing(lng, lat, outer)) return false;
  return !holes.some((hole) => Array.isArray(hole) && hole.length >= 4 && pointInRing(lng, lat, hole));
}

// ------------------------------------------------------------------ temporal ----

// Mirrors isFeatureActiveInHistoricalYear() in src/data/temporalDateMath.js:
// inclusive interval, MIRA's calendar has no year zero, missing bounds stay open.
function activeInYear(fromYear, toYear, year) {
  if (!Number.isFinite(year) || year === 0) return false;
  const from = Number.isFinite(fromYear) ? fromYear : null;
  const to = Number.isFinite(toYear) ? toYear : null;
  return (from === null || year >= from) && (to === null || year <= to);
}

function cleanPolityName(value) {
  return String(value || '').replace(/^\(|\)$/g, '').trim();
}

// --------------------------------------------------------------------- chunks ----

function readBoundaryIndex() {
  return JSON.parse(fs.readFileSync(path.join(boundariesDir, 'index.json'), 'utf8'));
}

/**
 * One window chunk -> flat candidate list with one entry per polygon, so a MultiPolygon
 * polity is tested part by part instead of against one enormous bounding box.
 */
function loadChunkCandidates(relativeFile) {
  const file = path.join(boundariesDir, relativeFile);
  if (!fs.existsSync(file)) return null;
  const parsed = JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString('utf8'));
  const candidates = [];
  for (const feature of parsed.features || []) {
    const properties = feature.properties || {};
    if (String(properties.Type || 'POLITY').toUpperCase() !== 'POLITY') continue;
    const canonical = cleanPolityName(properties.Name);
    if (!canonical) continue;
    for (const polygon of polygonsOf(feature.geometry)) {
      const outer = polygon?.[0];
      if (!Array.isArray(outer) || outer.length < 4) continue;
      const box = ringBBox(outer);
      if (!Number.isFinite(box.minX)) continue;
      const declaredArea = Number(properties.Area);
      candidates.push({
        canonical,
        rawName: String(properties.Name || canonical),
        seshatId: String(properties.SeshatID || ''),
        fromYear: Number(properties.FromYear),
        toYear: Number(properties.ToYear),
        area: Number.isFinite(declaredArea) && declaredArea > 0 ? declaredArea : ringArea(outer) * 1_235_000,
        claimed: String(properties.Name || '').startsWith('('),
        box,
        polygon,
      });
    }
  }
  return candidates;
}

function supplementalCandidates(polities) {
  return (polities || []).reduce((list, polity) => {
    if (!Array.isArray(polity.polygon) || polity.polygon.length < 4) return list;
    const polygon = [polity.polygon];
    const box = ringBBox(polity.polygon);
    if (!Number.isFinite(box.minX)) return list;
    list.push({
      canonical: cleanPolityName(polity.name),
      rawName: polity.nameEn || polity.name,
      seshatId: polity.key || polity.id || '',
      fromYear: Number(polity.startYear),
      toYear: Number(polity.endYear),
      area: Math.abs((box.maxX - box.minX) * (box.maxY - box.minY)) * 1_110_000,
      claimed: false,
      box,
      polygon,
      supplemental: true,
    });
    return list;
  }, []);
}

/**
 * Containment search for one event. The exact point is tried first; if the digitized
 * borders leave it in a gap (or inside an enclave hole such as West Berlin inside the
 * GDR), a neighbourhood is sampled and the polity that covers most of that neighbourhood
 * wins. Vote counting matters: a single offset can land on a border sliver digitized for
 * an occupying power, and the smallest-area rule would then prefer that sliver over the
 * polity that actually surrounds the point.
 */
function matchCandidates(candidates, year, longitude, latitude) {
  const collect = (lng, lat) => {
    const found = new Map();
    for (const candidate of candidates) {
      if (!activeInYear(candidate.fromYear, candidate.toYear, year)) continue;
      if (!boxContains(candidate.box, lng, lat)) continue;
      if (!polygonContains(candidate.polygon, lng, lat)) continue;
      found.set(candidate.canonical, candidate);
    }
    return found;
  };

  const exact = collect(longitude, latitude);
  if (exact.size) return { hits: sortHits(exact.values()), approximate: false };

  const votes = new Map();
  TOLERANCE_RADII.forEach((radius, radiusIndex) => {
    const offsets = [
      [radius, 0], [-radius, 0], [0, radius], [0, -radius],
      [radius * 0.7, radius * 0.7], [-radius * 0.7, radius * 0.7],
      [radius * 0.7, -radius * 0.7], [-radius * 0.7, -radius * 0.7],
    ];
    offsets.forEach(([dx, dy]) => {
      collect(longitude + dx, latitude + dy).forEach((candidate, canonical) => {
        const previous = votes.get(canonical);
        if (previous) {
          previous.count += 1;
          return;
        }
        votes.set(canonical, { candidate, count: 1, radiusIndex });
      });
    });
  });

  if (!votes.size) return { hits: [], approximate: false };

  const ranked = [...votes.values()].sort((a, b) => {
    if (a.count !== b.count) return b.count - a.count;
    if (a.radiusIndex !== b.radiusIndex) return a.radiusIndex - b.radiusIndex;
    return 0;
  });
  return { hits: sortHits(ranked.map((vote) => vote.candidate)), approximate: true };
}

function sortHits(hits) {
  return [...hits].sort((a, b) => {
    if (a.claimed !== b.claimed) return a.claimed ? 1 : -1;
    if (Boolean(a.supplemental) !== Boolean(b.supplemental)) return a.supplemental ? 1 : -1;
    return a.area - b.area;
  });
}

// ------------------------------------------------------------------------ run ----

const boundaryIndex = readBoundaryIndex();
const events = await loadEventCorpus();
const { SUPPLEMENTAL_POLITIES } = await importDataModule('../src/data/supplementalHistoricalPolities.js');
const { localizeMapName } = await importDataModule('../src/data/mapLabelLocalization.js');
const { polityEncyclopedia } = await importDataModule('../src/data/polityHistoricalEncyclopedia.js');

const encyclopediaNames = new Map();
Object.values(polityEncyclopedia || {}).forEach((entry) => {
  if (!entry?.name) return;
  [entry.id, entry.originalName, ...(entry.aliases || [])].forEach((key) => {
    const normalized = cleanPolityName(key).toLowerCase().replace(/\s+/g, ' ');
    if (normalized && !encyclopediaNames.has(normalized)) encyclopediaNames.set(normalized, entry.name);
  });
});

function resolveRussianName(canonical) {
  const localized = localizeMapName(canonical);
  if (localized && localized !== canonical) return localized;
  const fromEncyclopedia = encyclopediaNames.get(canonical.toLowerCase().replace(/\s+/g, ' '));
  if (fromEncyclopedia) return fromEncyclopedia;
  return POLITY_NAME_RU_OVERRIDES[canonical] || canonical;
}

const supplemental = supplementalCandidates(SUPPLEMENTAL_POLITIES);
const buckets = new Map();
let withoutGeometry = 0;
let outsideCoverage = 0;

for (const event of events) {
  if (event?.id === undefined || event?.id === null) continue;
  const year = Number(event.year);
  const latitude = Number(event.latitude);
  const longitude = Number(event.longitude);
  if (!Number.isFinite(year) || year === 0 || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    withoutGeometry += 1;
    continue;
  }
  const window = boundaryIndex.windows.find((item) => year >= item.validFrom && year <= item.validTo);
  if (!window) {
    outsideCoverage += 1;
    continue;
  }
  if (!buckets.has(window.file)) buckets.set(window.file, []);
  buckets.get(window.file).push({ event, year, latitude, longitude });
}

const eventPolityMap = new Map();
const polityProfiles = new Map();
let matchedEvents = 0;
let ambiguousEvents = 0;
let approximateMatches = 0;
let chunksUsed = 0;
let chunksMissing = 0;

for (const [file, bucket] of buckets) {
  const chunkCandidates = loadChunkCandidates(file);
  if (!chunkCandidates) {
    chunksMissing += 1;
    continue;
  }
  chunksUsed += 1;
  const candidates = chunkCandidates.concat(supplemental);

  for (const { event, year, latitude, longitude } of bucket) {
    const { hits: ordered, approximate } = matchCandidates(candidates, year, longitude, latitude);
    if (!ordered.length) continue;

    matchedEvents += 1;
    if (ordered.length > 1) ambiguousEvents += 1;
    if (approximate) approximateMatches += 1;

    const top = ordered.slice(0, MAX_POLITY_IDS_PER_EVENT);
    const polityIds = top.map((hit) => hit.canonical);
    const confidence = ordered.length === 1 && !approximate ? 'exact' : 'geo-only';
    const existing = eventPolityMap.get(event.id);
    if (!existing || (existing.polityConfidence !== 'exact' && confidence === 'exact')) {
      eventPolityMap.set(event.id, { polityIds, polityConfidence: confidence });
    }

    for (const hit of top) {
      const profile = polityProfiles.get(hit.canonical);
      if (!profile) {
        polityProfiles.set(hit.canonical, {
          id: hit.canonical,
          nameRu: resolveRussianName(hit.canonical),
          nameEn: cleanPolityName(hit.rawName),
          seshatId: hit.seshatId || null,
          fromYear: Number.isFinite(hit.fromYear) ? hit.fromYear : null,
          toYear: Number.isFinite(hit.toYear) ? hit.toYear : null,
          source: hit.supplemental ? 'supplemental' : 'cliopatria',
        });
        continue;
      }
      if (Number.isFinite(hit.fromYear)) profile.fromYear = Math.min(profile.fromYear ?? hit.fromYear, hit.fromYear);
      if (Number.isFinite(hit.toYear)) profile.toYear = Math.max(profile.toYear ?? hit.toYear, hit.toYear);
      if (!profile.seshatId && hit.seshatId) profile.seshatId = hit.seshatId;
      if (profile.source !== 'cliopatria' && !hit.supplemental) profile.source = 'cliopatria';
    }
  }
}

// -------------------------------------------------------------------- output ----

function numericId(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

function compareIds(a, b) {
  const numericA = numericId(a);
  const numericB = numericId(b);
  if (numericA !== null && numericB !== null) return numericA - numericB || String(a).localeCompare(String(b), 'ru');
  if (numericA !== null) return -1;
  if (numericB !== null) return 1;
  return String(a).localeCompare(String(b), 'ru');
}

const eventEntries = [...eventPolityMap.entries()]
  .sort((a, b) => compareIds(a[0], b[0]))
  .map(([id, value]) => {
    const key = typeof id === 'number' ? String(id) : JSON.stringify(String(id));
    return `  ${key}: { polityIds: ${JSON.stringify(value.polityIds)}, polityConfidence: ${JSON.stringify(value.polityConfidence)} }`;
  });

const profileEntries = [...polityProfiles.values()]
  .sort((a, b) => String(a.nameRu || a.id).localeCompare(String(b.nameRu || b.id), 'ru'))
  .map((profile) => `  ${JSON.stringify(profile.id)}: ${JSON.stringify(profile)}`);

const output = `// Generated by frontend/scripts/attachPolityIds.mjs — do not edit by hand.
//
// EVENT_POLITY_MAP links every dated, geolocated corpus event to the Cliopatria v0.1.3
// (and MIRA supplemental) polities whose inclusive [FromYear, ToYear] interval covers the
// event year and whose polygon contains the event point.
//
//   polityConfidence 'exact'    — exactly one polity covers the point in that year.
//   polityConfidence 'geo-only' — several reconstructions overlap the point (empires,
//                                 claimed or dependent territories), or the point only
//                                 landed inside a polity after the gap-tolerance sweep of
//                                 the digitized borders; the attribution is then a
//                                 smallest-area guess, not a verified fact.
//
// Cliopatria is an approximate digitization of historical maps: a match states where a
// reconstruction placed a polity, never a legal, ethnic or sovereignty claim.
// Regenerate after adding events: node frontend/scripts/attachPolityIds.mjs

export const EVENT_POLITY_SOURCE = 'Cliopatria v0.1.3 + MIRA supplemental polities';

export const EVENT_POLITY_MAP = {
${eventEntries.join(',\n')}
};

export const POLITY_PROFILE_INDEX = {
${profileEntries.join(',\n')}
};

export function getPolityIdsForEvent(eventId) {
  return EVENT_POLITY_MAP[eventId]?.polityIds || EVENT_POLITY_MAP[String(eventId)]?.polityIds || [];
}

export function getPolityProfile(polityId) {
  return POLITY_PROFILE_INDEX[polityId] || null;
}

export function getEventsForPolity(polityId, events = []) {
  if (!polityId || !Array.isArray(events)) return [];
  return events.filter((event) => (
    (EVENT_POLITY_MAP[event?.id] || EVENT_POLITY_MAP[String(event?.id)])?.polityIds?.includes(polityId)
  ));
}

export function listPolityOptions() {
  const counts = new Map();
  Object.values(EVENT_POLITY_MAP).forEach((entry) => {
    (entry.polityIds || []).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
  });
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count, label: POLITY_PROFILE_INDEX[id]?.nameRu || id }))
    .sort((a, b) => b.count - a.count || String(a.label).localeCompare(String(b.label), 'ru'));
}
`;

fs.writeFileSync(outputFile, output, 'utf8');

const stats = {
  eventsLoaded: events.length,
  eventsAttempted: events.length - withoutGeometry - outsideCoverage,
  eventsMatched: matchedEvents,
  eventsAmbiguous: ambiguousEvents,
  eventsApproximate: approximateMatches,
  eventsWithoutGeometry: withoutGeometry,
  eventsOutsideBoundaryCoverage: outsideCoverage,
  distinctPolities: polityProfiles.size,
  boundaryChunksUsed: chunksUsed,
  boundaryChunksMissing: chunksMissing,
};

console.log(`[attachPolityIds] wrote ${path.relative(path.resolve(frontendRoot, '..'), outputFile)} (${eventEntries.length} events, ${profileEntries.length} polities)`);
console.log(`[attachPolityIds] stats: ${JSON.stringify(stats)}`);
