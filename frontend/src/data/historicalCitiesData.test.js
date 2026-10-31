import {
  HISTORICAL_CITIES,
  getCitiesFeatureCollection,
  getCityById,
  getCitiesForYear,
  getHistoricalCityName,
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

  test('getHistoricalCityName returns epoch-calibrated authentic historical names', () => {
    const kerch = getCityById('kerch');
    expect(getHistoricalCityName(kerch, -400)).toBe('Пантикапей');
    expect(getHistoricalCityName(kerch, 971)).toBe('Корчев');
    expect(getHistoricalCityName(kerch, 1350)).toBe('Черкио (Воспоро)');
    expect(getHistoricalCityName(kerch, 2026)).toBe('Керчь');

    const volgograd = getCityById('volgograd');
    expect(getHistoricalCityName(volgograd, 1700)).toBe('Царицын');
    expect(getHistoricalCityName(volgograd, 1943)).toBe('Сталинград');
    expect(getHistoricalCityName(volgograd, 2020)).toBe('Волгоград');

    const spb = getCityById('spb');
    expect(getHistoricalCityName(spb, 1850)).toBe('Санкт-Петербург');
    expect(getHistoricalCityName(spb, 1916)).toBe('Петроград');
    expect(getHistoricalCityName(spb, 1945)).toBe('Ленинград');
    expect(getHistoricalCityName(spb, 2026)).toBe('Санкт-Петербург');
  });

  test('getCitiesFeatureCollection properly handles isFounded for ancient/medieval years like 971 CE', () => {
    const fc971 = getCitiesFeatureCollection(971);

    const moscowFeat = fc971.features.find((f) => f.properties.cityId === 'moscow');
    expect(moscowFeat.properties.isFounded).toBe(false);

    const ekbFeat = fc971.features.find((f) => f.properties.cityId === 'yekaterinburg');
    expect(ekbFeat.properties.isFounded).toBe(false);

    const tomskFeat = fc971.features.find((f) => f.properties.cityId === 'tomsk');
    expect(tomskFeat.properties.isFounded).toBe(false);

    const novgFeat = fc971.features.find((f) => f.properties.cityId === 'novgorod');
    expect(novgFeat.properties.isFounded).toBe(true);

    const ladogaFeat = fc971.features.find((f) => f.properties.cityId === 'ladoga');
    expect(ladogaFeat.properties.isFounded).toBe(true);

    const itilFeat971 = fc971.features.find((f) => f.properties.cityId === 'itil');
    // Itil was destroyed by Prince Svyatoslav in 969 CE, so by 971 CE it is no longer active
    expect(itilFeat971.properties.isFounded).toBe(false);

    const fc965 = getCitiesFeatureCollection(965);
    const itilFeat965 = fc965.features.find((f) => f.properties.cityId === 'itil');
    expect(itilFeat965.properties.isFounded).toBe(true);

    const kerchFeat = fc971.features.find((f) => f.properties.cityId === 'kerch');
    expect(kerchFeat.properties.isFounded).toBe(true);
    expect(kerchFeat.properties.name).toBe('Корчев');
  });
});
