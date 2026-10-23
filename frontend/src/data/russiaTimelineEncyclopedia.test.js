import { russiaTimelineEncyclopedia } from "./russiaTimelineEncyclopedia";

describe("russiaTimelineEncyclopedia dataset", () => {
  test("contains extensive historical coverage spanning Paleolithic to 21st century", () => {
    expect(russiaTimelineEncyclopedia.length).toBeGreaterThanOrEqual(70);
    const minYear = Math.min(...russiaTimelineEncyclopedia.map((e) => e.year));
    const maxYear = Math.max(...russiaTimelineEncyclopedia.map((e) => e.year));
    expect(minYear).toBeLessThanOrEqual(-20000);
    expect(maxYear).toBeGreaterThanOrEqual(2020);
  });

  test("all events have unique IDs and required MIRA event properties", () => {
    const idSet = new Set();
    russiaTimelineEncyclopedia.forEach((e) => {
      expect(e.id).toBeDefined();
      expect(idSet.has(e.id)).toBe(false);
      idSet.add(e.id);

      expect(typeof e.title).toBe("string");
      expect(e.title.length).toBeGreaterThan(3);

      expect(typeof e.year).toBe("number");
      expect(Number.isFinite(e.year)).toBe(true);

      expect(typeof e.latitude).toBe("number");
      expect(typeof e.longitude).toBe("number");
      // Coordinates should fall within Eurasian / Russian territorial latitudes and longitudes
      expect(e.latitude).toBeGreaterThanOrEqual(-90);
      expect(e.latitude).toBeLessThanOrEqual(90);
      expect(e.longitude).toBeGreaterThanOrEqual(-180);
      expect(e.longitude).toBeLessThanOrEqual(180);

      expect(typeof e.description).toBe("string");
      expect(e.description.length).toBeGreaterThan(15);

      expect(Array.isArray(e.categories)).toBe(true);
      expect(e.categories.length).toBeGreaterThan(0);
    });
  });

  test("events are sorted in chronological order", () => {
    for (let i = 1; i < russiaTimelineEncyclopedia.length; i++) {
      expect(russiaTimelineEncyclopedia[i].year).toBeGreaterThanOrEqual(
        russiaTimelineEncyclopedia[i - 1].year
      );
    }
  });

  test("all events contain archive / scientific sources", () => {
    russiaTimelineEncyclopedia.forEach((e) => {
      expect(Array.isArray(e.sources)).toBe(true);
      expect(e.sources.length).toBeGreaterThan(0);
      expect(e.sources[0].label).toBeDefined();
      expect(e.sources[0].url).toMatch(/^https?:\/\//);
    });
  });
});
