// Spatial classifier for world continents and historical macro-regions
export function getMacroRegionForCoordinates(longitude, latitude) {
  const lng = Number(longitude);
  const lat = Number(latitude);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
    return { continent: "Неизвестно", regionId: "unknown", regionName: "Неизвестный регион" };
  }

  // 1. Antarctica
  if (lat <= -60) {
    return {
      continent: "Антарктида",
      continentCode: "AQ",
      regionId: "antarctica",
      regionName: "Антарктида",
      subRegion: "Ледяной континент",
    };
  }

  // 2. Greenland
  if (lat >= 58 && lat <= 84.5 && lng >= -75 && lng <= -10) {
    return {
      continent: "Северная Америка",
      continentCode: "NA",
      regionId: "greenland",
      regionName: "Гренландия (Калааллит Нунаат)",
      subRegion: "Арктический остров",
    };
  }

  // 3. Australia & New Zealand
  if (lat >= -45 && lat <= -10 && lng >= 110 && lng <= 155) {
    return {
      continent: "Австралия и Океания",
      continentCode: "OC",
      regionId: "australia",
      regionName: "Континентальная Австралия",
      subRegion: "Австралия (Сахул)",
    };
  }
  if (lat >= -48 && lat <= -33 && lng >= 165 && lng <= 179) {
    return {
      continent: "Австралия и Океания",
      continentCode: "OC",
      regionId: "oceania-polynesia",
      regionName: "Новая Зеландия (Аотеароа)",
      subRegion: "Полинезия",
    };
  }

  // 4. Pacific / Oceania (Polynesia, Micronesia, Melanesia, Hawaii, Easter Island)
  if (((lng >= 140 || lng <= -130) && lat >= -30 && lat <= 30) ||
      (lng >= -130 && lng <= -85 && lat >= -35 && lat <= 0)) {
    return {
      continent: "Австралия и Океания",
      continentCode: "OC",
      regionId: "oceania-polynesia",
      regionName: "Острова Тихого океана (Полинезия и Меланезия)",
      subRegion: "Океания",
    };
  }

  // 5. Mesoamerica
  if (lat >= 13 && lat <= 23 && lng >= -105 && lng <= -83) {
    return {
      continent: "Северная Америка",
      continentCode: "NA",
      regionId: "mesoamerica",
      regionName: "Мезоамерика",
      subRegion: "Центральная Америка (Майя, Ольмеки, Ацтеки)",
    };
  }

  // 6. North America
  if (lat >= 15 && lat <= 84 && lng >= -170 && lng <= -50) {
    if (lat >= 55) {
      return {
        continent: "Северная Америка",
        continentCode: "NA",
        regionId: "north-america-arctic",
        regionName: "Северная Америка · Арктика и Субарктика",
        subRegion: "Канадский щит и тундра",
      };
    }
    if (lat >= 28 && lat <= 43 && lng >= -125 && lng <= -103) {
      return {
        continent: "Северная Америка",
        continentCode: "NA",
        regionId: "north-america-southwest",
        regionName: "Северная Америка · Юго-Запад",
        subRegion: "Культуры Пуэбло (Анасази, Хохокам)",
      };
    }
    if (lng < -96) {
      return {
        continent: "Северная Америка",
        continentCode: "NA",
        regionId: "north-america-plains",
        regionName: "Северная Америка · Великие равнины и Северо-Запад",
        subRegion: "Равнины и Тихоокеанский Северо-Запад",
      };
    }
    return {
      continent: "Северная Америка",
      continentCode: "NA",
      regionId: "north-america-woodland",
      regionName: "Северная Америка · Лесная зона (Вудленд)",
      subRegion: "Бассейн Миссисипи и Огайо (Хоупвелл, Кахокия)",
    };
  }

  // 7. South America
  if (lat < 13 && lat >= -56 && lng >= -82 && lng <= -34) {
    if (lng <= -68) {
      return {
        continent: "Южная Америка",
        continentCode: "SA",
        regionId: "south-america-andes",
        regionName: "Южная Америка · Анды и Тихоокеанское побережье",
        subRegion: "Центральные и Северные Анды (Инки, Моче, Чавин)",
      };
    }
    if (lat < -20) {
      return {
        continent: "Южная Америка",
        continentCode: "SA",
        regionId: "south-america-cone",
        regionName: "Южная Америка · Пампа и Патагония",
        subRegion: "Южный конус",
      };
    }
    return {
      continent: "Южная Америка",
      continentCode: "SA",
      regionId: "south-america-amazon",
      regionName: "Южная Америка · Бассейн Амазонки и Ориноко",
      subRegion: "Тропические леса и Бразильское плоскогорье",
    };
  }

  // 8. Africa
  if (lat >= -35 && lat <= 38 && lng >= -18 && lng <= 52) {
    if (lat >= 20) {
      return {
        continent: "Африка",
        continentCode: "AF",
        regionId: "africa-north",
        regionName: "Северная Африка и Сахара",
        subRegion: "Магриб и Сахара",
      };
    }
    if (lat >= 4 && lng <= 16) {
      return {
        continent: "Африка",
        continentCode: "AF",
        regionId: "africa-sahel-west",
        regionName: "Западная Африка и Сахель",
        subRegion: "Бассейн Нигера (Нок, Мали, Сонгай)",
      };
    }
    if (lat >= -5 && lng > 16) {
      return {
        continent: "Африка",
        continentCode: "AF",
        regionId: "africa-horn-east",
        regionName: "Восточная Африка и Африканский Рог",
        subRegion: "Аксум, Эфиопия и побережье Суахили",
      };
    }
    return {
      continent: "Африка",
      continentCode: "AF",
      regionId: "africa-south",
      regionName: "Южная и Центральная Африка",
      subRegion: "Великий Зимбабве и бассейн Конго",
    };
  }

  // 9. Siberia & North Eurasia
  if (lat >= 52 && lng >= 55 && lng <= 180) {
    if (lng < 90) {
      return {
        continent: "Евразия",
        continentCode: "EU-AS",
        regionId: "eurasia-siberia-west",
        regionName: "Северная Евразия · Урал и Западная Сибирь",
        subRegion: "Таежная и лесостепная зона",
      };
    }
    return {
      continent: "Евразия",
      continentCode: "EU-AS",
      regionId: "eurasia-siberia-east",
      regionName: "Северная Евразия · Сибирь и Алтай",
      subRegion: "Минусинская котловина, Алтай, Прибайкалье (Пазырык, Таштык)",
    };
  }

  // 10. Central Asian Steppe
  if (lat >= 40 && lat < 52 && lng >= 45 && lng <= 100) {
    return {
      continent: "Евразия",
      continentCode: "EU-AS",
      regionId: "eurasia-steppe",
      regionName: "Великая Степь и Центральная Азия",
      subRegion: "Кочевые союзы (Скифы, Хунну, Тюрки)",
    };
  }

  // 11. South Asia (India)
  if (lat >= 6 && lat < 36 && lng >= 65 && lng <= 95) {
    return {
      continent: "Азия",
      continentCode: "AS",
      regionId: "asia-south",
      regionName: "Южная Азия (Индостан)",
      subRegion: "Индо-Гангская равнина и Декан",
    };
  }

  // 12. East Asia (China, Korea, Japan)
  if (lat >= 18 && lat < 50 && lng >= 100 && lng <= 145) {
    return {
      continent: "Азия",
      continentCode: "AS",
      regionId: "asia-east",
      regionName: "Восточная Азия",
      subRegion: "Китай, Корейский полуостров, Японский архипелаг",
    };
  }

  // 13. Southeast Asia
  if (lat >= -11 && lat < 22 && lng >= 95 && lng <= 142) {
    return {
      continent: "Азия",
      continentCode: "AS",
      regionId: "asia-southeast",
      regionName: "Юго-Восточная Азия и Нусантара",
      subRegion: "Индокитай и Малайский архипелаг",
    };
  }

  // 14. Middle East
  if (lat >= 12 && lat < 42 && lng >= 32 && lng <= 65) {
    return {
      continent: "Азия",
      continentCode: "AS",
      regionId: "middle-east",
      regionName: "Ближний Восток",
      subRegion: "Плодородный полумесяц и Аравия",
    };
  }

  // 15. Europe
  if (lat >= 35 && lat <= 72 && lng >= -10 && lng <= 55) {
    return {
      continent: "Европа",
      continentCode: "EU",
      regionId: "europe",
      regionName: "Европа",
      subRegion: "Европейский континент",
    };
  }

  return {
    continent: "Мировой регион",
    continentCode: "GLOBAL",
    regionId: "general",
    regionName: "Регион без политических границ в выборке",
    subRegion: "Суша",
  };
}
