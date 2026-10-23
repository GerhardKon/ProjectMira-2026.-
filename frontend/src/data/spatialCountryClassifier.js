/**
 * Spatial Country Classifier for MIRA Historical Atlas.
 * Resolves clicked geographic coordinates [longitude, latitude] into
 * canonical historical and modern country definitions.
 *
 * Prevents imperial/umbrella polities (e.g., British Empire, French Africa)
 * from overriding local territorial identities (e.g., Egypt, India, Algeria).
 */

export const COUNTRY_SPATIAL_DEFINITIONS = [
  // --- North Africa & Middle East ---
  {
    key: "egypt",
    nameRu: "Египет",
    nameEn: "Egypt",
    bbox: [24.5, 21.9, 36.9, 31.9],
    priority: 10,
    historicalContext: {
      britishOccupation: {
        fromYear: 1882,
        toYear: 1922,
        titleRu: "Египет (Хедиват под британским управлением)",
        subtitle: "Khedivate of Egypt · Британская администрация (1882–1922 гг.)",
        historicalRole:
          "В период с 1882 по 1922 год Египет находился под фактическим военным и административным контролем Британской империи (эпоха генерального консула лорда Кромера) при формальном сохранении власти династии Мухаммеда Али (Хедиват). В эти годы велось бурное строительство на Ниле (старая Асуанская плотина) и развернулась модернизация транспортной системы Суэцкого канала.",
        rulers: ["Аббас II Хильми (хедив)", "Тауфик-паша", "Лорд Кромер (британский представитель)", "Мухаммед Али"],
      },
      ottomanPeriod: {
        fromYear: 1517,
        toYear: 1867,
        titleRu: "Египет (Османский эялет / Пашалык)",
        subtitle: "Eyalet-i Mısır · Османское наместничество",
        historicalRole:
          "С завоевания султаном Селимом I в 1517 году Египет являлся важнейшей житницей Османской империи. В начале XIX века паша Мухаммед Али провёл масштабную индустриальную модернизацию, превратив Египет в фактически независимое государство.",
        rulers: ["Мухаммед Али Паша", "Селим I", "Ибрагим-паша"],
      },
    },
  },
  {
    key: "sudan",
    nameRu: "Судан",
    nameEn: "Sudan",
    bbox: [21.8, 8.7, 38.6, 22.0],
    priority: 9,
  },
  {
    key: "algeria",
    nameRu: "Алжир",
    nameEn: "Algeria",
    bbox: [-8.7, 19.0, 12.0, 37.2],
    priority: 10,
    historicalContext: {
      frenchColonial: {
        fromYear: 1830,
        toYear: 1962,
        titleRu: "Алжир (Французский Алжир)",
        subtitle: "Algérie française · Французская колониальная эпоха (1830–1962 гг.)",
        historicalRole:
          "С завоевания в 1830 году Алжир имел статус заморских департаментов Франции. Борьба под предводительством эмира Абд аль-Кадира и победа в Войне за независимость (1954–1962 гг.) привели к освобождению страны.",
        rulers: ["Эмир Абд аль-Кадир", "Ахмед Бен Белла", "Хуари Бумедьен"],
      },
    },
  },
  {
    key: "morocco",
    nameRu: "Марокко",
    nameEn: "Morocco",
    bbox: [-13.2, 27.6, -1.0, 36.0],
    priority: 9,
  },
  {
    key: "tunisia",
    nameRu: "Тунис",
    nameEn: "Tunisia",
    bbox: [7.5, 30.2, 11.6, 37.6],
    priority: 9,
  },
  {
    key: "libya",
    nameRu: "Ливия",
    nameEn: "Libya",
    bbox: [9.4, 19.5, 25.0, 33.2],
    priority: 9,
  },
  {
    key: "saudi_arabia",
    nameRu: "Саудовская Аравия",
    nameEn: "Saudi Arabia",
    bbox: [34.5, 16.3, 55.7, 32.2],
    priority: 8,
  },
  {
    key: "syria",
    nameRu: "Сирия",
    nameEn: "Syria",
    bbox: [35.6, 32.3, 42.4, 37.4],
    priority: 9,
  },
  {
    key: "iraq",
    nameRu: "Ирак",
    nameEn: "Iraq",
    bbox: [38.8, 29.0, 48.6, 37.4],
    priority: 9,
  },
  {
    key: "iran",
    nameRu: "Иран",
    nameEn: "Iran",
    bbox: [44.0, 25.0, 63.4, 39.8],
    priority: 9,
  },
  {
    key: "turkey",
    nameRu: "Турция",
    nameEn: "Turkey",
    bbox: [25.6, 35.8, 44.8, 42.1],
    priority: 9,
  },

  // --- Sub-Saharan Africa ---
  {
    key: "ethiopia",
    nameRu: "Эфиопия",
    nameEn: "Ethiopia",
    bbox: [33.0, 3.4, 48.0, 14.9],
    priority: 9,
  },
  {
    key: "nigeria",
    nameRu: "Нигерия",
    nameEn: "Nigeria",
    bbox: [2.7, 4.2, 14.7, 13.9],
    priority: 8,
  },
  {
    key: "south_africa",
    nameRu: "ЮАР",
    nameEn: "South Africa",
    bbox: [16.4, -34.9, 32.9, -22.1],
    priority: 9,
  },
  {
    key: "kenya",
    nameRu: "Кения",
    nameEn: "Kenya",
    bbox: [33.9, -4.7, 41.9, 5.5],
    priority: 8,
  },

  // --- Europe & Mediterranean ---
  {
    key: "united_kingdom",
    nameRu: "Великобритания",
    nameEn: "United Kingdom",
    // Strictly the British Isles (England, Scotland, Wales, Ireland/Northern Ireland)
    bbox: [-10.6, 49.8, 1.8, 60.9],
    priority: 10,
    isImperialMetropole: true,
  },
  {
    key: "france",
    nameRu: "Франция",
    nameEn: "France",
    // Metropolitan France
    bbox: [-5.1, 42.3, 9.6, 51.1],
    priority: 10,
    isImperialMetropole: true,
  },
  {
    key: "spain",
    nameRu: "Испания",
    nameEn: "Spain",
    bbox: [-9.4, 36.0, 4.4, 43.8],
    priority: 9,
    isImperialMetropole: true,
    filter: (lng, lat) => {
      // East of 0° longitude (Algiers meridian), Spanish territories are north of 38.5°N
      if (lng > 0 && lat < 38.5) return false;
      return true;
    },
  },
  {
    key: "portugal",
    nameRu: "Португалия",
    nameEn: "Portugal",
    bbox: [-9.6, 36.9, -6.1, 42.2],
    priority: 10,
  },
  {
    key: "italy",
    nameRu: "Италия",
    nameEn: "Italy",
    bbox: [6.6, 36.6, 18.6, 47.1],
    priority: 9,
  },
  {
    key: "germany",
    nameRu: "Германия",
    nameEn: "Germany",
    bbox: [5.8, 47.2, 15.1, 55.1],
    priority: 9,
  },
  {
    key: "greece",
    nameRu: "Греция",
    nameEn: "Greece",
    bbox: [19.3, 34.8, 29.7, 41.8],
    priority: 9,
  },
  {
    key: "poland",
    nameRu: "Польша",
    nameEn: "Poland",
    bbox: [14.1, 49.0, 24.2, 54.9],
    priority: 9,
  },
  {
    key: "ukraine",
    nameRu: "Украина",
    nameEn: "Ukraine",
    bbox: [22.1, 44.3, 40.2, 52.4],
    priority: 9,
  },
  {
    key: "sweden",
    nameRu: "Швеция",
    nameEn: "Sweden",
    bbox: [11.0, 55.3, 24.2, 69.1],
    priority: 9,
  },
  {
    key: "norway",
    nameRu: "Норвегия",
    nameEn: "Norway",
    bbox: [4.5, 57.9, 31.1, 71.2],
    priority: 9,
  },
  {
    key: "netherlands",
    nameRu: "Нидерланды",
    nameEn: "Netherlands",
    bbox: [3.3, 50.7, 7.2, 53.6],
    priority: 10,
  },
  {
    key: "russia",
    nameRu: "Россия",
    nameEn: "Russia",
    bbox: [27.0, 41.2, 180.0, 82.0],
    priority: 5,
    historicalContext: {
      kievanRus: {
        fromYear: 862,
        toYear: 1240,
        titleRu: "Древняя Русь (Рюриковичи)",
        subtitle: "Эпоха становления государственности (862–1240 гг.)",
        historicalRole:
          "Период формирования древнерусской государственности от призвания Рюрика (862 г.) и объединения Новгорода с Киевом Олегом (882 г.) до Крещения Руси князем Владимиром (988 г.) и составления «Русской Правды» Ярославом Мудрым.",
        rulers: ["Рюрик", "Олег Вещий", "Владимир I Святой", "Ярослав Мудрый", "Владимир Мономах"],
      },
      moscowTsardom: {
        fromYear: 1240,
        toYear: 1721,
        titleRu: "Русское государство (Московское царство)",
        subtitle: "От объединения земель вокруг Москвы до Северной войны (1240–1721 гг.)",
        historicalRole:
          "Свержение ордынского ига на Угре (1480 г.) при Иване III, венчание Ивана IV Грозного на царство (1547 г.), присоединение Казани, Астрахани и Сибири, преодоление Смуты ополчением Минина и Пожарского (1612 г.) и основание династии Романовых.",
        rulers: ["Александр Невский", "Иван I Калита", "Дмитрий Донской", "Иван III Великий", "Иван IV Грозный", "Михаил Романов", "Алексей Михайлович"],
      },
      russianEmpire: {
        fromYear: 1721,
        toYear: 1917,
        titleRu: "Российская империя",
        subtitle: "Эпоха великих модернизаций, триумфов и реформ (1721–1917 гг.)",
        historicalRole:
          "Провозглашение империи Петром I после победы в Северной войне (1721 г.), основание Санкт-Петербурга и Академии наук, золотой век Екатерины II, победа над Наполеоном в 1812 году, отмена крепостного права (1861 г.) и Великие реформы Александра II, сооружение Транссиба.",
        rulers: ["Пётр I Великий", "Екатерина II Великая", "Александр I", "Николай I", "Александр II Освободитель", "Александр III", "Николай II"],
      },
      sovietUnion: {
        fromYear: 1917,
        toYear: 1991,
        titleRu: "Советский Союз (СССР / РСФСР)",
        subtitle: "Эпоха индустриализации, Великой Победы и покорения космоса (1917–1991 гг.)",
        historicalRole:
          "Образование СССР (1922 г.), масштабная индустриализация первых пятилеток, всенародный подвиг и разгром фашизма в Великой Отечественной войне (1941–1945 гг.), запуск Спутника-1 (1957 г.) и первый полет Юрия Гагарина в космос (1961 г.).",
        rulers: ["В. И. Ленин", "И. В. Сталин", "Н. С. Хрущёв", "Л. И. Брежнев", "М. С. Горбачёв"],
      },
      modernRussia: {
        fromYear: 1991,
        toYear: 2026,
        titleRu: "Российская Федерация",
        subtitle: "Современная Россия (с 1991 г.)",
        historicalRole:
          "Принятие Конституции РФ (1993 г.), создание космической станции МКС, развитие космодрома Восточный, Олимпийские игры в Сочи 2014 г. и укрепление технологического и государственного суверенитета.",
        rulers: ["Б. Н. Ельцин", "В. В. Путин", "Д. А. Медведев"],
      },
    },
  },

  // --- Asia ---
  {
    key: "india",
    nameRu: "Индия",
    nameEn: "India",
    bbox: [68.1, 8.0, 89.9, 35.5],
    priority: 9,
    historicalContext: {
      britishRaj: {
        fromYear: 1858,
        toYear: 1947,
        titleRu: "Индия (Британский Радж)",
        subtitle: "British Raj · Имперское правление (1858–1947 гг.)",
        historicalRole:
          "Эпоха прямого управления Британской короной Индостанским субконтинентом после восстания сипаев 1857 г. Период масштабного строительства железных дорог, развития университетов и зарождения национально-освободительного движения во главе с Махатмой Ганди.",
        rulers: ["Виктория (императрица Индии)", "Вице-король Керзон", "Махатма Ганди", "Джавахарлал Неру"],
      },
    },
  },
  {
    key: "pakistan",
    nameRu: "Пакистан",
    nameEn: "Pakistan",
    bbox: [60.8, 23.6, 75.4, 37.1],
    priority: 9,
  },
  {
    key: "china",
    nameRu: "Китай",
    nameEn: "China",
    bbox: [73.5, 18.1, 135.1, 53.6],
    priority: 8,
  },
  {
    key: "japan",
    nameRu: "Япония",
    nameEn: "Japan",
    bbox: [129.5, 31.0, 145.9, 45.6],
    priority: 10,
  },
  {
    key: "afghanistan",
    nameRu: "Афганистан",
    nameEn: "Afghanistan",
    bbox: [60.5, 29.3, 74.9, 38.5],
    priority: 9,
  },
  {
    key: "kazakhstan",
    nameRu: "Казахстан",
    nameEn: "Kazakhstan",
    bbox: [46.5, 40.5, 87.3, 55.4],
    priority: 8,
  },
  {
    key: "uzbekistan",
    nameRu: "Узбекистан",
    nameEn: "Uzbekistan",
    bbox: [56.0, 37.1, 73.1, 45.6],
    priority: 9,
  },
  {
    key: "indonesia",
    nameRu: "Индонезия",
    nameEn: "Indonesia",
    bbox: [95.0, -11.0, 141.0, 6.0],
    priority: 8,
  },
  {
    key: "vietnam",
    nameRu: "Вьетнам",
    nameEn: "Vietnam",
    bbox: [102.1, 8.5, 109.5, 23.4],
    priority: 9,
  },
  {
    key: "thailand",
    nameRu: "Таиланд",
    nameEn: "Thailand",
    bbox: [97.3, 5.6, 105.6, 20.5],
    priority: 9,
  },

  // --- Americas & Oceania ---
  {
    key: "usa",
    nameRu: "США",
    nameEn: "United States",
    bbox: [-125.0, 24.5, -66.9, 49.4],
    priority: 8,
  },
  {
    key: "canada",
    nameRu: "Канада",
    nameEn: "Canada",
    bbox: [-141.0, 41.7, -52.6, 83.2],
    priority: 8,
  },
  {
    key: "mexico",
    nameRu: "Мексика",
    nameEn: "Mexico",
    bbox: [-117.2, 14.5, -86.7, 32.8],
    priority: 9,
  },
  {
    key: "brazil",
    nameRu: "Бразилия",
    nameEn: "Brazil",
    bbox: [-73.9, -33.8, -34.8, 5.3],
    priority: 8,
  },
  {
    key: "argentina",
    nameRu: "Аргентина",
    nameEn: "Argentina",
    bbox: [-73.6, -55.1, -53.6, -21.8],
    priority: 8,
  },
  {
    key: "australia",
    nameRu: "Австралия",
    nameEn: "Australia",
    bbox: [112.9, -43.7, 153.7, -10.6],
    priority: 9,
  },
];

/**
 * Resolves spatial coordinates [lng, lat] to a country definition.
 * Returns null if no country matches or coordinates are invalid.
 */
export function resolveCountryFromCoordinates(lng, lat) {
  const longitude = Number(lng);
  const latitude = Number(lat);
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;

  // Search by bounding box, sorting by priority (higher priority matches first)
  const matches = COUNTRY_SPATIAL_DEFINITIONS.filter((def) => {
    const [minX, minY, maxX, maxY] = def.bbox;
    if (!(longitude >= minX && longitude <= maxX && latitude >= minY && latitude <= maxY)) {
      return false;
    }
    if (typeof def.filter === "function" && !def.filter(longitude, latitude)) {
      return false;
    }
    return true;
  });

  if (matches.length === 0) return null;

  // If multiple bounding boxes overlap, pick the one with highest priority and smallest area
  matches.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    const areaA = (a.bbox[2] - a.bbox[0]) * (a.bbox[3] - a.bbox[1]);
    const areaB = (b.bbox[2] - b.bbox[0]) * (b.bbox[3] - b.bbox[1]);
    return areaA - areaB;
  });

  return matches[0];
}

/**
 * Detects whether a polity represents an empire or colonial umbrella holding
 * that spans multiple continents/countries rather than a single nation's heartland.
 */
export function isImperialColonialHolding(polityName = "", seshatId = "") {
  const name = String(polityName).toLowerCase().trim();
  const seshat = String(seshatId).toLowerCase().trim();

  // British overseas holdings
  if (
    /british africa|british colonial|british raj|british north america|british empire|\(british empire\)/i.test(name) ||
    (seshat.startsWith("gb_british_emp") && !/kingdom of great britain/i.test(name))
  ) {
    return true;
  }

  // French overseas holdings
  if (
    /french africa|french colonial|french indochina|\(second french empire\)/i.test(name)
  ) {
    return true;
  }

  // German / Italian / Spanish overseas holdings
  if (
    /german africa|german east africa|german south west africa|italian africa|spanish empire|\(spanish empire\)/i.test(name)
  ) {
    return true;
  }

  // General umbrella marker in Cliopatria (e.g., "(British Empire)", "(Ottoman Empire)")
  if (name.startsWith("(") && name.endsWith(")") && /empire/i.test(name)) {
    return true;
  }

  return false;
}
