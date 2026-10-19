import { curatedHistoricalEvents } from './curatedEvents';
import { examHistoricalEvents } from './examHistoricalEvents';
import { normalizeLegacyEvents } from './legacyEventCorrections';
import { historicalEvents } from './mockData';
import { verifiedHistoricalEventSupplement } from './verifiedHistoricalEventSupplement';
import { globalRegionalHistorySupplement } from './globalRegionalHistorySupplement';
import { wikipediaHistoricalEvents } from './wikipediaEventEnrichment';
import { getRegionalHistoryHint, isGreenlandCoordinate } from './regionalHistoryHints';

const allEvents = [
  ...normalizeLegacyEvents(historicalEvents),
  ...curatedHistoricalEvents,
  ...verifiedHistoricalEventSupplement,
  ...globalRegionalHistorySupplement,
  ...wikipediaHistoricalEvents,
  ...examHistoricalEvents,
];
const greenlandIds = [9101, 9102, 9103, 9104, 9105];
const greenlandWaypoints = verifiedHistoricalEventSupplement.filter((event) => greenlandIds.includes(event.id));

describe('regional context and Greenland waypoints', () => {
  it('distinguishes Greenland, Antarctica, and continental macro-regions', () => {
    expect(isGreenlandCoordinate(-45, 70)).toBe(true);
    expect(isGreenlandCoordinate(12, 41)).toBe(false);
    expect(getRegionalHistoryHint(-45, 70, -2500).type).toBe('greenland');
    expect(getRegionalHistoryHint(0, -82, 2022)).toMatchObject({ type: 'antarctica', title: expect.stringContaining('Антарктида') });
    expect(getRegionalHistoryHint(12, 41, 2022).type).toBe('regional-horizon');
    expect(getRegionalHistoryHint(12, 41, 2022).continent).toBe('Европа');
  });

  it('highlights only approximate cultural horizons appropriate to the selected period', () => {
    const early = getRegionalHistoryHint(-45, 70, -2500);
    expect(early.activeCultureIds).toEqual(expect.arrayContaining(['saqqaq', 'independence-i']));

    const romanEra = getRegionalHistoryHint(-45, 70, -30);
    expect(romanEra.activeCultureIds).toContain('dorset-early');

    const around1200 = getRegionalHistoryHint(-45, 70, 1200);
    expect(around1200.activeCultureIds).toEqual(expect.arrayContaining(['dorset-late', 'thule-arrival']));

    const current = getRegionalHistoryHint(-45, 70, 2022);
    expect(current.activeCultureIds).toContain('kalaallit-present');
    expect(current.summary).toMatch(/приблизительн/i);
  });

  it('adds georeferenced culture and exploration milestones for Greenland and Antarctica with dated source links', () => {
    expect(greenlandWaypoints).toHaveLength(5);
    expect(greenlandWaypoints.map((event) => event.id).sort()).toEqual(greenlandIds);
    greenlandWaypoints.forEach((event) => {
      expect(Number.isFinite(event.year)).toBe(true);
      expect(Number.isFinite(event.latitude)).toBe(true);
      expect(Number.isFinite(event.longitude)).toBe(true);
      expect(event.datePrecision).toBeTruthy();
      expect(event.sources.length).toBeGreaterThanOrEqual(2);
      event.sources.forEach((source) => expect(source.url).toMatch(/^https:\/\//));
      event.relatedEvents.forEach((relatedId) => expect(allEvents.some((candidate) => candidate.id === relatedId)).toBe(true));
    });

    const antarcticaIds = [9110, 9111, 9112, 9113];
    const antarcticaWaypoints = verifiedHistoricalEventSupplement.filter((event) => antarcticaIds.includes(event.id));
    expect(antarcticaWaypoints).toHaveLength(4);
    antarcticaWaypoints.forEach((event) => {
      expect(Number.isFinite(event.year)).toBe(true);
      expect(event.latitude).toBeLessThanOrEqual(-60);
      expect(event.sources.length).toBeGreaterThanOrEqual(2);
      event.sources.forEach((source) => expect(source.url).toMatch(/^https:\/\//));
      event.relatedEvents.forEach((relatedId) => expect(allEvents.some((candidate) => candidate.id === relatedId)).toBe(true));
    });

    expect(new Set(allEvents.map((event) => event.id)).size).toBe(allEvents.length);
  });

  it('guarantees regional horizons use respectful, scientifically accurate terminology', () => {
    const hint = getRegionalHistoryHint(10, 50, 1000);
    expect(hint.type).toBe('regional-horizon');
    expect(hint.continent).toBe('Европа');
    expect(hint.summary).not.toMatch(/неоткрытая земля/i);
    expect(hint.summary).not.toMatch(/пустая территория/i);
    expect(hint.summary).not.toMatch(/ничейная земля/i);
  });

  it('provides comprehensive, chronological Antarctica context across exploration eras without technical basemap jargon', () => {
    const antiquity = getRegionalHistoryHint(0, -80, -30);
    expect(antiquity.type).toBe('antarctica');
    expect(antiquity.activeCultureIds).toContain('terra-australis');

    const discovery = getRegionalHistoryHint(0, -80, 1820);
    expect(discovery.activeCultureIds).toContain('discovery-1820');

    const southPole = getRegionalHistoryHint(0, -80, 1911);
    expect(southPole.activeCultureIds).toContain('heroic-age');

    const coldWar = getRegionalHistoryHint(0, -80, 1960);
    expect(coldWar.type).toBe('antarctica');
    expect(coldWar.activeCultureIds).toContain('stations-and-treaty');
    expect(coldWar.summary).toMatch(/выбранную эпоху/i);
    expect(coldWar.summary).not.toMatch(/тёмная заливка/i);
    expect(coldWar.summary).not.toMatch(/черн/i);
    expect(coldWar.summary).not.toMatch(/неоткрытая земля/i);

    const modern = getRegionalHistoryHint(0, -80, 2022);
    expect(modern.activeCultureIds).toContain('modern-science');

    expect(coldWar.sources.length).toBeGreaterThan(0);
    coldWar.sources.forEach((src) => expect(src.url).toMatch(/^https:\/\//));
  });
});

