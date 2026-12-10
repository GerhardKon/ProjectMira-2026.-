import {
  RUSSIA_ALL_TERRITORIES,
  RUSSIA_CITIES_CHRONOLOGY,
  RUSSIA_PERSONS,
  RUSSIA_ARTIFACTS,
  ARCHIVAL_MAPS_REGISTRY,
  getCityNameForYear,
  isTerritoryActiveInYear,
  validatePersonRecord,
  validateArtifactRecord,
  validateTerritoryRecord,
  getArchivalMapForYear,
} from './index';

describe('Russia & Eurasia Historical Branch (-3000 to 2026) Integrity', () => {
  test('all territories pass schema validation and have valid GeoJSON polygons', () => {
    expect(RUSSIA_ALL_TERRITORIES.length).toBeGreaterThanOrEqual(25);
    RUSSIA_ALL_TERRITORIES.forEach((terr) => {
      expect(validateTerritoryRecord(terr)).toEqual([]);
    });
  });

  test('every century from -3000 to 2026 has active territorial coverage (no black centuries)', () => {
    for (let year = -3000; year <= 2000; year += 100) {
      const active = RUSSIA_ALL_TERRITORIES.filter((t) => isTerritoryActiveInYear(t, year));
      expect(active.length).toBeGreaterThan(0);
    }
  });

  test('Russian America (Alaska) is active in 1820 and not active in 1900', () => {
    const alaska = RUSSIA_ALL_TERRITORIES.find((t) => t.id === 'terr-russian-america-1799');
    expect(alaska).toBeDefined();
    expect(isTerritoryActiveInYear(alaska, 1820)).toBe(true);
    expect(isTerritoryActiveInYear(alaska, 1900)).toBe(false);
  });

  test('cities resolve era-authentic historical names by year', () => {
    const volgograd = RUSSIA_CITIES_CHRONOLOGY.find((c) => c.id === 'city-volgograd');
    expect(getCityNameForYear(volgograd, 1700)).toBe('Царицын');
    expect(getCityNameForYear(volgograd, 1943)).toBe('Сталинград');
    expect(getCityNameForYear(volgograd, 2020)).toBe('Волгоград');

    const spb = RUSSIA_CITIES_CHRONOLOGY.find((c) => c.id === 'city-saint-petersburg');
    expect(getCityNameForYear(spb, 1800)).toBe('Санкт-Петербург');
    expect(getCityNameForYear(spb, 1917)).toBe('Петроград');
    expect(getCityNameForYear(spb, 1942)).toBe('Ленинград');
    expect(getCityNameForYear(spb, 2025)).toBe('Санкт-Петербург');
  });

  test('all persons pass validation without lifespan anachronisms', () => {
    expect(RUSSIA_PERSONS.length).toBeGreaterThan(0);
    RUSSIA_PERSONS.forEach((person) => {
      expect(validatePersonRecord(person)).toEqual([]);
    });
  });

  test('all artifacts pass validation with dating and sources', () => {
    expect(RUSSIA_ARTIFACTS.length).toBeGreaterThan(0);
    RUSSIA_ARTIFACTS.forEach((art) => {
      expect(validateArtifactRecord(art)).toEqual([]);
    });
  });

  test('archival maps registry resolves a map for every major era', () => {
    expect(ARCHIVAL_MAPS_REGISTRY.length).toBeGreaterThanOrEqual(8);
    expect(getArchivalMapForYear(-400).id).toBe('map-herodotus-450bc');
    expect(getArchivalMapForYear(150).id).toBe('map-ptolemy-sarmatia-150');
    expect(getArchivalMapForYear(1701).id).toBe('map-remezov-1701');
  });
});
