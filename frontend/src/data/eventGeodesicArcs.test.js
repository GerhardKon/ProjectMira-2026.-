import {
  interpolateGreatCircle,
  buildEventConnectionsGeoJson,
  buildConnectionEndpointsGeoJson,
} from "./eventGeodesicArcs";

describe("eventGeodesicArcs - Spherical Geodesic Connections", () => {
  describe("interpolateGreatCircle", () => {
    it("generates correct number of intermediate points along spherical arc", () => {
      const london = [-0.12, 51.50];
      const tokyo = [139.69, 35.68];
      const arc = interpolateGreatCircle(london, tokyo, 20);

      expect(arc.length).toBe(21); // 20 steps -> 21 points
      expect(arc[0]).toEqual(london);
      expect(arc[arc.length - 1]).toEqual(tokyo);

      // Verify that coordinates are valid numbers and lat/lng bounds
      arc.forEach(([lng, lat]) => {
        expect(lng).toBeGreaterThanOrEqual(-180);
        expect(lng).toBeLessThanOrEqual(180);
        expect(lat).toBeGreaterThanOrEqual(-90);
        expect(lat).toBeLessThanOrEqual(90);
      });
    });

    it("handles identical or near-identical coordinates gracefully", () => {
      const p = [30.33, 59.93];
      const arc = interpolateGreatCircle(p, p, 20);
      expect(arc.length).toBe(2);
      expect(arc[0]).toEqual(p);
      expect(arc[1]).toEqual(p);
    });

    it("returns empty array for invalid inputs", () => {
      expect(interpolateGreatCircle(null, [0, 0])).toEqual([]);
      expect(interpolateGreatCircle([NaN, 0], [0, 0])).toEqual([]);
    });
  });

  describe("buildEventConnectionsGeoJson", () => {
    const mockEvents = [
      { id: 1, title: "Event A", year: 1914, longitude: 10, latitude: 50, relatedEvents: [2] },
      { id: 2, title: "Event B", year: 1915, longitude: 20, latitude: 45, relatedEvents: [1, 3] },
      { id: 3, title: "Event C", year: 1916, longitude: 30, latitude: 40, relatedEvents: [2] },
      { id: 4, title: "Event D (Unrelated)", year: 1914, longitude: -70, latitude: 40, relatedEvents: [] },
    ];

    it("builds valid GeoJSON FeatureCollection with deduplicated connection lines", () => {
      const geojson = buildEventConnectionsGeoJson(mockEvents, mockEvents, null);
      expect(geojson.type).toBe("FeatureCollection");
      // Edges: 1-2, 2-3 (deduplicated!)
      expect(geojson.features.length).toBe(2);

      const edgeKeys = geojson.features.map(f => f.properties.connectionId);
      expect(edgeKeys).toContain("1:::2");
      expect(edgeKeys).toContain("2:::3");

      geojson.features.forEach(feature => {
        expect(feature.geometry.type).toBe("LineString");
        expect(feature.geometry.coordinates.length).toBeGreaterThan(10);
        expect(feature.properties.active).toBe(false);
      });
    });

    it("marks connections connected to activeEventId as active", () => {
      const geojson = buildEventConnectionsGeoJson(mockEvents, mockEvents, 2);
      expect(geojson.features.length).toBe(2);

      // Both 1:::2 and 2:::3 connect to Event 2, so both should be active!
      geojson.features.forEach(feature => {
        expect(feature.properties.active).toBe(true);
        expect(typeof feature.properties.narrative).toBe("string");
        expect(feature.properties.narrative.length).toBeGreaterThan(10);
        expect(typeof feature.properties.relationType).toBe("string");
      });
    });

    it("attaches explicit historical narrative when known pair is connected", () => {
      const constantinople = { id: 107, title: "Падение Константинополя", year: 1453, longitude: 28.97, latitude: 41.01, relatedEvents: [9601] };
      const vasco = { id: 9601, title: "Экспедиция Васко да Гамы", year: 1498, longitude: 75.78, latitude: 11.25, relatedEvents: [107] };
      const geojson = buildEventConnectionsGeoJson([constantinople, vasco], [constantinople, vasco], null);

      expect(geojson.features.length).toBe(1);
      const edge = geojson.features[0];
      expect(edge.properties.relationType).toBe("Причина и следствие");
      expect(edge.properties.narrative).toContain("Шёлковый путь");
      expect(edge.properties.yearsSpan).toBe(45);
    });
  });

  describe("buildConnectionEndpointsGeoJson - Inter-Epoch Endpoint Anchoring", () => {
    const khokhlach = {
      id: "ru-sarmat-khokhlach-50",
      title: "Курган Хохлач — Новочеркасский клад сарматской царицы",
      year: 50,
      longitude: 40.083,
      latitude: 47.417,
      relatedEvents: ["ru-sarmat-filippovka-400"],
    };

    const filippovka = {
      id: "ru-sarmat-filippovka-400",
      title: "Филипповские курганы — золотые олени кочевников Южного Приуралья",
      year: -400,
      longitude: 53.683,
      latitude: 51.483,
      relatedEvents: [],
    };

    it("generates an interactive remote endpoint at target coordinates when connected across epochs", () => {
      // In year 50 CE, only Khokhlach is in visibleEvents. Filippovka is 450 years prior.
      const visibleEvents = [khokhlach];
      const allEvents = [khokhlach, filippovka];

      const endpointsGeoJson = buildConnectionEndpointsGeoJson(visibleEvents, allEvents, "ru-sarmat-khokhlach-50");
      expect(endpointsGeoJson.features.length).toBe(1);

      const endpoint = endpointsGeoJson.features[0];
      expect(endpoint.geometry.type).toBe("Point");
      expect(endpoint.geometry.coordinates).toEqual([53.683, 51.483]);
      expect(endpoint.properties.eventId).toBe("ru-sarmat-filippovka-400");
      expect(endpoint.properties.title).toBe(filippovka.title);
      expect(endpoint.properties.year).toBe(-400);
      expect(endpoint.properties.formattedYear).toBe("400 год до н. э.");
      expect(endpoint.properties.labelText).toContain("400 год до н. э.");
      expect(endpoint.properties.isRemote).toBe(true);
      expect(endpoint.properties.originId).toBe("ru-sarmat-khokhlach-50");
      expect(endpoint.properties.relationType).toBe("Савромато-сарматская преемственность");
      expect(endpoint.properties.narrative).toContain("звериного стиля");
      expect(endpoint.properties.yearsSpan).toBe(450);
    });

    it("does not create duplicate remote endpoint when target event is already in visibleEvents", () => {
      // Both events visible in same temporal window
      const visibleEvents = [khokhlach, filippovka];
      const allEvents = [khokhlach, filippovka];

      const endpointsGeoJson = buildConnectionEndpointsGeoJson(visibleEvents, allEvents, "ru-sarmat-khokhlach-50");
      expect(endpointsGeoJson.features.length).toBe(0);
    });

    it("returns empty feature collection when activeEventId is null and no remote connections are drawn", () => {
      const visibleEvents = [khokhlach];
      const allEvents = [khokhlach, filippovka];

      const endpointsGeoJson = buildConnectionEndpointsGeoJson(visibleEvents, allEvents, null);
      expect(endpointsGeoJson.features.length).toBe(0);
    });
  });
});
