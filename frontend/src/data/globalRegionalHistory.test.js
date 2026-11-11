import { getMacroRegionForCoordinates } from "./regionalTaxonomy";
import { getRegionalHistoryHint } from "./regionalHistoryHints";
import { globalRegionalHistorySupplement } from "./globalRegionalHistorySupplement";
import { verifiedHistoricalEventSupplement } from "./verifiedHistoricalEventSupplement";
import { curatedHistoricalEvents } from "./curatedEvents";
import { examHistoricalEvents } from "./examHistoricalEvents";
import { normalizeLegacyEvents } from "./legacyEventCorrections";
import { historicalEvents } from "./mockData";
import { wikipediaHistoricalEvents } from "./wikipediaEventEnrichment";
import { globalTimelineEventsExpander } from "./globalTimelineEventsExpander";
import {
  continentalTintFeatureCollection,
  continentLabelsFeatureCollection,
} from "./continentalGeographyData";
import {
  getPolityEncyclopediaEntry,
  polityEncyclopediaData,
} from "./polityHistoricalEncyclopedia";
import {
  getEventMedia,
  historicalMediaMap,
} from "./historicalMediaRegistry";

describe("Global Regional History & Taxonomy", () => {
  describe("Macro-region spatial classifier", () => {
    it("correctly maps coordinates to macro-regions across all continents", () => {
      // North America Woodland (Ohio)
      expect(getMacroRegionForCoordinates(-82.9, 39.9).regionId).toBe("north-america-woodland");
      expect(getMacroRegionForCoordinates(-82.9, 39.9).continent).toBe("Северная Америка");

      // North America Southwest (Chaco)
      expect(getMacroRegionForCoordinates(-107.9, 36.0).regionId).toBe("north-america-southwest");

      // Mesoamerica (Teotihuacan / Mexico)
      expect(getMacroRegionForCoordinates(-98.8, 19.7).regionId).toBe("mesoamerica");
      expect(getMacroRegionForCoordinates(-98.8, 19.7).continent).toBe("Северная Америка");

      // South America Andes (Peru / Nazca)
      expect(getMacroRegionForCoordinates(-75.1, -14.7).regionId).toBe("south-america-andes");
      expect(getMacroRegionForCoordinates(-75.1, -14.7).continent).toBe("Южная Америка");

      // Sub-Saharan Africa / Sahel (Nigeria / Nok)
      expect(getMacroRegionForCoordinates(8.0, 9.5).regionId).toBe("africa-sahel-west");
      expect(getMacroRegionForCoordinates(8.0, 9.5).continent).toBe("Африка");

      // Horn of Africa (Ethiopia / Aksum)
      expect(getMacroRegionForCoordinates(38.7, 14.1).regionId).toBe("africa-horn-east");

      // Siberia (Yenisei / Tashtyk)
      expect(getMacroRegionForCoordinates(91.5, 53.7).regionId).toBe("eurasia-siberia-east");
      expect(getMacroRegionForCoordinates(91.5, 53.7).continent).toBe("Евразия");

      // Eurasian Steppe (Altai / Pazyryk)
      expect(getMacroRegionForCoordinates(88.0, 50.0).regionId).toBe("eurasia-steppe");

      // Australia (Outback / Madjedbebe)
      expect(getMacroRegionForCoordinates(132.8, -12.5).regionId).toBe("australia");
      expect(getMacroRegionForCoordinates(132.8, -12.5).continent).toBe("Австралия и Океания");

      // Oceania (Easter Island / Rapa Nui)
      expect(getMacroRegionForCoordinates(-109.3, -27.1).regionId).toBe("oceania-polynesia");

      // Antarctica
      expect(getMacroRegionForCoordinates(0, -85).regionId).toBe("antarctica");
      expect(getMacroRegionForCoordinates(0, -85).continent).toBe("Антарктида");

      // Greenland
      expect(getMacroRegionForCoordinates(-40, 72).regionId).toBe("greenland");
    });
  });

  describe("Historical horizons at Year 138 CE (Antiquity baseline)", () => {
    const testYear = 138;

    it("identifies Hopewell tradition in North America at 138 CE", () => {
      const hint = getRegionalHistoryHint(-83.0, 40.0, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.continent).toBe("Северная Америка");
      expect(hint.activeCultureIds).toContain("na-hopewell");
      expect(hint.summary).toMatch(/Хоупвелл/i);
    });

    it("identifies Teotihuacan and Maya in Mesoamerica at 138 CE", () => {
      const hint = getRegionalHistoryHint(-98.8, 19.7, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.activeCultureIds).toContain("meso-teotihuacan");
      expect(hint.summary).toMatch(/Теотиуакан/i);
    });

    it("identifies Moche and Nazca in Andes at 138 CE", () => {
      const hint = getRegionalHistoryHint(-75.0, -14.7, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.activeCultureIds).toContain("sa-moche-nasca");
      expect(hint.summary).toMatch(/Моче|Наска/i);
    });

    it("identifies Nok culture in West Africa at 138 CE", () => {
      const hint = getRegionalHistoryHint(8.0, 9.5, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.continent).toBe("Африка");
      expect(hint.activeCultureIds).toContain("af-nok");
      expect(hint.summary).toMatch(/Нок/i);
    });

    it("identifies Aksum in Horn of Africa at 138 CE", () => {
      const hint = getRegionalHistoryHint(38.7, 14.1, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.activeCultureIds).toContain("af-aksum");
      expect(hint.summary).toMatch(/Аксум/i);
    });

    it("identifies Tashtyk culture in Siberia at 138 CE", () => {
      const hint = getRegionalHistoryHint(91.5, 53.7, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.activeCultureIds).toContain("sib-tashtyk");
      expect(hint.summary).toMatch(/Таштык/i);
    });

    it("identifies Aboriginal culture in Australia at 138 CE", () => {
      const hint = getRegionalHistoryHint(133.0, -25.0, testYear);
      expect(hint.type).toBe("regional-horizon");
      expect(hint.continent).toBe("Австралия и Океания");
      expect(hint.activeCultureIds).toContain("aus-dreamtime");
    });
  });

  describe("Global Historical Events Supplement Data Integrity", () => {
    it("contains verified events with valid coordinates, dates, and academic sources", () => {
      expect(globalRegionalHistorySupplement.length).toBeGreaterThanOrEqual(30);

      globalRegionalHistorySupplement.forEach((event) => {
        expect(Number.isInteger(event.id)).toBe(true);
        expect(event.id).toBeGreaterThanOrEqual(9200);
        expect(event.id).toBeLessThanOrEqual(9250);

        expect(typeof event.title).toBe("string");
        expect(event.title.length).toBeGreaterThan(5);

        expect(Number.isFinite(event.year)).toBe(true);
        expect(Number.isFinite(event.longitude)).toBe(true);
        expect(Number.isFinite(event.latitude)).toBe(true);
        expect(event.longitude).toBeGreaterThanOrEqual(-180);
        expect(event.longitude).toBeLessThanOrEqual(180);
        expect(event.latitude).toBeGreaterThanOrEqual(-90);
        expect(event.latitude).toBeLessThanOrEqual(90);

        expect(Array.isArray(event.sources)).toBe(true);
        expect(event.sources.length).toBeGreaterThanOrEqual(2);
        event.sources.forEach((src) => {
          expect(src.url).toMatch(/^https:\/\//);
          expect(src.label).toBeTruthy();
        });

        expect(Array.isArray(event.categories)).toBe(true);
        expect(event.categories.length).toBeGreaterThan(0);
      });
    });

    it("has no conflicting event IDs across the entire MIRA historical dataset", () => {
      const allEvents = [
        ...normalizeLegacyEvents(historicalEvents),
        ...curatedHistoricalEvents,
        ...verifiedHistoricalEventSupplement,
        ...globalRegionalHistorySupplement,
        ...globalTimelineEventsExpander,
        ...wikipediaHistoricalEvents,
        ...examHistoricalEvents,
      ];

      const ids = allEvents.map((e) => e.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe("Expanded Global Timeline Events (75 new global milestones)", () => {
    it("contains 75 verified historical events with valid structure", () => {
      expect(globalTimelineEventsExpander.length).toBe(75);

      globalTimelineEventsExpander.forEach((event) => {
        expect(Number.isInteger(event.id)).toBe(true);
        expect(event.id).toBeGreaterThanOrEqual(9301);
        expect(event.id).toBeLessThanOrEqual(9375);

        expect(typeof event.title).toBe("string");
        expect(event.title.length).toBeGreaterThan(5);

        expect(Number.isFinite(event.year)).toBe(true);
        expect(Number.isFinite(event.longitude)).toBe(true);
        expect(Number.isFinite(event.latitude)).toBe(true);
        expect(event.longitude).toBeGreaterThanOrEqual(-180);
        expect(event.longitude).toBeLessThanOrEqual(180);
        expect(event.latitude).toBeGreaterThanOrEqual(-90);
        expect(event.latitude).toBeLessThanOrEqual(90);

        expect(Array.isArray(event.sources)).toBe(true);
        expect(event.sources.length).toBeGreaterThanOrEqual(2);
        event.sources.forEach((src) => {
          expect(src.url).toMatch(/^https:\/\//);
          expect(src.label).toBeTruthy();
        });

        expect(Array.isArray(event.categories)).toBe(true);
        expect(event.categories.length).toBeGreaterThan(0);
      });
    });

    it("bridges historical milestones around 361 CE across all world continents", () => {
      const window361 = globalTimelineEventsExpander.filter(
        (e) => Math.abs(e.year - 361) <= 200
      );
      expect(window361.length).toBeGreaterThanOrEqual(10);

      const titles = window361.map((e) => e.title).join(" ");
      expect(titles).toMatch(/Константинопол/);
      expect(titles).toMatch(/Гупт/);
      expect(titles).toMatch(/Мероэ/);
      expect(titles).toMatch(/Сипан|Моче/);
      expect(titles).toMatch(/Наска/);
      expect(titles).toMatch(/Юлиан/);
      expect(titles).toMatch(/Тикаль/);
      expect(titles).toMatch(/Хоупвелл/);
    });
  });

  describe("Continental Geography & Cartographic Labels", () => {
    it("provides valid GeoJSON feature collection for seamless continental styling", () => {
      expect(continentalTintFeatureCollection.type).toBe("FeatureCollection");
      expect(Array.isArray(continentalTintFeatureCollection.features)).toBe(true);
    });

    it("provides prominent continent labels and macro-region designations", () => {
      expect(continentLabelsFeatureCollection.type).toBe("FeatureCollection");
      expect(continentLabelsFeatureCollection.features.length).toBeGreaterThanOrEqual(18);

      const l1Labels = continentLabelsFeatureCollection.features.filter(
        (f) => f.properties.minzoom <= 1.5
      );
      expect(l1Labels.length).toBeGreaterThanOrEqual(7);

      const l1Names = l1Labels.map((f) => f.properties.name).join(" ");
      expect(l1Names).toMatch(/А Ф Р И К А/);
      expect(l1Names).toMatch(/С Е В Е Р Н А Я {3}А М Е Р И К А/);
      expect(l1Names).toMatch(/Ю Ж Н А Я {3}А М Е Р И К А/);
      expect(l1Names).toMatch(/Е В Р А З И Я/);
      expect(l1Names).toMatch(/А В С Т Р А Л И Я/);
      expect(l1Names).toMatch(/А Н Т А Р К Т И Д А/);

      continentLabelsFeatureCollection.features.forEach((f) => {
        expect(f.geometry.type).toBe("Point");
        expect(Number.isFinite(f.geometry.coordinates[0])).toBe(true);
        expect(Number.isFinite(f.geometry.coordinates[1])).toBe(true);
        expect(f.properties.name).toBeTruthy();
        expect(f.properties.color).toBeTruthy();
        expect(f.properties.haloColor).toBeTruthy();
      });
    });

    it("has 0 bounding-box tint polygons to ensure complete elimination of map stripes and seams", () => {
      expect(continentalTintFeatureCollection.features.length).toBe(0);
    });
  });

  describe("Polity Historical Encyclopedia & Contextual Enrichment", () => {
    it("returns rich encyclopedic profile for Elam at 3066 BCE", () => {
      const elamPolity = {
        name: "Elam",
        originalName: "Elam",
        fromYear: -3200,
        toYear: -539,
      };
      const entry = getPolityEncyclopediaEntry(elamPolity, -3066, []);
      expect(entry).toBeDefined();
      expect(entry.name).toMatch(/Элам/i);
      expect(entry.capital).toMatch(/Сузы/i);
      expect(entry.language).toMatch(/Эламский/i);
      expect(entry.religion).toMatch(/Иншушинак/i);
      expect(entry.overview).toMatch(/Хузестан|Персидск/i);
      expect(entry.historicalRole || entry.role).toBeTruthy();
      expect(entry.culturalLegacy || entry.legacy).toBeTruthy();
      expect(entry.imageUrl).toMatch(/^https:\/\//);
      expect(entry.keyArchaeology || entry.archaeology).toMatch(/Чога-Занбиль|Сузы/i);
      expect((entry.keyRulers || entry.rulers).length).toBeGreaterThan(0);
    });

    it("provides curated encyclopedic profiles for major world civilizations", () => {
      const civilizations = ["elam", "sumer", "akkad", "babylonia", "assyria", "egypt_ancient", "rome_empire", "maya_polities", "inca_empire"];
      civilizations.forEach((key) => {
        const data = polityEncyclopediaData[key];
        expect(data).toBeDefined();
        expect(data.name).toBeTruthy();
        expect(data.capital).toBeTruthy();
        expect(data.overview).toBeTruthy();
        expect(data.culturalLegacy).toBeTruthy();
        expect(data.imageUrl).toMatch(/^https:\/\//);
      });
    });

    it("generates intelligent contextual fallback for non-curated historical polities", () => {
      const obscurePolity = {
        name: "Proto-Villanovans",
        fromYear: -1100,
        toYear: -700,
      };
      const entry = getPolityEncyclopediaEntry(obscurePolity, -900, []);
      expect(entry).toBeDefined();
      expect(entry.overview).toBeTruthy();
      expect(entry.role).toBeTruthy();
      expect(entry.legacy).toBeTruthy();
    });

    it("accurately profiles modern Afghanistan without colliding with Han dynasty", () => {
      const modernAfghanistan = {
        Name: "Afghanistan",
        Type: "POLITY",
        FromYear: 2006,
        ToYear: 2023,
        SeshatID: "af_afghanistan_rep",
      };
      const entry = getPolityEncyclopediaEntry(modernAfghanistan, 2022, []);
      expect(entry).toBeDefined();
      expect(entry.id).toBe("afghanistan");
      expect(entry.name).toBe("Афганистан");
      expect(entry.capital).toBe("Кабул");
      expect(entry.region).toMatch(/Центральная и Южная Азия/);
      // Han Dynasty must NEVER be matched
      expect(entry.name).not.toMatch(/Хань/i);
      expect(entry.overview).not.toMatch(/Хань/i);
      expect(entry.historicalRole).not.toMatch(/Лю Бан/i);
    });

    it("accurately profiles modern Kazakhstan in Central Asia without Mesopotamia fallback", () => {
      const modernKazakhstan = {
        Name: "Kazakhstan",
        Type: "POLITY",
        FromYear: 2006,
        ToYear: 2023,
        SeshatID: "",
      };
      const entry = getPolityEncyclopediaEntry(modernKazakhstan, 2022, []);
      expect(entry).toBeDefined();
      expect(entry.id).toBe("kazakhstan");
      expect(entry.name).toBe("Казахстан");
      expect(entry.capital).toBe("Астана");
      expect(entry.region).toMatch(/Центральная Азия/);
      // Mesopotamia must NEVER be matched
      expect(entry.region).not.toMatch(/Месопотамия/i);
      expect(entry.overview).not.toMatch(/Месопотамия|зиккурат/i);
    });

    it("correctly identifies ancient Han dynasty when time period and name match", () => {
      const hanEmpire = {
        Name: "Han Dynasty",
        Type: "POLITY",
        FromYear: -206,
        ToYear: 220,
      };
      const entry = getPolityEncyclopediaEntry(hanEmpire, 100, []);
      expect(entry).toBeDefined();
      expect(entry.id).toBe("china_han");
      expect(entry.name).toBe("Империя Хань");
      expect(entry.capital).toMatch(/Чанъань/);
    });
  });

  describe("Archival Media & Artifacts Registry", () => {
    it("maps verified museum photographs to historical event IDs", () => {
      const event361Media = getEventMedia(9301, "Освящение собора", "Константинополь");
      expect(event361Media).toBeDefined();
      expect(event361Media.imageUrl).toMatch(/^https:\/\/upload\.wikimedia\.org\//);
      expect(event361Media.imageCaption).toMatch(/Константинополь/);
      expect(event361Media.imageAttribution).toMatch(/ЮНЕСКО/);

      const ajantaMedia = getEventMedia(9302, "Монастыри Аджанты", "Индия");
      expect(ajantaMedia.imageUrl).toMatch(/^https:\/\/upload\.wikimedia\.org\//);
      expect(ajantaMedia.imageCaption).toMatch(/Аджант/);

      const meroeMedia = getEventMedia(9303, "Пирамиды Мероэ", "Судан");
      expect(meroeMedia.imageUrl).toMatch(/^https:\/\/upload\.wikimedia\.org\//);
      expect(meroeMedia.imageCaption).toMatch(/Мероэ/);
    });

    it("matches historical keywords to verified museum photos when ID is not directly registered", () => {
      const matchEgypt = getEventMedia("custom-99", "Погребение фараона в Мемфисе", "Пирамиды Древнего царства");
      expect(matchEgypt).toBeDefined();
      expect(matchEgypt.imageUrl).toBe(historicalMediaMap[1].imageUrl);

      const matchMesopotamia = getEventMedia("custom-98", "Законы царя в Вавилоне", "Шумер и Аккад");
      expect(matchMesopotamia).toBeDefined();
      expect(matchMesopotamia.imageUrl).toBe(historicalMediaMap[2].imageUrl);

      const matchRome = getEventMedia("custom-97", "Заседание Сената на Форуме", "Римская республика");
      expect(matchRome).toBeDefined();
      expect(matchRome.imageUrl).toBe(historicalMediaMap[9308].imageUrl);
    });

    it("contains HTTPS URLs from reputable museum and archival repositories", () => {
      Object.values(historicalMediaMap).forEach((media) => {
        expect(media.imageUrl).toMatch(/^https:\/\//);
        expect(media.imageCaption).toBeTruthy();
      });
    });

    it("correctly resolves modern exam events (Yalta, Gagarin, Stalingrad) with authentic photos", () => {
      const yalta = getEventMedia({
        id: 2043,
        title: "Ялтинская конференция",
        year: 1945,
        description: "Лидеры СССР, США и Великобритании согласовали основы послевоенного устройства Европы и создания ООН."
      });
      expect(yalta).toBeDefined();
      expect(yalta.imageCaption).toMatch(/Черчилль.*Рузвельт.*Сталин/);
      expect(yalta.imageCaption).not.toMatch(/Цзинь|Хань|бронзовая пластика/i);
      expect(yalta.imageUrl).toMatch(/Yalta_Conference/);

      const gagarin = getEventMedia({
        id: 2049,
        title: "Первый полёт человека в космос",
        year: 1961,
        description: "Юрий Гагарин стал первым человеком, совершившим орбитальный космический полёт."
      });
      expect(gagarin).toBeDefined();
      expect(gagarin.imageCaption).toMatch(/Гагарин/);
      expect(gagarin.imageUrl).toMatch(/Yuri_Gagarin/);

      const stalingrad = getEventMedia({
        id: 2040,
        title: "Сталинградская битва",
        year: 1942,
        description: "Разгром группировки Паулюса стал стратегическим переломом."
      });
      expect(stalingrad).toBeDefined();
      expect(stalingrad.imageCaption).toMatch(/Сталинград/);
    });

    it("strictly prevents modern events mentioning 'Великобритания' or 'август' from matching ancient China or Rome", () => {
      const modernBritain = getEventMedia({
        id: "test-britain-1920",
        title: "Торговое соглашение Великобритании",
        year: 1920,
        description: "Правительство Великобритании подписало договор в августе 1920 года."
      });
      // Must NOT match Chinese Tang dynasty or Roman Colosseum
      expect(modernBritain).toBeNull();
    });

    it("ensures Syria in modern era displays Palmyra and NEVER the Roman Colosseum", () => {
      const modernSyriaPolity = {
        Name: "Syria",
        Type: "POLITY",
        FromYear: 2014,
        ToYear: 2023,
      };
      const entry = getPolityEncyclopediaEntry(modernSyriaPolity, 2022, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Сирия/);
      expect(entry.imageUrl).toMatch(/Palmyra/);
      expect(entry.imageCaption).toMatch(/Пальмир/);
      expect(entry.imageCaption).not.toMatch(/Колизей|Средиземноморья и Европы/);
    });

    it("ensures Afghanistan in 2022 CE matches Afghanistan and NEVER China Han Dynasty", () => {
      const modernAfPolity = {
        Name: "Afghanistan",
        Type: "POLITY",
        FromYear: 2006,
        ToYear: 2023,
      };
      const entry = getPolityEncyclopediaEntry(modernAfPolity, 2022, []);
      expect(entry).toBeDefined();
      expect(entry.nameRu).toMatch(/Афганистан/);
      expect(entry.id).not.toBe("china_han");
      expect(entry.imageUrl).toMatch(/Minaret_of_jam/);
      expect(entry.capital).toMatch(/Кабул/);
    });

    it("ensures unprofiled modern countries have imageUrl = null to show the dignified seal fallback", () => {
      const modernNorwayPolity = {
        Name: "Norway",
        Type: "POLITY",
        FromYear: 2000,
        ToYear: 2024,
      };
      const entry = getPolityEncyclopediaEntry(modernNorwayPolity, 2022, []);
      expect(entry).toBeDefined();
      expect(entry.imageUrl).toBeNull();
    });
  });

  describe("Temporal Calibration & 2022 Accuracy", () => {
    // Dynamic import / require of getHistoricalTemporalWindow and modern events
    const { getHistoricalTemporalWindow } = require("./timelinePeriods");
    const { modernAndGlobalEventsSupplement } = require("./modernAndGlobalEventsSupplement");

    it("calibrates historical window based on historical era", () => {
      expect(getHistoricalTemporalWindow(-2500)).toBe(250);
      expect(getHistoricalTemporalWindow(-1500)).toBe(150);
      expect(getHistoricalTemporalWindow(-30)).toBe(40);
      expect(getHistoricalTemporalWindow(1000)).toBe(25);
      expect(getHistoricalTemporalWindow(1600)).toBe(16);
      expect(getHistoricalTemporalWindow(1850)).toBe(12);
      expect(getHistoricalTemporalWindow(1950)).toBe(10);
      expect(getHistoricalTemporalWindow(2022)).toBe(5);
    });

    it("STRICTLY excludes 1945 events (e.g. Yalta) when 2022 CE is selected", () => {
      const windowAt2022 = getHistoricalTemporalWindow(2022);
      expect(windowAt2022).toBe(5);

      const yaltaYear = 1945;
      const selectedYear = 2022;
      const diff = Math.abs(yaltaYear - selectedYear);
      const isVisible = diff <= windowAt2022;
      expect(isVisible).toBe(false);
    });

    it("includes rich mid-20th century Eurasian events when 1950 CE is selected", () => {
      const windowAt1950 = getHistoricalTemporalWindow(1950);
      expect(windowAt1950).toBe(10);

      const year1950Events = modernAndGlobalEventsSupplement.filter(
        (ev) => Math.abs(ev.year - 1950) <= windowAt1950
      );
      expect(year1950Events.length).toBeGreaterThanOrEqual(8);
      const ids = year1950Events.map((e) => e.id);
      expect(ids).toContain(9450); // PRC 1949
      expect(ids).toContain(9451); // RDS-1 1949
      expect(ids).toContain(9452); // Korean War 1950
      expect(ids).toContain(9453); // Everest 1953
      expect(ids).toContain(9454); // Obninsk NPP 1954
      expect(ids).toContain(9455); // Warsaw Pact 1955
      expect(ids).toContain(9456); // Israel 1948
      expect(ids).toContain(9457); // Japan economic miracle 1950
    });

    it("includes 2020-2024 modern events when 2022 CE is selected", () => {
      const windowAt2022 = getHistoricalTemporalWindow(2022);
      const year2022Events = modernAndGlobalEventsSupplement.filter(
        (ev) => Math.abs(ev.year - 2022) <= windowAt2022
      );
      expect(year2022Events.length).toBeGreaterThanOrEqual(3);
      const ids = year2022Events.map((e) => e.id);
      expect(ids).toContain(9403); // Kunming-Montreal 2022
      expect(ids).toContain(9402); // JWST 2021
      expect(ids).toContain(9401); // Perseverance 2020
    });

    it("verifies modernAndGlobalEventsSupplement covers diverse continents with valid media and coordinates", () => {
      expect(modernAndGlobalEventsSupplement.length).toBeGreaterThanOrEqual(28);
      modernAndGlobalEventsSupplement.forEach((event) => {
        expect(Number.isFinite(event.year)).toBe(true);
        expect(Number.isFinite(event.latitude)).toBe(true);
        expect(Number.isFinite(event.longitude)).toBe(true);
        expect(event.title).toBeTruthy();
        expect(event.description).toBeTruthy();
        expect(event.sources?.length).toBeGreaterThan(0);

        const media = getEventMedia(event);
        expect(media).toBeDefined();
        expect(media.imageUrl).toBeTruthy();
        expect(media.imageUrl).toMatch(/^https:\/\//);
      });
    });

    it("verifies globalTwentiethCenturySupplement covers 78 global events with authentic media and valid coordinates", () => {
      const { globalTwentiethCenturySupplement } = require("./globalTwentiethCenturySupplement");
      expect(globalTwentiethCenturySupplement.length).toBe(78);

      const regions = new Set();
      globalTwentiethCenturySupplement.forEach((event) => {
        expect(Number.isFinite(event.year)).toBe(true);
        expect(Number.isFinite(event.latitude)).toBe(true);
        expect(Number.isFinite(event.longitude)).toBe(true);
        expect(event.title).toBeTruthy();
        expect(event.description).toBeTruthy();
        expect(event.region).toBeTruthy();
        regions.add(event.region);
        expect(event.sources?.length).toBeGreaterThan(0);

        const media = getEventMedia(event);
        expect(media).toBeDefined();
        expect(media.imageUrl).toBeTruthy();
        expect(media.imageUrl).toMatch(/^https:\/\//);
      });

      expect(regions.size).toBeGreaterThanOrEqual(6);
      expect(regions.has("Европа")).toBe(true);
      expect(regions.has("Азия")).toBe(true);
      expect(regions.has("Северная Америка")).toBe(true);
      expect(regions.has("Южная Америка")).toBe(true);
      expect(regions.has("Африка")).toBe(true);
    });
  });
});

