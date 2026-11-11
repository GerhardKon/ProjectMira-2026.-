import {
  POLITY_FILTER_ALL,
  applyPolityFilter,
  buildPolityFilterOptions,
  filterPolityOptions,
  getEventPolityConfidence,
  getEventPolityIds,
} from './polityEventFilter';
import { EVENT_POLITY_MAP, POLITY_PROFILE_INDEX, listPolityOptions } from './eventPolityIndex';

const fixture = [
  { polityIds: ['Roman Empire'], polityConfidence: 'exact' },
  { polityIds: ['Roman Empire', 'Carthage'], polityConfidence: 'geo-only' },
  { polityIds: ['Carthage'], polityConfidence: 'exact' },
  { polityIds: [], polityConfidence: 'exact' },
];

describe('buildPolityFilterOptions', () => {
  test('sorts polities by the number of events, descending', () => {
    const options = buildPolityFilterOptions({ source: fixture });
    expect(options.map((option) => option.id)).toEqual(['Carthage', 'Roman Empire']);
    expect(options[0].count).toBe(2);
    expect(options[1].count).toBe(2);
  });

  test('caps the list so the selector stays usable', () => {
    const many = Array.from({ length: 200 }, (_, index) => ({ polityIds: [`Polity ${index}`] }));
    expect(buildPolityFilterOptions({ source: many }).length).toBe(80);
    expect(buildPolityFilterOptions({ source: many, limit: 12 }).length).toBe(12);
    expect(buildPolityFilterOptions({ source: many, limit: 0 }).length).toBe(200);
  });

  test('defaults to the generated index and keeps the Russian label when there is one', () => {
    const options = buildPolityFilterOptions();
    expect(options.length).toBe(80);
    expect(options[0].count).toBeGreaterThan(100);
    expect(options[0].label).toBe(POLITY_PROFILE_INDEX[options[0].id]?.nameRu || options[0].id);
    expect(options.map((option) => option.id)).toEqual(listPolityOptions().slice(0, 80).map((option) => option.id));
  });

  test('ignores empty polity lists', () => {
    expect(buildPolityFilterOptions({ source: [{ polityIds: [] }, {}] })).toEqual([]);
  });
});

describe('filterPolityOptions', () => {
  const options = [
    { id: 'Roman Empire', label: 'Римская империя', count: 40 },
    { id: 'Russian Empire', label: 'Российская империя', count: 30 },
    { id: 'Ottoman Empire', label: 'Османская империя', count: 20 },
  ];

  test('returns the list untouched without a query', () => {
    expect(filterPolityOptions(options, '')).toEqual(options);
  });

  test('matches the Russian label case-insensitively', () => {
    expect(filterPolityOptions(options, 'осман').map((option) => option.id)).toEqual(['Ottoman Empire']);
  });

  test('matches the canonical english id too', () => {
    expect(filterPolityOptions(options, 'roman').map((option) => option.id)).toEqual(['Roman Empire']);
  });

  test('returns an empty list when nothing matches, so the UI can show a hint', () => {
    expect(filterPolityOptions(options, 'нет такой державы')).toEqual([]);
  });

  test('respects the limit', () => {
    expect(filterPolityOptions(options, 'империя', 1).length).toBe(1);
  });
});

describe('applyPolityFilter', () => {
  test('keeps the list when no polity is selected', () => {
    const events = [{ id: 105 }, { id: 'ru-1015-svyatopolk-murder-boris' }];
    expect(applyPolityFilter(events, POLITY_FILTER_ALL)).toBe(events);
    expect(applyPolityFilter(events, '')).toBe(events);
  });

  test('keeps only events the index assigns to the polity', () => {
    const polityId = EVENT_POLITY_MAP[105].polityIds[0];
    const events = [{ id: 105 }, { id: 'no-such-event' }, { id: 1020 }];
    const filtered = applyPolityFilter(events, polityId);
    expect(filtered).toEqual([events[0]]);
    expect(getEventPolityIds(events[0])).toEqual([polityId]);
  });

  test('drops events without any polity assignment', () => {
    expect(applyPolityFilter([{ id: 'no-such-event' }], 'Roman Empire')).toEqual([]);
  });

  test('numeric and string ids resolve identically', () => {
    expect(getEventPolityIds({ id: 105 })).toEqual(getEventPolityIds({ id: '105' }));
    expect(getEventPolityIds({})).toEqual([]);
    expect(getEventPolityIds(null)).toEqual([]);
  });

  test('exposes the honest confidence flag', () => {
    expect(['exact', 'geo-only']).toContain(getEventPolityConfidence({ id: 105 }));
    expect(getEventPolityConfidence({ id: 'no-such-event' })).toBeNull();
    expect(getEventPolityConfidence(null)).toBeNull();
  });

  test('the real index yields a non-empty filter option set', () => {
    const options = buildPolityFilterOptions();
    const filtered = applyPolityFilter(
      Object.keys(EVENT_POLITY_MAP).map((id) => ({ id })),
      options[0].id,
    );
    expect(filtered.length).toBe(options[0].count);
  });
});
