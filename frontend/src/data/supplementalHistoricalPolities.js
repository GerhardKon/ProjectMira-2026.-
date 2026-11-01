/**
 * Supplemental Historical Polities for MIRA Atlas.
 *
 * Provides accurate historical vector polygons and properties for major world civilizations
 * across Africa, the Americas, and Central/East Asia that were omitted or incomplete in
 * the base Cliopatria shard dataset (e.g. at 525 CE and other pivotal historical epochs).
 */

export const SUPPLEMENTAL_POLITIES = [
  // =========================================================================
  // 1. АФРИКА (AFRICA)
  // =========================================================================
  {
    id: "poly-aksum",
    key: "aksum",
    name: "Аксумское царство",
    nameEn: "Aksumite Empire",
    startYear: -100,
    endYear: 940,
    color: "#d97706",
    region: "Восточная Африка и Южная Аравия",
    capital: "Аксум (Aksum)",
    coordinates: [38.7, 14.1],
    // Ethiopia, Eritrea, Red Sea coast, and Yemen (conquered under King Kaleb in 520s CE)
    polygon: [
      [35.0, 12.0],
      [36.0, 16.5],
      [39.0, 18.0],
      [42.5, 16.5],
      [44.5, 15.5],
      [45.5, 14.0],
      [44.0, 12.5],
      [43.0, 11.5],
      [40.5, 10.0],
      [37.0, 10.0],
      [35.0, 12.0]
    ]
  },
  {
    id: "poly-nubia-makuria",
    key: "nubia",
    name: "Нубийские царства (Мукурра и Нобатия)",
    nameEn: "Kingdom of Makuria & Nobatia",
    startYear: 350,
    endYear: 1500,
    color: "#ea580c",
    region: "Долина Нила · Нубия (Судан)",
    capital: "Донгола (Dongola) / Фарас (Faras)",
    coordinates: [31.5, 18.5],
    polygon: [
      [30.0, 23.5],
      [33.0, 23.5],
      [34.0, 19.5],
      [34.5, 16.0],
      [32.0, 14.5],
      [30.5, 16.0],
      [29.5, 19.0],
      [30.0, 23.5]
    ]
  },
  {
    id: "poly-garamantes",
    key: "garamantes",
    name: "Царство Гарамантов",
    nameEn: "Kingdom of the Garamantes",
    startYear: -500,
    endYear: 700,
    color: "#ca8a04",
    region: "Центральная Сахара · Феццан",
    capital: "Гарама (Garama / Germa)",
    coordinates: [13.0, 26.5],
    polygon: [
      [9.5, 28.5],
      [15.5, 28.5],
      [16.5, 25.0],
      [13.0, 24.0],
      [9.0, 25.5],
      [9.5, 28.5]
    ]
  },
  {
    id: "poly-ghana-wagadou",
    key: "ghana_wagadou",
    name: "Империя Гана (Вагаду)",
    nameEn: "Ghana (Wagadou) Empire",
    startYear: 300,
    endYear: 1240,
    color: "#b45309",
    region: "Западный Сахель · Мавритания и Мали",
    capital: "Кумби-Сале (Koumbi Saleh)",
    coordinates: [-8.0, 15.5],
    polygon: [
      [-12.5, 17.5],
      [-5.5, 17.5],
      [-4.5, 14.0],
      [-7.5, 12.5],
      [-12.0, 13.5],
      [-12.5, 17.5]
    ]
  },
  {
    id: "poly-mali",
    key: "mali_empire",
    name: "Империя Мали",
    nameEn: "Mali Empire",
    startYear: 1230,
    endYear: 1670,
    color: "#f59e0b",
    region: "Западная Африка · Бассейн Нигера",
    capital: "Ниани (Niani) / Тимбукту",
    coordinates: [-5.0, 14.0],
    polygon: [
      [-16.0, 16.0],
      [-1.0, 18.0],
      [1.0, 15.0],
      [-3.0, 11.0],
      [-10.0, 9.5],
      [-15.0, 11.5],
      [-16.0, 16.0]
    ]
  },
  {
    id: "poly-songhai",
    key: "songhai_empire",
    name: "Империя Сонгай",
    nameEn: "Songhai Empire",
    startYear: 1464,
    endYear: 1591,
    color: "#d97706",
    region: "Сахель и излучина Нигера",
    capital: "Гао (Gao)",
    coordinates: [0.0, 16.0],
    polygon: [
      [-10.0, 19.0],
      [4.0, 19.5],
      [5.5, 14.0],
      [-1.0, 12.0],
      [-7.0, 13.0],
      [-10.0, 19.0]
    ]
  },
  {
    id: "poly-benin",
    key: "kingdom_of_benin",
    name: "Королевство Бенин",
    nameEn: "Kingdom of Benin",
    startYear: 1180,
    endYear: 1897,
    color: "#9a3412",
    region: "Гвинейское побережье · Нигерия",
    capital: "Бенин-Сити (Edo)",
    coordinates: [5.6, 6.3],
    polygon: [
      [4.5, 7.5],
      [7.0, 7.5],
      [7.2, 5.0],
      [4.8, 5.2],
      [4.5, 7.5]
    ]
  },
  {
    id: "poly-kongo",
    key: "kingdom_of_kongo",
    name: "Королевство Конго",
    nameEn: "Kingdom of Kongo",
    startYear: 1390,
    endYear: 1914,
    color: "#2563eb",
    region: "Центральная Африка · Низовья Конго",
    capital: "Мбанза-Конго (M'banza-Kongo)",
    coordinates: [14.2, -6.1],
    polygon: [
      [11.5, -4.0],
      [16.5, -4.5],
      [17.5, -8.5],
      [13.0, -9.0],
      [11.5, -4.0]
    ]
  },
  {
    id: "poly-great-zimbabwe",
    key: "great_zimbabwe",
    name: "Великое Зимбабве (Мономотапа)",
    nameEn: "Great Zimbabwe / Mutapa",
    startYear: 1100,
    endYear: 1760,
    color: "#a16207",
    region: "Южная Африка · Плато Зимбабве",
    capital: "Великое Зимбабве (Masvingo)",
    coordinates: [30.9, -20.3],
    polygon: [
      [27.5, -17.0],
      [33.5, -16.5],
      [34.0, -21.5],
      [29.0, -22.5],
      [27.5, -17.0]
    ]
  },
  {
    id: "poly-kilwa",
    key: "kilwa_sultanate",
    name: "Султанат Кильва и города Суахили",
    nameEn: "Kilwa Sultanate & Swahili Coast",
    startYear: 950,
    endYear: 1513,
    color: "#0891b2",
    region: "Восточноафриканское побережье",
    capital: "Кильва-Кисивани (Kilwa Kisiwani)",
    coordinates: [39.5, -8.9],
    polygon: [
      [39.0, -2.0],
      [41.5, -2.5],
      [40.8, -12.5],
      [38.5, -12.0],
      [38.2, -6.0],
      [39.0, -2.0]
    ]
  },

  // =========================================================================
  // 2. АМЕРИКА (THE AMERICAS)
  // =========================================================================
  {
    id: "poly-maya-classic",
    key: "classic_maya",
    name: "Города-государства Майя",
    nameEn: "Classic Maya Realm",
    startYear: 250,
    endYear: 900,
    color: "#059669",
    region: "Мезоамерика · Юкатан и Петен",
    capital: "Тикаль (Tikal), Калакмуль, Паленке, Копан",
    coordinates: [-89.6, 17.2],
    polygon: [
      [-92.5, 19.5],
      [-87.0, 21.5],
      [-86.5, 17.5],
      [-88.5, 14.5],
      [-91.5, 14.5],
      [-93.0, 17.0],
      [-92.5, 19.5]
    ]
  },
  {
    id: "poly-teotihuacan",
    key: "teotihuacan",
    name: "Теотиуакан",
    nameEn: "Teotihuacan",
    startYear: -100,
    endYear: 650,
    color: "#dc2626",
    region: "Мезоамерика · Мексиканское нагорье",
    capital: "Теотиуакан (Teotihuacan)",
    coordinates: [-98.8, 19.7],
    polygon: [
      [-100.5, 20.8],
      [-97.5, 20.5],
      [-97.8, 18.5],
      [-100.2, 18.8],
      [-100.5, 20.8]
    ]
  },
  {
    id: "poly-moche",
    key: "moche_culture",
    name: "Культура Моче (Мочика)",
    nameEn: "Moche Civilization",
    startYear: 100,
    endYear: 750,
    color: "#e11d48",
    region: "Анды · Северное побережье Перу",
    capital: "Уака-дель-Соль (Трухильо)",
    coordinates: [-79.0, -8.1],
    polygon: [
      [-80.5, -5.5],
      [-78.5, -6.5],
      [-77.5, -9.5],
      [-78.8, -10.0],
      [-80.5, -5.5]
    ]
  },
  {
    id: "poly-tiwanaku",
    key: "tiwanaku_state",
    name: "Государство Тиуанако",
    nameEn: "Tiwanaku Empire",
    startYear: 300,
    endYear: 1000,
    color: "#0284c7",
    region: "Анды · Альтиплано и озеро Титикака",
    capital: "Тиуанако (Tiwanaku)",
    coordinates: [-68.7, -16.5],
    polygon: [
      [-71.5, -14.5],
      [-67.0, -15.5],
      [-66.5, -19.0],
      [-70.5, -19.5],
      [-71.5, -14.5]
    ]
  },
  {
    id: "poly-wari",
    key: "wari_empire",
    name: "Империя Уари",
    nameEn: "Wari Empire",
    startYear: 600,
    endYear: 1000,
    color: "#7e22ce",
    region: "Центральные Анды · Перу",
    capital: "Уари (Аякучо)",
    coordinates: [-74.2, -13.1],
    polygon: [
      [-77.5, -9.0],
      [-72.0, -12.5],
      [-71.5, -15.0],
      [-75.5, -14.5],
      [-77.5, -9.0]
    ]
  },
  {
    id: "poly-chimu",
    key: "chimu_empire",
    name: "Империя Чиму (Чимор)",
    nameEn: "Chimú Empire (Chimor)",
    startYear: 900,
    endYear: 1470,
    color: "#0284c7",
    region: "Северное побережье Перу",
    capital: "Чан-Чан (Chan Chan)",
    coordinates: [-79.1, -8.1],
    polygon: [
      [-81.0, -3.5],
      [-78.0, -6.0],
      [-76.8, -11.5],
      [-78.5, -11.8],
      [-81.0, -3.5]
    ]
  },
  {
    id: "poly-inca",
    key: "inca_empire",
    name: "Империя Инков (Тауантинсуйу)",
    nameEn: "Inca Empire (Tawantinsuyu)",
    startYear: 1438,
    endYear: 1533,
    color: "#eab308",
    region: "Анды · От Колумбии до Чили",
    capital: "Куско (Cusco)",
    coordinates: [-71.9, -13.5],
    polygon: [
      [-78.5, 1.5],
      [-75.0, -6.0],
      [-68.0, -16.0],
      [-65.0, -26.0],
      [-70.5, -34.0],
      [-72.5, -30.0],
      [-77.0, -12.0],
      [-81.0, -4.5],
      [-78.5, 1.5]
    ]
  },
  {
    id: "poly-aztec",
    key: "aztec_empire",
    name: "Ацтекская империя (Тройственный союз)",
    nameEn: "Aztec Empire (Triple Alliance)",
    startYear: 1428,
    endYear: 1521,
    color: "#0f766e",
    region: "Мезоамерика · Центральная Мексика",
    capital: "Теночтитлан (Tenochtitlan)",
    coordinates: [-99.1, 19.4],
    polygon: [
      [-101.5, 20.5],
      [-96.5, 20.0],
      [-95.0, 17.0],
      [-97.5, 16.0],
      [-100.5, 17.5],
      [-101.5, 20.5]
    ]
  },
  {
    id: "poly-cahokia",
    key: "cahokia_culture",
    name: "Миссисипская культура (Кахокия)",
    nameEn: "Mississippian Culture (Cahokia)",
    startYear: 900,
    endYear: 1400,
    color: "#c2410c",
    region: "Северная Америка · Бассейн Миссисипи",
    capital: "Кахокия (Monks Mound)",
    coordinates: [-90.0, 38.6],
    polygon: [
      [-94.5, 41.5],
      [-86.0, 40.5],
      [-84.5, 34.0],
      [-91.0, 32.5],
      [-95.0, 36.5],
      [-94.5, 41.5]
    ]
  },

  // =========================================================================
  // 3. АЗИЯ И СТЕПНЫЕ КАГАНАТЫ (ASIA & STEPPES)
  // =========================================================================
  {
    id: "poly-rouran",
    key: "rouran_khaganate",
    name: "Жужаньский каганат",
    nameEn: "Rouran Khaganate",
    startYear: 330,
    endYear: 552,
    color: "#7c3aed",
    region: "Монгольские степи и Забайкалье",
    capital: "Ставка кагана в Мумочэне",
    coordinates: [105.0, 46.5],
    polygon: [
      [90.0, 50.0],
      [118.0, 51.0],
      [120.0, 42.0],
      [105.0, 40.0],
      [92.0, 42.5],
      [90.0, 50.0]
    ]
  },
  {
    id: "poly-gokturk",
    key: "gokturk_khaganate",
    name: "Тюркский каганат",
    nameEn: "First Turkic Khaganate",
    startYear: 552,
    endYear: 744,
    color: "#06b6d4",
    region: "Великая степь от Маньчжурии до Черного моря",
    capital: "Отюкен (Ötüken, долина Орхона)",
    coordinates: [95.0, 47.0],
    polygon: [
      [50.0, 47.0],
      [80.0, 53.0],
      [115.0, 52.0],
      [122.0, 44.0],
      [105.0, 41.0],
      [75.0, 39.0],
      [55.0, 40.0],
      [50.0, 47.0]
    ]
  },
  {
    id: "poly-chenla-khmer",
    key: "chenla_khmer",
    name: "Ченла и Кхмерская империя",
    nameEn: "Chenla & Khmer Empire",
    startYear: 550,
    endYear: 1431,
    color: "#0d9488",
    region: "Юго-Восточная Азия · Бассейн Меконга",
    capital: "Ишанапура / Ангкор (Яшодхарапура)",
    coordinates: [104.0, 13.0],
    polygon: [
      [101.5, 15.5],
      [107.5, 15.5],
      [108.0, 10.5],
      [104.5, 10.0],
      [102.0, 12.0],
      [101.5, 15.5]
    ]
  },
  {
    id: "poly-srivijaya",
    key: "srivijaya_empire",
    name: "Империя Шривиджая",
    nameEn: "Srivijaya Empire",
    startYear: 650,
    endYear: 1290,
    color: "#3b82f6",
    region: "Малайский архипелаг и Малаккский пролив",
    capital: "Палембанг (Суматра)",
    coordinates: [104.7, -2.9],
    polygon: [
      [97.0, 4.0],
      [103.5, 2.5],
      [107.0, -4.5],
      [104.0, -6.0],
      [101.0, -1.0],
      [97.0, 4.0]
    ]
  }
];

/**
 * Returns GeoJSON Features for supplemental polities that were active in `year`.
 *
 * @param {number|null} year
 * @returns {Array<GeoJSON.Feature>}
 */
export function getSupplementalPolitiesForYear(year) {
  if (year == null || !Number.isFinite(Number(year))) return [];
  const numYear = Number(year);

  return SUPPLEMENTAL_POLITIES
    .filter((p) => numYear >= p.startYear && numYear <= p.endYear)
    .map((p, index) => ({
      type: "Feature",
      id: 900000 + index,
      properties: {
        SeshatID: p.key,
        Name: p.name,
        NameEn: p.nameEn,
        FromYear: p.startYear,
        ToYear: p.endYear,
        Capital: p.capital,
        Region: p.region,
        __miraPolityKey: p.key,
        __miraColor: p.color,
        __isSupplemental: true
      },
      geometry: {
        type: "Polygon",
        coordinates: [p.polygon]
      }
    }));
}
