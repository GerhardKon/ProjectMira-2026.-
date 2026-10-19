import { curatedHistoricalEvents } from './curatedEvents';
import { examHistoricalEvents } from './examHistoricalEvents';
import { normalizeLegacyEvents } from './legacyEventCorrections';
import { historicalEvents } from './mockData';
import { verifiedHistoricalEventSupplement } from './verifiedHistoricalEventSupplement';
import { wikipediaHistoricalEvents } from './wikipediaEventEnrichment';

const allEvents = [
  ...normalizeLegacyEvents(historicalEvents),
  ...curatedHistoricalEvents,
  ...verifiedHistoricalEventSupplement,
  ...wikipediaHistoricalEvents,
  ...examHistoricalEvents,
];
const romanWaypointIds = [9001, 9002, 9003, 9004];
const romanWaypoints = verifiedHistoricalEventSupplement.filter((event) => romanWaypointIds.includes(event.id));

describe('Roman historical waypoints', () => {
  it('adds four distinct city and regional events with dates and map coordinates', () => {
    expect(romanWaypoints).toHaveLength(4);
    expect(romanWaypoints.map((event) => event.id).sort()).toEqual(romanWaypointIds);
    romanWaypoints.forEach((event) => {
      expect(Number.isFinite(event.year)).toBe(true);
      expect(Number.isFinite(event.latitude)).toBe(true);
      expect(Number.isFinite(event.longitude)).toBe(true);
      expect(event.datePrecision).toBeTruthy();
    });
  });

  it('includes source links and chronology relations for every new event', () => {
    romanWaypoints.forEach((event) => {
      expect(event.sources.length).toBeGreaterThanOrEqual(2);
      event.sources.forEach((source) => expect(source.url).toMatch(/^https:\/\//));
      event.relatedEvents.forEach((relatedId) => expect(allEvents.some((candidate) => candidate.id === relatedId)).toBe(true));
    });
    expect(romanWaypoints.find((event) => event.id === 9001).relatedEvents).toContain(9002);
    expect(romanWaypoints.find((event) => event.id === 9003).relatedEvents).toContain(9004);
  });

  it('keeps IDs unique across the combined catalog', () => {
    expect(new Set(allEvents.map((event) => event.id)).size).toBe(allEvents.length);
  });
});
