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
});
