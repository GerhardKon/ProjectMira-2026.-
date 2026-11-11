// Pure helpers behind the polity filter in the history catalog.
// Kept out of the component so the behaviour is unit-testable without rendering.
//
// The polity list itself comes from the generated EVENT_POLITY_MAP index
// (frontend/scripts/attachPolityIds.mjs); this module only adds the UI-facing shaping:
// the top-N limit and the free-text narrowing used by the catalog search box.

import {
  EVENT_POLITY_MAP,
  POLITY_PROFILE_INDEX,
  getPolityIdsForEvent,
  listPolityOptions,
} from './eventPolityIndex';

export const POLITY_FILTER_ALL = '';
export const POLITY_FILTER_OPTION_LIMIT = 80;

function countOptions(source) {
  const counts = new Map();
  source.forEach((entry) => {
    (entry?.polityIds || []).forEach((id) => {
      if (!id) return;
      counts.set(id, (counts.get(id) || 0) + 1);
    });
  });
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count, label: POLITY_PROFILE_INDEX[id]?.nameRu || id }))
    .sort((a, b) => b.count - a.count || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/**
 * Distinct polities, most events first, capped at the top N so the selector stays usable.
 * @param {Array<{polityIds?: string[]}>} source fixture entries; defaults to the generated index.
 */
export function buildPolityFilterOptions({ source = null, limit = POLITY_FILTER_OPTION_LIMIT } = {}) {
  const options = source ? countOptions(source) : listPolityOptions();
  if (!Number.isFinite(limit) || limit <= 0) return options;
  return options.slice(0, limit);
}

/**
 * Options narrowed by a free-text query. The polity list is long, so the selector filters
 * its own options instead of only showing the top 80.
 */
export function filterPolityOptions(options = [], query = '', limit = POLITY_FILTER_OPTION_LIMIT) {
  const normalized = String(query || '').trim().toLocaleLowerCase('ru');
  const slice = (list) => (Number.isFinite(limit) && limit > 0 ? list.slice(0, limit) : list);
  if (!normalized) return slice(options);
  return slice(options.filter((option) => (
    String(option?.label || '').toLocaleLowerCase('ru').includes(normalized)
    || String(option?.id || '').toLocaleLowerCase('ru').includes(normalized)
  )));
}

/** Events the index assigns to the given polity; an empty polity id keeps the list untouched. */
export function applyPolityFilter(events = [], polityId = POLITY_FILTER_ALL) {
  if (!polityId) return events;
  return events.filter((event) => getEventPolityIds(event).includes(polityId));
}

export function getEventPolityIds(event) {
  if (!event || event.id === undefined || event.id === null) return [];
  return getPolityIdsForEvent(event.id);
}

export function getEventPolityConfidence(event) {
  if (!event) return null;
  return EVENT_POLITY_MAP[event.id]?.polityConfidence || EVENT_POLITY_MAP[String(event.id)]?.polityConfidence || null;
}
