import {
  HISTORICAL_TERRITORIES,
  getHistoricalTerritoriesFeatureCollection,
} from "./historicalTerritoriesData";

describe("historicalTerritoriesData", () => {
  test("contains comprehensive territories dataset with valid coordinates and properties", () => {
    expect(HISTORICAL_TERRITORIES.length).toBeGreaterThanOrEqual(25);

    HISTORICAL_TERRITORIES.forEach((territory) => {
      expect(territory.id).toBeTruthy();
      expect(territory.name).toBeTruthy();
      expect(Number.isFinite(territory.startYear)).toBe(true);
      expect(Number.isFinite(territory.endYear)).toBe(true);
      expect(territory.startYear).toBeLessThan(territory.endYear);

      expect(territory.coordinates).toHaveLength(2);
      const [lng, lat] = territory.coordinates;
      expect(lng).toBeGreaterThanOrEqual(-180);
      expect(lng).toBeLessThanOrEqual(180);
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);

      expect(territory.minzoom).toBeGreaterThanOrEqual(1);
      expect(territory.maxzoom).toBeGreaterThanOrEqual(territory.minzoom);
      expect(territory.category).toBeTruthy();
      expect(territory.description).toBeTruthy();
    });
  });

  test("getHistoricalTerritoriesFeatureCollection returns authentic polities for 971 CE", () => {
    const fc = getHistoricalTerritoriesFeatureCollection(971);
    expect(fc.type).toBe("FeatureCollection");
    expect(fc.features.length).toBeGreaterThanOrEqual(8);

    const names = fc.features.map((f) => f.properties.name);

    // Ancient/medieval polities & tribal lands around 971 CE
    expect(names.some((n) => n.includes("ЮГРА") || n.includes("УГРОВ"))).toBe(true);
    expect(names.some((n) => n.includes("КИМАК"))).toBe(true);
    expect(names.some((n) => n.includes("КЫРГЫЗ"))).toBe(true);
    expect(names.some((n) => n.includes("КУРЫКАН"))).toBe(true);
    expect(names.some((n) => n.includes("БУЛГАРИЯ"))).toBe(true);
    expect(names.some((n) => n.includes("ПЕЧЕНЕЖ"))).toBe(true);
    expect(names.some((n) => n.includes("РУСЬ"))).toBe(true);

    // Later modern entities should NOT be active in 971 CE
    expect(names.some((n) => n.includes("ГУБЕРНИЯ"))).toBe(false);
    expect(names.some((n) => n.includes("ЦАРСТВО") && n.includes("РУССКОЕ"))).toBe(false);
  });

  test("getHistoricalTerritoriesFeatureCollection returns empty for modern contemporary era (1922+)", () => {
    const fc1925 = getHistoricalTerritoriesFeatureCollection(1925);
    expect(fc1925.features).toHaveLength(0);

    const fc1991 = getHistoricalTerritoriesFeatureCollection(1991);
    expect(fc1991.features).toHaveLength(0);

    const fcNull = getHistoricalTerritoriesFeatureCollection(null);
    expect(fcNull.features).toHaveLength(0);
  });
});
