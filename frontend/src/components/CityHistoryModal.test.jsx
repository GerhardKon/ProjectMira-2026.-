import React from "react";
import { renderToString } from "react-dom/server";
import CityHistoryModal from "./CityHistoryModal";
import { getCityById, HISTORICAL_CITIES } from "../data/historicalCitiesData";

describe("CityHistoryModal component", () => {
  const romeCity = getCityById("rome");
  const petraCity = getCityById("petra");

  test("returns empty string when isOpen is false", () => {
    const html = renderToString(
      <CityHistoryModal city={romeCity} isOpen={false} onClose={() => {}} />
    );
    expect(html).toBe("");
  });

  test("returns empty string when city is null", () => {
    const html = renderToString(
      <CityHistoryModal city={null} isOpen={true} onClose={() => {}} />
    );
    expect(html).toBe("");
  });

  test("renders city name, latin name, country, and etymology for Rome", () => {
    const html = renderToString(
      <CityHistoryModal
        city={romeCity}
        isOpen={true}
        onClose={() => {}}
        onFocusCity={() => {}}
      />
    );
    expect(html).toContain("Рим");
    expect(html).toContain("Roma");
    expect(html).toContain("Италия");
    expect(html).toContain("НАУЧНАЯ ЭТИМОЛОГИЯ");
    expect(html).toContain("Лингвистический и исторический анализ");
    expect(html).toContain("Исторические имена сквозь века");
    expect(html).toContain("Главные исторические памятники");
    expect(html).toContain("Показать на глобусе");
  });

  test("renders city dossier correctly for 30 BCE - 100 CE cities like Petra", () => {
    const html = renderToString(
      <CityHistoryModal city={petraCity} isOpen={true} onClose={() => {}} />
    );
    expect(html).toContain("Петра");
    expect(html).toContain("Иордания");
    expect(html).toContain("Набатейское царство");
    expect(html).toContain("30 до н. э. — 100 н. э.");
  });

  test("renders all historical cities without runtime errors", () => {
    HISTORICAL_CITIES.forEach((city) => {
      const html = renderToString(
        <CityHistoryModal city={city} isOpen={true} onClose={() => {}} />
      );
      expect(html).toContain(city.name);
      expect(html).toContain(city.country);
    });
  });

  test("does not render 'Показать на глобусе' button when onFocusCity is not provided", () => {
    const html = renderToString(
      <CityHistoryModal city={romeCity} isOpen={true} onClose={() => {}} />
    );
    expect(html).not.toContain("Показать на глобусе");
  });
});

describe("animateCamera coordinate safety", () => {
  let mockMap;

  beforeEach(() => {
    mockMap = {
      stop: jest.fn(),
      flyTo: jest.fn(),
      jumpTo: jest.fn(),
    };
  });

  test("rejects NaN coordinates and prevents Invalid LngLat (NaN, NaN) crash", () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    expect(() => {
      // Direct require to test the hook implementation
      const { animateCamera } = require("../hooks/useMapCamera");
      animateCamera(mockMap, { center: [NaN, NaN], zoom: 10 });
    }).not.toThrow();

    expect(mockMap.flyTo).not.toHaveBeenCalled();
    expect(mockMap.jumpTo).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  test("rejects [undefined, undefined] coordinates without throwing", () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    const { animateCamera } = require("../hooks/useMapCamera");
    animateCamera(mockMap, { center: [undefined, undefined], zoom: 10 });

    expect(mockMap.flyTo).not.toHaveBeenCalled();
    expect(mockMap.jumpTo).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  test("invokes flyTo when coordinates are valid finite numbers", () => {
    const { animateCamera } = require("../hooks/useMapCamera");
    animateCamera(mockMap, { center: [12.4964, 41.9028], zoom: 11.2 });

    expect(mockMap.stop).toHaveBeenCalled();
    expect(mockMap.flyTo).toHaveBeenCalledWith(
      expect.objectContaining({
        center: [12.4964, 41.9028],
        zoom: 11.2,
      })
    );
  });
});
