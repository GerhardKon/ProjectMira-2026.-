import {
  VERIFIED_EVENT_RELATIONS,
  VERIFIED_RELATION_TYPES,
  getVerifiedNeighbours,
  getVerifiedRelationsForEvent,
  isVerifiedPair,
  isVerifiedRelationType,
} from './verifiedEventRelations';
import { historicalEvents } from './mockData';
import { curatedHistoricalEvents } from './curatedEvents';
import { verifiedHistoricalEventSupplement } from './verifiedHistoricalEventSupplement';
import { globalRegionalHistorySupplement } from './globalRegionalHistorySupplement';
import { globalTimelineEventsExpander } from './globalTimelineEventsExpander';
import { wikipediaHistoricalEvents } from './wikipediaEventEnrichment';
import { examHistoricalEvents } from './examHistoricalEvents';
import { modernAndGlobalEventsSupplement } from './modernAndGlobalEventsSupplement';
import { globalTwentiethCenturySupplement } from './globalTwentiethCenturySupplement';
import { historicalConnectionsSupplement } from './historicalConnectionsSupplement';
import { russiaEurasiaMasterEncyclopedia } from './russia';

// Небольшой фиксированный набор реально существующих идентификаторов: числовые id
// из курируемых корпусов и строковые id из энциклопедии России и Евразии.
const KNOWN_EVENT_IDS = new Set([
  '9001', '9002', '1009', '1038', '2063', '1040', '9508', '9525', '9504', '1042', '2038', '2039', '2040', '2041',
  '9533', '2043', '9534', '9538', '2050', '2051', '2046', '9452', '1047', '2029', '2024', '2025', '2030', '2031',
  '2032', '2033', '2035', '2036', '2017', '1016', '2005', '2006', '2001', '1020', '1031', '107', '9624', '9601',
  '9602', '9369', '9566', '2054', '2055', '2053', '1048', '1049', '2056', '9544', '9347',
  'ru-ww1-brusilov-1916',
  'ru-1939-molotov-ribbentrop-pact',
  'ru-1939-winter-war-start',
  'ru-1945-unconditional-surrender-act',
  'ru-1946-nuremberg-trials-verdict',
  'ru-ww2-stalingrad-1942',
  'ru-1945-yalta-conference',
  'ru-1945-potsdam-conference',
  'ru-1945-japan-surrender-ww2-end',
  'ru-1950-korean-war-mig-15-aces',
  'ru-1956-twentieth-congress-secret-speech',
  'ru-1956-hungarian-crisis',
  'ru-1968-danube-operation-prague-spring',
  'ru-1962-cuban-missile-crisis',
  'ru-1979-afghan-war-amin-palace-storm',
  'ru-1989-afghanistan-troop-withdrawal',
  'ru-1957-laika-first-dog-in-orbit',
  'ru-space-gagarin-1961',
  'ru-space-sputnik-1957',
  'ru-1904-port-arthur-defense-kondratenko',
  'ru-1905-bloody-sunday',
  'ru-rev-manifest-1905',
  'ru-1905-tsushima-naval-battle',
  'ru-1864-zemstvo-reform',
  'ru-1918-czech-legion-revolt',
  'ru-1921-kronstadt-rebellion',
  'ru-1921-nep-introduction',
  'ru-1925-industrialization-congress',
  'ru-ussr-creation-1922',
  'ru-1708-lesnaya-battle',
  'ru-peter-empire-1721',
  'ru-peter-poltava-1709',
  'ru-horde-baty-1237',
  'ru-1238-moscow-sack',
  'ru-1480-ugra-details',
  'ru-988-baptism-dnepr',
  'ru-rus-bapt-988',
  'ru-paleo-denisova-50000',
  'ru-paleo-sungir-30000',
  'ru-1991-belovezha-accords-cis-creation',
  'ru-1986-chernobyl-catastrophe-liquidators',
].map(String));

const corpusIds = new Set([
  ...historicalEvents,
  ...curatedHistoricalEvents,
  ...verifiedHistoricalEventSupplement,
  ...globalRegionalHistorySupplement,
  ...globalTimelineEventsExpander,
  ...wikipediaHistoricalEvents,
  ...examHistoricalEvents,
  ...modernAndGlobalEventsSupplement,
  ...globalTwentiethCenturySupplement,
  ...historicalConnectionsSupplement,
  ...russiaEurasiaMasterEncyclopedia,
].map((event) => String(event.id)));

describe('VERIFIED_EVENT_RELATIONS', () => {
  test('the id fixture itself only lists real corpus events', () => {
    const stale = [...KNOWN_EVENT_IDS].filter((id) => !corpusIds.has(id));
    expect(stale).toEqual([]);
  });

  test('is a non-trivial seed of textbook chains', () => {
    expect(VERIFIED_EVENT_RELATIONS.length).toBeGreaterThanOrEqual(25);
  });

  test('every endpoint is in the known fixture and in the real corpus', () => {
    VERIFIED_EVENT_RELATIONS.forEach((edge) => {
      expect(KNOWN_EVENT_IDS.has(String(edge.from))).toBe(true);
      expect(KNOWN_EVENT_IDS.has(String(edge.to))).toBe(true);
      expect(corpusIds.has(String(edge.from))).toBe(true);
      expect(corpusIds.has(String(edge.to))).toBe(true);
    });
  });

  test('mixes numeric curated ids with ru-… encyclopedia ids', () => {
    const endpoints = VERIFIED_EVENT_RELATIONS.flatMap((edge) => [String(edge.from), String(edge.to)]);
    expect(endpoints.some((id) => id.startsWith('ru-'))).toBe(true);
    expect(endpoints.some((id) => /^[0-9]+$/.test(id))).toBe(true);
  });

  test('uses only the declared relation vocabulary and never links an event to itself', () => {
    VERIFIED_EVENT_RELATIONS.forEach((edge) => {
      expect(VERIFIED_RELATION_TYPES).toContain(edge.relation);
      expect(isVerifiedRelationType(edge.relation)).toBe(true);
      expect(String(edge.from)).not.toBe(String(edge.to));
    });
    expect(isVerifiedRelationType('someday')).toBe(false);
  });

  test('has no duplicate edges', () => {
    const keys = VERIFIED_EVENT_RELATIONS.map((edge) => `${edge.from}|${edge.to}|${edge.relation}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test('covers every relation type at least once', () => {
    const used = new Set(VERIFIED_EVENT_RELATIONS.map((edge) => edge.relation));
    VERIFIED_RELATION_TYPES.forEach((type) => expect(used.has(type)).toBe(true));
  });
});

describe('verified relation helpers', () => {
  const fixture = [
    { from: 1, to: 2, relation: 'cause' },
    { from: 2, to: 3, relation: 'consequence' },
    { from: 3, to: 4, relation: 'part_of' },
    { from: 5, to: 1, relation: 'contemporary' },
  ];

  test('getVerifiedRelationsForEvent returns every edge touching the id', () => {
    expect(getVerifiedRelationsForEvent(1, fixture)).toHaveLength(2);
    expect(getVerifiedRelationsForEvent('1', fixture)).toHaveLength(2);
    expect(getVerifiedRelationsForEvent(99, fixture)).toHaveLength(0);
  });

  test('getVerifiedNeighbours reports direction relative to the event', () => {
    const neighbours = getVerifiedNeighbours(1, fixture);
    expect(neighbours.map((item) => item.id)).toEqual([2, 5]);
    expect(neighbours[0]).toMatchObject({ relation: 'cause', direction: 'out' });
    expect(neighbours[1]).toMatchObject({ relation: 'contemporary', direction: 'in' });
  });

  test('isVerifiedPair is direction-agnostic', () => {
    expect(isVerifiedPair(1, 2, fixture)).toBe(true);
    expect(isVerifiedPair(2, 1, fixture)).toBe(true);
    expect(isVerifiedPair(1, 3, fixture)).toBe(false);
  });

  test('the real seed resolves the Denisova–Sungir contemporary pair', () => {
    expect(isVerifiedPair('ru-paleo-denisova-50000', 'ru-paleo-sungir-30000')).toBe(true);
  });
});
