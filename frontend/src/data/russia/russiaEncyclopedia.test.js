import {
  russiaEurasiaMasterEncyclopedia,
  RUSSIA_EPOCHS_METADATA,
  epoch1Ancient,
  epoch2KievanRus,
  epoch3HordeAndMoscow,
  epoch4Tsardom,
  epoch5Empire18,
  epoch6Empire19,
  epoch7Early20,
  epoch8WW2,
  epoch9SovietPostWar,
  epoch10Modern,
  getRussiaEpoch,
  getRussiaEventById
} from './index';

import { russiaTimelineEncyclopedia } from '../russiaTimelineEncyclopedia';

describe('Russia and Eurasia Master Encyclopedia (1000 Events)', () => {
  test('Master encyclopedia contains exactly 1,000 events', () => {
    expect(russiaEurasiaMasterEncyclopedia.length).toBe(1000);
  });

  test('All 10 epochs contain exactly 100 events each', () => {
    const epochs = [
      { name: 'Epoch 1 (Ancient)', data: epoch1Ancient },
      { name: 'Epoch 2 (Kievan Rus)', data: epoch2KievanRus },
      { name: 'Epoch 3 (Horde and Moscow)', data: epoch3HordeAndMoscow },
      { name: 'Epoch 4 (Tsardom)', data: epoch4Tsardom },
      { name: 'Epoch 5 (Empire 18th)', data: epoch5Empire18 },
      { name: 'Epoch 6 (Empire 19th)', data: epoch6Empire19 },
      { name: 'Epoch 7 (Early 20th)', data: epoch7Early20 },
      { name: 'Epoch 8 (WW2)', data: epoch8WW2 },
      { name: 'Epoch 9 (Soviet Post-War)', data: epoch9SovietPostWar },
      { name: 'Epoch 10 (Modern Russia)', data: epoch10Modern },
    ];

    epochs.forEach(({ name, data }) => {
      expect(data).toBeDefined();
      expect(data.length).toBe(100);
    });
  });

  test('All 1,000 event IDs are completely unique', () => {
    const idSet = new Set();
    russiaEurasiaMasterEncyclopedia.forEach((event) => {
      expect(event.id).toBeDefined();
      expect(typeof event.id).toBe('string');
      expect(event.id.length).toBeGreaterThan(0);
      expect(idSet.has(event.id)).toBe(false);
      idSet.add(event.id);
    });
    expect(idSet.size).toBe(1000);
  });

  test('All original 89 events from russiaTimelineEncyclopedia are preserved', () => {
    const masterIdMap = new Map(russiaEurasiaMasterEncyclopedia.map((e) => [e.id, e]));

    russiaTimelineEncyclopedia.forEach((origEvent) => {
      expect(masterIdMap.has(origEvent.id)).toBe(true);
      const masterEvent = masterIdMap.get(origEvent.id);
      expect(masterEvent.year).toBe(origEvent.year);
      expect(masterEvent.latitude).toBeCloseTo(origEvent.latitude, 2);
      expect(masterEvent.longitude).toBeCloseTo(origEvent.longitude, 2);
    });
  });

  test('All events have strictly valid WGS84 coordinates and non-empty metadata', () => {
    russiaEurasiaMasterEncyclopedia.forEach((event) => {
      expect(typeof event.latitude).toBe('number');
      expect(Number.isFinite(event.latitude)).toBe(true);
      expect(event.latitude).toBeGreaterThanOrEqual(-90);
      expect(event.latitude).toBeLessThanOrEqual(90);

      expect(typeof event.longitude).toBe('number');
      expect(Number.isFinite(event.longitude)).toBe(true);
      expect(event.longitude).toBeGreaterThanOrEqual(-180);
      expect(event.longitude).toBeLessThanOrEqual(180);

      expect(typeof event.title).toBe('string');
      expect(event.title.trim().length).toBeGreaterThan(3);

      expect(typeof event.year).toBe('number');
      expect(Number.isFinite(event.year)).toBe(true);

      expect(typeof event.description).toBe('string');
      expect(event.description.trim().length).toBeGreaterThan(10);

      expect(Array.isArray(event.categories)).toBe(true);
      expect(event.categories.length).toBeGreaterThan(0);

      expect(typeof event.locationName).toBe('string');
      expect(event.locationName.trim().length).toBeGreaterThan(0);

      expect(typeof event.region).toBe('string');
      expect(event.region.trim().length).toBeGreaterThan(0);

      expect(Array.isArray(event.sources)).toBe(true);
      expect(event.sources.length).toBeGreaterThan(0);
      expect(event.sources[0].label).toBeDefined();

      expect(Array.isArray(event.participants)).toBe(true);
      expect(Array.isArray(event.relatedEvents)).toBe(true);
      expect(Array.isArray(event.examTags)).toBe(true);
    });
  });

  test('Historical timeline spans Upper Paleolithic (-50,000) to modern day (2026)', () => {
    const minYear = Math.min(...russiaEurasiaMasterEncyclopedia.map((e) => e.year));
    const maxYear = Math.max(...russiaEurasiaMasterEncyclopedia.map((e) => e.year));

    expect(minYear).toBe(-50000);
    expect(maxYear).toBe(2026);
  });

  test('RUSSIA_EPOCHS_METADATA accurately details all 10 epochs', () => {
    expect(RUSSIA_EPOCHS_METADATA.length).toBe(10);
    RUSSIA_EPOCHS_METADATA.forEach((meta, idx) => {
      expect(meta.epoch).toBe(idx + 1);
      expect(meta.count).toBe(100);
      expect(meta.title).toBeDefined();
      expect(meta.period).toBeDefined();
    });
  });

  test('Helper functions getRussiaEpoch and getRussiaEventById operate correctly', () => {
    expect(getRussiaEpoch(1)).toBe(epoch1Ancient);
    expect(getRussiaEpoch(8)).toBe(epoch8WW2);
    expect(getRussiaEpoch(10)).toBe(epoch10Modern);

    const denisova = getRussiaEventById('ru-paleo-denisova-50000');
    expect(denisova).toBeDefined();
    expect(denisova.year).toBe(-50000);

    const gagarin = getRussiaEventById('ru-space-gagarin-1961');
    expect(gagarin).toBeDefined();
    expect(gagarin.year).toBe(1961);

    const crimeanBridge = getRussiaEventById('ru-infra-crimean-bridge-2018');
    expect(crimeanBridge).toBeDefined();
    expect(crimeanBridge.year).toBe(2018);
  });
});
