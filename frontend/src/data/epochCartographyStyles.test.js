import {
  EPOCH_CARTOGRAPHY_THEMES,
  getEpochCartographyConfig,
  classifyMapLayer,
  getLayerVisibilityForYear,
} from './epochCartographyStyles';
import {
  EURASIA_HISTORICAL_ROUTES,
  buildHistoricalRoutesGeoJson,
  getClosestArchivalMapForYear,
} from './eurasiaHistoricalCartography';

describe('epochCartographyStyles', () => {
  test('returns authentic themes for all 8 periods', () => {
    expect(getEpochCartographyConfig(-3000).id).toBe('early-civilizations');
    expect(getEpochCartographyConfig(-300).id).toBe('antiquity');
    expect(getEpochCartographyConfig(0).id).toBe('antiquity');
    expect(getEpochCartographyConfig(1127).id).toBe('postclassical');
    expect(getEpochCartographyConfig(1600).id).toBe('early-modern');
    expect(getEpochCartographyConfig(1850).id).toBe('industrial');
    expect(getEpochCartographyConfig(1930).id).toBe('world-wars');
    expect(getEpochCartographyConfig(1975).id).toBe('cold-war');
    expect(getEpochCartographyConfig(2024).id).toBe('contemporary');
  });

  test('postclassical theme (year 1127) has dense forest taiga colors and water highlights', () => {
    const config = getEpochCartographyConfig(1127);
    expect(config.modernInfrastructureVisible).toBe(false);
    expect(config.tradeRoutesVisible).toBe(true);
    expect(config.wood).toBeDefined();
    expect(config.waterway).toBeDefined();
  });

  test('classifyMapLayer correctly identifies modern infrastructure layers', () => {
    expect(classifyMapLayer({ id: 'highway_motorway_casing', type: 'line', 'source-layer': 'transportation' }).isRoadLine).toBe(true);
    expect(classifyMapLayer({ id: 'highway_major_inner', type: 'line', 'source-layer': 'transportation' }).isRoadLine).toBe(true);
    expect(classifyMapLayer({ id: 'railway', type: 'line', 'source-layer': 'transportation' }).isRailwayLine).toBe(true);
    expect(classifyMapLayer({ id: 'aeroway-runway', type: 'line', 'source-layer': 'aeroway' }).isAeroway).toBe(true);
    expect(classifyMapLayer({ id: 'landuse_residential', type: 'fill', 'source-layer': 'landuse' }).isResidentialUrbanFootprint).toBe(true);
    expect(classifyMapLayer({ id: 'building', type: 'fill', 'source-layer': 'building' }).isBuilding).toBe(true);
    expect(classifyMapLayer({ id: 'highway_name_motorway', type: 'symbol', 'source-layer': 'transportation_name' }).isTransportSymbol).toBe(true);
    expect(classifyMapLayer({ id: 'boundary_country_z0-4', type: 'line', 'source-layer': 'boundary' }).isModernBoundary).toBe(true);
    expect(classifyMapLayer({ id: 'place_city', type: 'symbol', 'source-layer': 'place' }).isModernPlaceSymbol).toBe(true);
  });

  test('classifyMapLayer preserves natural landscape layers', () => {
    expect(classifyMapLayer({ id: 'water', type: 'fill', 'source-layer': 'water' }).isNaturalWater).toBe(true);
    expect(classifyMapLayer({ id: 'waterway', type: 'line', 'source-layer': 'waterway' }).isNaturalWater).toBe(true);
    expect(classifyMapLayer({ id: 'landcover_wood', type: 'fill', 'source-layer': 'landcover' }).isNaturalWood).toBe(true);
    expect(classifyMapLayer({ id: 'landuse_park', type: 'fill', 'source-layer': 'landuse' }).isNaturalPark).toBe(true);
    expect(classifyMapLayer({ id: 'landcover_glacier', type: 'fill', 'source-layer': 'landcover' }).isNaturalGlacier).toBe(true);
  });

  test('in year 1127 (Moscow founding era), ALL modern roads, residential footprints, and buildings are hidden', () => {
    const roadLayer = { id: 'highway_major_casing', type: 'line', 'source-layer': 'transportation' };
    const residentialLayer = { id: 'landuse_residential', type: 'fill', 'source-layer': 'landuse' };
    const buildingLayer = { id: 'building', type: 'fill', 'source-layer': 'building' };
    const airportLayer = { id: 'aeroway-runway', type: 'line', 'source-layer': 'aeroway' };
    const placeLayer = { id: 'place_suburb', type: 'symbol', 'source-layer': 'place' };

    expect(getLayerVisibilityForYear(roadLayer, 1127)).toEqual({ visibility: 'none', opacity: 0 });
    expect(getLayerVisibilityForYear(residentialLayer, 1127)).toEqual({ visibility: 'none', opacity: 0 });
    expect(getLayerVisibilityForYear(buildingLayer, 1127)).toEqual({ visibility: 'none', opacity: 0 });
    expect(getLayerVisibilityForYear(airportLayer, 1127)).toEqual({ visibility: 'none', opacity: 0 });
    expect(getLayerVisibilityForYear(placeLayer, 1127)).toEqual({ visibility: 'none', opacity: 0 });
  });

  test('in year 2024, modern roads and places are visible', () => {
    const roadLayer = { id: 'highway_major_casing', type: 'line', 'source-layer': 'transportation' };
    const placeLayer = { id: 'place_city', type: 'symbol', 'source-layer': 'place' };
    expect(getLayerVisibilityForYear(roadLayer, 2024).visibility).toBe('visible');
    expect(getLayerVisibilityForYear(placeLayer, 2024).visibility).toBe('visible');
  });
});

describe('eurasiaHistoricalCartography', () => {
  test('EURASIA_HISTORICAL_ROUTES contains authentic routes', () => {
    const routeIds = EURASIA_HISTORICAL_ROUTES.map((r) => r.id);
    expect(routeIds).toContain('route-varangian-greeks');
    expect(routeIds).toContain('route-volga-trade');
    expect(routeIds).toContain('route-silk-northern');
    expect(routeIds).toContain('route-steppe-highway');
    expect(routeIds).toContain('route-amber-road');
  });

  test('buildHistoricalRoutesGeoJson filters active routes in year 1127', () => {
    const geojson = buildHistoricalRoutesGeoJson(1127);
    expect(geojson.type).toBe('FeatureCollection');
    expect(geojson.features.length).toBeGreaterThan(0);

    const activeIds = geojson.features.map((f) => f.id);
    // In 1127: Varangian route (750-1250) and Volga route (750-1250) MUST be active!
    expect(activeIds).toContain('route-varangian-greeks');
    expect(activeIds).toContain('route-volga-trade');
    expect(activeIds).toContain('route-silk-northern');
    expect(activeIds).toContain('route-steppe-highway');

    // Amber road (ended ~450 CE) should NOT be active in 1127
    expect(activeIds).not.toContain('route-amber-road');
  });

  test('buildHistoricalRoutesGeoJson filters active routes in year 100 CE', () => {
    const geojson = buildHistoricalRoutesGeoJson(100);
    const activeIds = geojson.features.map((f) => f.id);
    expect(activeIds).toContain('route-amber-road');
    expect(activeIds).toContain('route-silk-northern');
    expect(activeIds).toContain('route-silk-southern');
    expect(activeIds).not.toContain('route-varangian-greeks'); // started ~750 CE
  });

  test('getClosestArchivalMapForYear finds closest map for 1127 CE', () => {
    const map = getClosestArchivalMapForYear(1127);
    expect(map.id).toBe('archive-idrisi-medieval');
    expect(map.yearApprox).toBe(1154);
  });

  test('getClosestArchivalMapForYear finds closest map for 150 CE', () => {
    const map = getClosestArchivalMapForYear(150);
    expect(map.id).toBe('archive-ptolemy-antiquity');
  });
});
