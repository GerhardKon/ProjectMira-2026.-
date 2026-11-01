import {
  INDIGENOUS_PEOPLES,
  getIndigenousPeoplesForYear,
  buildIndigenousPeoplesGeoJson,
} from "./indigenousPeoplesData";
import {
  SUPPLEMENTAL_POLITIES,
  getSupplementalPolitiesForYear,
} from "./supplementalHistoricalPolities";

describe("Indigenous Peoples Dataset & Shapes", () => {
  test("covers all 5 major world continental regions", () => {
    const continents = new Set(INDIGENOUS_PEOPLES.map((p) => p.continent));
    expect(continents.has("Африка")).toBe(true);
    expect(continents.has("Северная Америка")).toBe(true);
    expect(continents.has("Южная Америка")).toBe(true);
    expect(continents.has("Сибирь и Евразия")).toBe(true);
    expect(continents.has("Австралия и Океания")).toBe(true);
  });

  test("contains both circle and square marker shapes", () => {
    const shapes = new Set(INDIGENOUS_PEOPLES.map((p) => p.markerShape));
    expect(shapes.has("circle")).toBe(true);
    expect(shapes.has("square")).toBe(true);
  });

  test("every record has valid coordinates, description, and Freefield prompt", () => {
    INDIGENOUS_PEOPLES.forEach((tribe) => {
      expect(Array.isArray(tribe.coordinates)).toBe(true);
      expect(tribe.coordinates).toHaveLength(2);
      expect(Number.isFinite(tribe.coordinates[0])).toBe(true);
      expect(Number.isFinite(tribe.coordinates[1])).toBe(true);
      expect(tribe.description.length).toBeGreaterThan(50);
      expect(tribe.freefieldPrompt).toBeDefined();
      expect(tribe.freefieldPrompt.length).toBeGreaterThan(20);
      expect(tribe.startYear).toBeLessThan(tribe.endYear);
    });
  });

  test("filters active peoples correctly at 525 CE (Postclassical era)", () => {
    const activeAt525 = getIndigenousPeoplesForYear(525);
    const activeIds = activeAt525.map((p) => p.id);

    // Should include African, American, Siberian, and Australian ancient peoples
    expect(activeIds).toContain("tribe-san-bushmen");
    expect(activeIds).toContain("tribe-pygmies-mbuti");
    expect(activeIds).toContain("tribe-bantu-expansion");
    expect(activeIds).toContain("tribe-inuit");
    expect(activeIds).toContain("tribe-yanomami");
    expect(activeIds).toContain("tribe-khanty-mansi");
    expect(activeIds).toContain("tribe-evenks-tungus");
    expect(activeIds).toContain("tribe-aboriginal-australia");
    expect(activeIds).toContain("tribe-polynesians");

    // Later peoples (like Maori ~1280 or Iroquois ~1142) should NOT be active at 525
    expect(activeIds).not.toContain("tribe-maori");
    expect(activeIds).not.toContain("tribe-iroquois");
  });

  test("builds valid GeoJSON FeatureCollection for MapLibre", () => {
    const geojson = buildIndigenousPeoplesGeoJson(525);
    expect(geojson.type).toBe("FeatureCollection");
    expect(Array.isArray(geojson.features)).toBe(true);
    expect(geojson.features.length).toBeGreaterThan(5);

    const first = geojson.features[0];
    expect(first.geometry.type).toBe("Point");
    expect(first.properties.markerShape).toMatch(/^(circle|square)$/);
    expect(first.properties.name).toBeDefined();
    expect(first.properties.imageUrl).toBeDefined();
    expect(first.properties.videoUrl).toBeDefined();
  });

  test("resolves tribe by ID with local photo and video media", () => {
    const pygmies = getIndigenousPeoplesForYear(525).find((p) => p.id === "tribe-pygmies-mbuti");
    expect(pygmies).toBeDefined();
    expect(pygmies.imageUrl).toMatch(/\/media\/indigenous\/tribe-pygmies-mbuti\.jpg/);
    expect(pygmies.videoUrl).toMatch(/\/media\/indigenous\/tribe-pygmies-mbuti\.mp4/);
  });
});

describe("Supplemental Historical Polities", () => {
  test("contains major African and American polities at 525 CE", () => {
    const politiesAt525 = getSupplementalPolitiesForYear(525);
    const keys = politiesAt525.map((p) => p.properties.SeshatID);

    // Aksumite Empire under King Kaleb
    expect(keys).toContain("aksum");
    // Christian Nubia
    expect(keys).toContain("nubia");
    // Ghana / Wagadou Empire
    expect(keys).toContain("ghana_wagadou");
    // Garamantes of Fezzan
    expect(keys).toContain("garamantes");
    // Classic Maya
    expect(keys).toContain("classic_maya");
    // Teotihuacan
    expect(keys).toContain("teotihuacan");
    // Moche
    expect(keys).toContain("moche_culture");
    // Tiwanaku
    expect(keys).toContain("tiwanaku_state");
    // Rouran Khaganate
    expect(keys).toContain("rouran_khaganate");
  });

  test("generates valid Polygon GeoJSON features", () => {
    const polities = getSupplementalPolitiesForYear(525);
    polities.forEach((feature) => {
      expect(feature.geometry.type).toBe("Polygon");
      expect(Array.isArray(feature.geometry.coordinates)).toBe(true);
      expect(feature.properties.__miraColor).toBeDefined();
      expect(feature.properties.__isSupplemental).toBe(true);
    });
  });
});
