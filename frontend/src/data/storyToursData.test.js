/**
 * Unit-тесты набора сюжетных маршрутов (story tours).
 * Проверяют покрытие тем, минимальную длину и то, что шаги новых маршрутов
 * ссылаются на реальные события корпуса с совпадающими координатами.
 */
import { storyTours } from './storyToursData';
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

const eventById = new Map();
[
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
].forEach((event) => {
  const key = String(event.id);
  if (!eventById.has(key)) eventById.set(key, event);
});

// Маршруты, добавленные на этапе «вовлечение»: каждый шаг обязан ссылаться на событие.
const EVENT_LINKED_TOUR_IDS = [
  'fall-of-western-rome',
  'mongol-expansion',
  'napoleonic-wars',
  'world-war-i',
  'world-war-ii',
  'cold-war',
];

const REQUIRED_TOUR_IDS = ['silk-road', 'age-of-discovery', ...EVENT_LINKED_TOUR_IDS];

const assertStepMatchesEvent = (tour, step) => {
  expect(step.eventId).toBeDefined();
  const event = eventById.get(String(step.eventId));
  expect(event).toBeDefined();
  expect(Array.isArray(step.coordinates)).toBe(true);
  expect(Math.abs(step.coordinates[0] - Number(event.longitude))).toBeLessThanOrEqual(0.01);
  expect(Math.abs(step.coordinates[1] - Number(event.latitude))).toBeLessThanOrEqual(0.01);
  expect(step.year).toBe(event.year);
};

describe('storyToursData · сюжетные маршруты', () => {
  it('не менее восьми маршрутов', () => {
    expect(storyTours.length).toBeGreaterThanOrEqual(8);
  });

  it('каждый маршрут содержит не менее пяти шагов', () => {
    storyTours.forEach((tour) => {
      expect(Array.isArray(tour.steps)).toBe(true);
      expect(tour.steps.length).toBeGreaterThanOrEqual(5);
    });
  });

  it('обязательные темы покрыты: шёлковый путь, падение Рима, монголы, великие открытия, Наполеон, две мировые, холодная война', () => {
    const ids = storyTours.map((tour) => tour.id);
    REQUIRED_TOUR_IDS.forEach((id) => expect(ids).toContain(id));
  });

  it('шаги новых маршрутов ссылаются на реальные события с точными координатами', () => {
    EVENT_LINKED_TOUR_IDS.forEach((tourId) => {
      const tour = storyTours.find((t) => t.id === tourId);
      expect(tour).toBeDefined();
      tour.steps.forEach((step) => assertStepMatchesEvent(tour, step));
    });
  });

  it('любой шаг любого маршрута со ссылкой eventId ведёт на реальное событие', () => {
    storyTours.forEach((tour) => {
      tour.steps.forEach((step) => {
        if (step.eventId !== undefined) assertStepMatchesEvent(tour, step);
      });
    });
  });

  it('идентификаторы маршрутов уникальны', () => {
    const ids = storyTours.map((tour) => tour.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
