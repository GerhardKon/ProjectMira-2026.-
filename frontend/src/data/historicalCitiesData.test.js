import {
  HISTORICAL_CITIES,
  getCitiesFeatureCollection,
  getCityById,
  getCitiesForYear,
} from './historicalCitiesData';

describe('historicalCitiesData', () => {
  test('contains comprehensive city dataset with required fields', () => {
    expect(HISTORICAL_CITIES.length).toBeGreaterThanOrEqual(20);

    HISTORICAL_CITIES.forEach((city) => {
      expect(city.id).toBeTruthy();
      expect(city.name).toBeTruthy();
      expect(city.coordinates).toHaveLength(2);
      const [lng, lat] = city.coordinates;
      expect(lng).toBeGreaterThanOrEqual(-180);
      expect(lng).toBeLessThanOrEqual(180);
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);

      // Etymology requirements
      expect(city.etymology).toBeDefined();
      expect(city.etymology.summary).toBeTruthy();
      expect(city.etymology.scientificExplanation).toBeTruthy();

      // Historical narrative
      expect(city.historyChronicle).toBeTruthy();
      expect(city.archivalImages.length).toBeGreaterThanOrEqual(1);
    });
  });

  test('includes key cities from 30 BCE - 100 CE era', () => {
    const eraCities = HISTORICAL_CITIES.filter((c) => c.eraTag && c.eraTag.includes('30 до н. э. — 100 н. э.'));
    expect(eraCities.length).toBeGreaterThanOrEqual(15);

    const ids = eraCities.map((c) => c.id);
    expect(ids).toContain('rome');
    expect(ids).toContain('alexandria');
    expect(ids).toContain('antioch');
    expect(ids).toContain('ephesus');
    expect(ids).toContain('corinth');
    expect(ids).toContain('pompeii');
    expect(ids).toContain('jerusalem_classical');
    expect(ids).toContain('carthage_roman');
    expect(ids).toContain('luoyang');
    expect(ids).toContain('changan');
    expect(ids).toContain('petra');
    expect(ids).toContain('lugdunum');
    expect(ids).toContain('londinium');
  });

  test('getCitiesFeatureCollection generates valid GeoJSON', () => {
    const fc = getCitiesFeatureCollection(-30);
    expect(fc.type).toBe('FeatureCollection');
    expect(fc.features.length).toBe(HISTORICAL_CITIES.length);

    const romeFeature = fc.features.find((f) => f.properties.cityId === 'rome');
    expect(romeFeature).toBeDefined();
    expect(romeFeature.geometry.type).toBe('Point');
    expect(romeFeature.properties.name).toBe('Рим');
  });

  test('getCityById returns correct city case-insensitively', () => {
    const rome = getCityById('RoMe');
    expect(rome).not.toBeNull();
    expect(rome.name).toBe('Рим');

    const nonExistent = getCityById('atlantis');
    expect(nonExistent).toBeNull();
  });

  test('getCitiesForYear filters cities correctly', () => {
    const classicalCities = getCitiesForYear(30);
    expect(classicalCities.length).toBeGreaterThan(10);
    expect(classicalCities.some((c) => c.id === 'rome')).toBe(true);
    expect(classicalCities.some((c) => c.id === 'pompeii')).toBe(true);
  });
});
