/**
 * Shared Russian label localization for MIRA map styles.
 *
 * Both the OpenFreeMap basemap (OpenMapTiles schema) and the OpenHistoricalMap style
 * render most of their `symbol` labels from `name`, `name_en` or `name:latin` properties,
 * so without localization the atlas shows English / local-script names on a Russian product.
 *
 * This module is the single source of truth for the Russian name dictionary:
 *  - country names are derived from `COUNTRY_SPATIAL_DEFINITIONS` (nameEn -> nameRu),
 *    the dictionary the atlas already used for click resolution;
 *  - historical polity names come from `RU_POLITY_NAME_MAP`, relocated from
 *    `MapLibreAtlasPrototype.historicalName` so polity labels and basemap labels agree;
 *  - hydronyms, continents, major/historical cities and physical features are curated here
 *    with the same `'English name': 'Русское имя'` convention.
 *
 * No second parallel dictionary is introduced on purpose: importers should extend
 * `DICTIONARY_TIERS` instead of adding local maps.
 */

import { COUNTRY_SPATIAL_DEFINITIONS } from './spatialCountryClassifier';

export const MAP_LABEL_LANGUAGE = 'ru';

/** Vector-tile property that already carries a native Russian name (OSM `name:ru` tag). */
export const NATIVE_RUSSIAN_NAME_KEY = 'name:ru';

/**
 * How many dictionary entries the compiled `match` expression is allowed to carry.
 * The bound is deliberate: measured against @maplibre/maplibre-gl-style-spec, a 700-key
 * expression is ~34 KB per layer and compiles in ~1.3 ms, so even the OpenHistoricalMap
 * style (52 label layers) spends well under a second on style.load.
 * `getLocalizedMatchPairs` samples the tiers round-robin, so the budget covers every name
 * class — countries, polities, seas, continents, cities and physical features — rather
 * than exhausting itself on the biggest tier. Names that fall outside it render their
 * original spelling, never a blank label.
 */
export const MAX_MATCH_KEYS = 700;

/** At most this many name properties of one layer are used for dictionary lookups. */
export const MAX_NAME_PROPERTIES = 2;

/**
 * Polity dictionary previously inlined in MapLibreAtlasPrototype.historicalName().
 * Keys are the Latin polity names as they appear in the Cliopatria / OHM `Name` properties.
 */
export const RU_POLITY_NAME_MAP = {
  'Roman Empire': 'Римская империя',
  'Roman Republic': 'Римская республика',
  'Roman Province of Britain': 'Британия (Римская провинция)',
  'Ptolemaic Kingdom': 'Птолемеевское царство',
  'Han Dynasty': 'Династия Хань',
  'Parthian Empire': 'Парфянская держава',
  'Byzantine Empire': 'Византийская империя',
  'Mongol Empire': 'Монгольская империя',
  'Achaemenid Empire': 'Держава Ахеменидов',
  'British Empire': 'Британская империя',
  'British Africa': 'Британская Африка',
  'British Raj': 'Британский Радж (Индия)',
  'Kingdom of Great Britain': 'Великобритания',
  'Ottoman Empire': 'Османская империя',
  'Russian Empire': 'Российская империя',
  'German Empire': 'Германская империя',
  'French Third Republic': 'Французская Республика',
  'Second French Empire': 'Французская империя',
  'Spanish Empire': 'Испанская империя',
  'Empire of Japan': 'Японская империя',
  'Holy Roman Empire': 'Священная Римская империя',
  'Soviet Union': 'Советский Союз',
  'USSR': 'СССР',
  'Russian SFSR': 'РСФСР',
  'Macedon': 'Македония',
  'Seleucid Empire': 'Держава Селевкидов',
  'Umayyad Caliphate': 'Омейядский халифат',
  'Abbasid Caliphate': 'Аббасидский халифат',
  'Timurid Empire': 'Империя Тимуридов',
  'Qing Dynasty': 'Империя Цин',
  'Yuan Dynasty': 'Империя Юань',
  'Ming Dynasty': 'Империя Мин',
  'Tang Dynasty': 'Династия Тан',
  'Russian Republic': 'Российская Республика',
};

/**
 * Countries already defined for coordinate resolution — reused, never re-declared.
 * @returns {Record<string, string>}
 */
function buildCountryDictionaryFromSpatialDefinitions() {
  const map = {};
  COUNTRY_SPATIAL_DEFINITIONS.forEach((country) => {
    const nameEn = typeof country?.nameEn === 'string' ? country.nameEn.trim() : '';
    const nameRu = typeof country?.nameRu === 'string' ? country.nameRu.trim() : '';
    if (nameEn && nameRu) map[nameEn] = nameRu;
  });
  return map;
}

/** OSM / Natural Earth spellings of the same countries that differ from `nameEn` above. */
const RU_COUNTRY_ALIAS_MAP = {
  Algeria: 'Алжир',
  'United States of America': 'США',
  'United States': 'США',
  America: 'США',
  'Russian Federation': 'Россия',
  Russia: 'Россия',
  'Republic of Korea': 'Южная Корея',
  'South Korea': 'Южная Корея',
  'Democratic People Republic of Korea': 'КНДР',
  'North Korea': 'КНДР',
  'Republic of Moldova': 'Молдова',
  Moldova: 'Молдова',
  'Czechia': 'Чехия',
  'Czech Republic': 'Чехия',
  'Republic of the Congo': 'Республика Конго',
  'Congo': 'Республика Конго',
  'Congo (Kinshasa)': 'ДР Конго',
  'Congo (Brazzaville)': 'Республика Конго',
  'Democratic Republic of the Congo': 'Демократическая Республика Конго',
  'Ivory Coast': 'Кот-д’Ивуар',
  "Côte d'Ivoire": 'Кот-д’Ивуар',
  Burkina: 'Буркина-Фасо',
  'Burkina Faso': 'Буркина-Фасо',
  'Central African Republic': 'Центральноафриканская Республика',
  'East Timor': 'Восточный Тимор',
  'Timor-Leste': 'Восточный Тимор',
  'Papua New Guinea': 'Папуа — Новая Гвинея',
  'Saudi Arabia': 'Саудовская Аравия',
  'United Kingdom': 'Великобритания',
  'Great Britain': 'Великобритания',
  England: 'Англия',
  Scotland: 'Шотландия',
  Wales: 'Уэльс',
  Ireland: 'Ирландия',
  Iceland: 'Исландия',
  Norway: 'Норвегия',
  Sweden: 'Швеция',
  Finland: 'Финляндия',
  Denmark: 'Дания',
  Switzerland: 'Швейцария',
  Austria: 'Австрия',
  Belgium: 'Бельгия',
  Netherlands: 'Нидерланды',
  Luxembourg: 'Люксембург',
  Germany: 'Германия',
  Italy: 'Италия',
  France: 'Франция',
  Spain: 'Испания',
  Portugal: 'Португалия',
  Greece: 'Греция',
  Turkey: 'Турция',
  'Türkiye': 'Турция',
  Poland: 'Польша',
  Lithuania: 'Литва',
  Latvia: 'Латвия',
  Estonia: 'Эстония',
  Belarus: 'Беларусь',
  Ukraine: 'Украина',
  Hungary: 'Венгрия',
  Romania: 'Румыния',
  Bulgaria: 'Болгария',
  Serbia: 'Сербия',
  Croatia: 'Хорватия',
  'Bosnia and Herzegovina': 'Босния и Герцеговина',
  'Bosnia and Hercegovina': 'Босния и Герцеговина',
  Montenegro: 'Черногория',
  Macedonia: 'Северная Македония',
  'North Macedonia': 'Северная Македония',
  Albania: 'Албания',
  Slovenia: 'Словения',
  Slovakia: 'Словакия',
  Kosovo: 'Косово',
  Georgia: 'Грузия',
  Armenia: 'Армения',
  Azerbaijan: 'Азербайджан',
  Kazakhstan: 'Казахстан',
  Kyrgyzstan: 'Кыргызстан',
  'Kyrgyz Republic': 'Кыргызстан',
  Uzbekistan: 'Узбекистан',
  Tajikistan: 'Таджикистан',
  Turkmenistan: 'Туркменистан',
  Mongolia: 'Монголия',
  Nepal: 'Непал',
  Bhutan: 'Бутан',
  Myanmar: 'Мьянма',
  Burma: 'Мьянма',
  Thailand: 'Таиланд',
  Cambodia: 'Камбоджа',
  Laos: 'Лаос',
  Vietnam: 'Вьетнам',
  Malaysia: 'Малайзия',
  Singapore: 'Сингапур',
  Brunei: 'Бруней',
  Indonesia: 'Индонезия',
  'Philippines, the': 'Филиппины',
  Philippines: 'Филиппины',
  'Sri Lanka': 'Шри-Ланка',
  Ceylon: 'Шри-Ланка',
  Bangladesh: 'Бангладеш',
  Pakistan: 'Пакистан',
  Afghanistan: 'Афганистан',
  Iran: 'Иран',
  Iraq: 'Ирак',
  Syria: 'Сирия',
  'Syrian Arab Republic': 'Сирия',
  Lebanon: 'Ливан',
  Israel: 'Израиль',
  Palestine: 'Палестина',
  'West Bank': 'Западный берег реки Иордан',
  Gaza: 'Сектор Газа',
  Jordan: 'Иордания',
  Cyprus: 'Кипр',
  Yemen: 'Йемен',
  Oman: 'Оман',
  Qatar: 'Катар',
  Bahrain: 'Бахрейн',
  Kuwait: 'Кувейт',
  UAE: 'ОАЭ',
  'United Arab Emirates': 'ОАЭ',
  Egypt: 'Египет',
  'Arab Egypt': 'Египет',
  Libya: 'Ливия',
  'Libyan Arab Jamahiriya': 'Ливия',
  Tunisia: 'Тунис',
  Sudan: 'Судан',
  'South Sudan': 'Южный Судан',
  Morocco: 'Марокко',
  'Western Sahara': 'Западная Сахара',
  Mauritania: 'Мавритания',
  Mali: 'Мали',
  Niger: 'Нигер',
  Nigeria: 'Нигерия',
  Chad: 'Чад',
  Senegal: 'Сенегал',
  Guinea: 'Гвинея',
  Ghana: 'Гана',
  Cameroon: 'Камерун',
  Gabon: 'Габон',
  'Equatorial Guinea': 'Экваториальная Гвинея',
  Angola: 'Ангола',
  'Democratic Republic of Congo': 'Демократическая Республика Конго',
  Rwanda: 'Руанда',
  Burundi: 'Бурунди',
  Tanzania: 'Танзания',
  Kenya: 'Кения',
  Uganda: 'Уганда',
  Somalia: 'Сомали',
  'Somaliland': 'Сомалиленд',
  Ethiopia: 'Эфиопия',
  Eritrea: 'Эритрея',
  Djibouti: 'Джибути',
  Mozambique: 'Мозамбик',
  Zambia: 'Замбия',
  Malawi: 'Малави',
  Zimbabwe: 'Зимбабве',
  Botswana: 'Ботсвана',
  Namibia: 'Намибия',
  'Republic of South Africa': 'ЮАР',
  Eswatini: 'Эсватини',
  Swaziland: 'Эсватини',
  Lesotho: 'Лесото',
  Madagascar: 'Мадагаскар',
  Mauritius: 'Маврикий',
  'Seychelles': 'Сейшелы',
  'Comoros': 'Коморы',
  'Cape Verde': 'Кабо-Верде',
  'Sierra Leone': 'Сьерра-Леоне',
  Liberia: 'Либерия',
  'Côte d’Ivoire': 'Кот-д’Ивуар',
  Togo: 'Того',
  Benin: 'Бенин',
  'Gambia, The': 'Гамбия',
  Gambia: 'Гамбия',
  'Guinea-Bissau': 'Гвинея-Бисау',
  Canada: 'Канада',
  Mexico: 'Мексика',
  'Mexico City': 'Мехико',
  Guatemala: 'Гватемала',
  Belize: 'Белиз',
  Honduras: 'Гондурас',
  'El Salvador': 'Сальвадор',
  Nicaragua: 'Никарагуа',
  'Costa Rica': 'Коста-Рика',
  Panama: 'Панама',
  Colombia: 'Колумбия',
  Venezuela: 'Венесуэла',
  'Venezuela (Bolivarian Republic of)': 'Венесуэла',
  Guyana: 'Гайана',
  Suriname: 'Суринам',
  'French Guiana': 'Французская Гвиана',
  Ecuador: 'Эквадор',
  Peru: 'Перу',
  Bolivia: 'Боливия',
  'Plurinational State of Bolivia': 'Боливия',
  Paraguay: 'Парагвай',
  Uruguay: 'Уругвай',
  'Argentina, Republic of': 'Аргентина',
  Chile: 'Чили',
  Brazil: 'Бразилия',
  'Federative Republic of Brazil': 'Бразилия',
  Cuba: 'Куба',
  Haiti: 'Гаити',
  'Dominican Republic': 'Доминиканская Республика',
  Jamaica: 'Ямайка',
  Bahamas: 'Багамы',
  'Trinidad and Tobago': 'Тринидад и Тобаго',
  'Puerto Rico': 'Пуэрто-Рико',
  Greenland: 'Гренландия',
  Alaska: 'Аляска',
  Australia: 'Австралия',
  'Commonwealth of Australia': 'Австралия',
  'New Zealand': 'Новая Зеландия',
  'Fiji': 'Фиджи',
  'Solomon Islands': 'Соломоновы Острова',
  Vanuatu: 'Вануату',
  'Samoa': 'Самоа',
  Tonga: 'Тонга',
};

/** Oceans, seas, gulfs, straits — the largest labels on the world map. */
const RU_HYDRONYM_MAP = {
  'Arctic Ocean': 'Северный Ледовитый океан',
  'Southern Ocean': 'Южный океан',
  'Antarctic Ocean': 'Южный океан',
  'Atlantic Ocean': 'Атлантический океан',
  'Indian Ocean': 'Индийский океан',
  'Pacific Ocean': 'Тихий океан',
  'North Atlantic Ocean': 'Северная Атлантика',
  'North Pacific Ocean': 'Северная часть Тихого океана',
  'South Atlantic Ocean': 'Южная Атлантика',
  'South Pacific Ocean': 'Южная часть Тихого океана',
  'Barents Sea': 'Баренцево море',
  'Kara Sea': 'Карское море',
  'Laptev Sea': 'Море Лаптевых',
  'East Siberian Sea': 'Восточно-Сибирское море',
  'Chukchi Sea': 'Чукотское море',
  'Beaufort Sea': 'Море Бофорта',
  'Lincoln Sea': 'море Линкольна',
  'White Sea': 'Белое море',
  'Pechora Sea': 'Печорское море',
  'Norwegian Sea': 'Норвежское море',
  'Greenland Sea': 'Гренландское море',
  'Iceland Sea': 'Исландское море',
  'North Sea': 'Северное море',
  'Baltic Sea': 'Балтийское море',
  'Gulf of Bothnia': 'Ботнический залив',
  'Gulf of Finland': 'Финский залив',
  'Gulf of Riga': 'Рижский залив',
  'Gulf of Botnia': 'Ботнический залив',
  'Skagerrak': 'Скагеррак',
  'Kattegat': 'Каттегат',
  'Irish Sea': 'Ирландское море',
  'Celtic Sea': 'Кельтское море',
  'Bay of Biscay': 'Бискайский залив',
  'English Channel': 'Ла-Манш',
  'Strait of Gibraltar': 'Гибралтарский пролив',
  'Mediterranean Sea': 'Средиземное море',
  'Adriatic Sea': 'Адриатическое море',
  'Ionian Sea': 'Ионическое море',
  'Aegean Sea': 'Эгейское море',
  'Tyrrhenian Sea': 'Тирренское море',
  'Ligurian Sea': 'Лигурийское море',
  'Alboran Sea': 'Альборан',
  'Levantine Sea': 'Левантийское море',
  'Black Sea': 'Чёрное море',
  'Sea of Azov': 'Азовское море',
  'Caspian Sea': 'Каспийское море',
  'Aral Sea': 'Аральское море',
  'Dead Sea': 'Мёртвое море',
  'Red Sea': 'Красное море',
  'Gulf of Suez': 'Суэцкий залив',
  'Gulf of Aqaba': 'Акабский залив',
  'Persian Gulf': 'Персидский залив',
  'Arabian Gulf': 'Персидский залив',
  'Gulf of Oman': 'Оманский залив',
  'Gulf of Aden': 'Аденский залив',
  'Gulf of Tadjoura': 'Таджурская бухта',
  'Arabian Sea': 'Аравийское море',
  'Bay of Bengal': 'Бенгальский залив',
  'Gulf of Khambhat': 'Камбейский залив',
  'Gulf of Mannar': 'Полкский пролив',
  'Andaman Sea': 'Андаманское море',
  'South China Sea': 'Южно-Китайское море',
  'East China Sea': 'Восточно-Китайское море',
  'Yellow Sea': 'Жёлтое море',
  'Bohai Sea': 'Бохайский залив',
  'Sea of Japan': 'Японское море',
  'East Sea': 'Японское море',
  'Sea of Okhotsk': 'Охотское море',
  'Okhotsk Sea': 'Охотское море',
  'Bering Sea': 'Берингово море',
  'Philippine Sea': 'Филиппинское море',
  'Celebes Sea': 'Селебесское море',
  'Sulu Sea': 'море Сулу',
  'Java Sea': 'Яванское море',
  'Banda Sea': 'море Банда',
  'Timor Sea': 'море Тимора',
  'Arafura Sea': 'море Арафура',
  'Gulf of Carpentaria': 'Залив Карпентария',
  'Coral Sea': 'Коралловое море',
  'Solomon Sea': 'море Соломона',
  'Bismarck Sea': 'море Бисмарка',
  'Tasman Sea': 'Тасманово море',
  'Great Australian Bight': 'Большой Австралийский залив',
  'Gulf of Thailand': 'Сиамский залив',
  'Gulf of Tonkin': 'Тонкинский залив',
  'Gulf of Korea': 'Корейский залив',
  'Caribbean Sea': 'Карибское море',
  'Gulf of Mexico': 'Мексиканский залив',
  'Gulf of California': 'Калифорнийский залив',
  'Sea of Cortez': 'Калифорнийский залив',
  'Gulf of Alaska': 'залив Аляска',
  'Gulf of Anadyr': 'Анадырский залив',
  'Hudson Bay': 'Гудзонов залив',
  'Baffin Bay': 'Залив Баффина',
  'Davis Strait': 'пролив Дэвиса',
  'Drake Passage': 'пролив Дрейка',
  'Bering Strait': 'Берингов пролив',
  'Strait of Malacca': 'Малаккский пролив',
  'Strait of Dover': 'Дуврский пролив',
  'Strait of Bonifacio': 'Пролив Бонифачо',
  'Bosporus': 'Босфор',
  'Bosphorus': 'Босфор',
  'Dardanelles': 'Дарданеллы',
  'Strait of Hormuz': 'Ормузский пролив',
  'Suez Canal': 'Суэцкий канал',
  'Panama Canal': 'Панамский канал',
  'Laconian Gulf': 'Лаконический залив',
  'Lake Baikal': 'озеро Байкал',
  'Lake Ladoga': 'Ладожское озеро',
  'Lake Onega': 'Онежское озеро',
  'Lake Victoria': 'озеро Виктория',
  'Lake Tanganyika': 'Танганьика',
  'Lake Chad': 'Чад (озеро)',
  'Lake Balaton': 'Балатон',
  'Lake Geneva': 'Женевское озеро',
  'Lake Constance': 'Боденское озеро',
  'Great Salt Lake': 'Большое Солёное озеро',
  'Lake Erie': 'Эри (озеро)',
  'Lake Superior': 'Верхнее озеро',
  'Lake Michigan': 'Мичиган (озеро)',
  'Lake Huron': 'Гурон (озеро)',
  'Lake Ontario': 'Онтарио (озеро)',
  'Great Bear Lake': 'Большое Медвежье озеро',
  'Great Slave Lake': 'Большое Невольничье озеро',
  'Lake Titicaca': 'Титикака',
  'Lake Issyk-Kul': 'Иссык-Куль',
  'Issyk-Kul': 'Иссык-Куль',
  'Lake Van': 'Ван (озеро)',
  'Lake Urmia': 'Урмия (озеро)',
  'Salton Sea': 'Солтон (озеро)',
};

/** Continents and the largest islands. */
const RU_CONTINENT_MAP = {
  Africa: 'Африка',
  Antarctica: 'Антарктида',
  Asia: 'Азия',
  Europe: 'Европа',
  'North America': 'Северная Америка',
  'South America': 'Южная Америка',
  Oceania: 'Океания',
  Australasia: 'Австралия и Океания',
  'Middle East': 'Ближний Восток',
  'Eurasia': 'Евразия',
  Iceland: 'Исландия',
  'Svalbard': 'Шпицберген',
  Spitsbergen: 'Шпицберген',
  'Novaya Zemlya': 'Новая Земля',
  'Vancouver Island': 'остров Ванкувер',
  'Borneo': 'Калимантан',
  'Kalimantan': 'Калимантан',
  Sumatra: 'Суматра',
  Java: 'Ява',
  'New Guinea': 'Новая Гвинея',
  'Sulawesi': 'Сулавеси',
  Luzon: 'Лусон',
  Mindanao: 'Минданао',
  'Honshu': 'Хонсю',
  'Hokkaido': 'Хоккайдо',
  'Kyushu': 'Кюсю',
  'Shikoku': 'Сикоку',
  Sicily: 'Сицилия',
  Sardinia: 'Сардиния',
  Corsica: 'Корсика',
  Crete: 'Крит',
  Cyprus: 'Кипр',
  Malta: 'Мальта',
  'Great Britain': 'Великобритания',
  Britain: 'Британия',
  Ireland: 'Ирландия',
  Tasmania: 'Тасмания',
  'North Island': 'Северный остров',
  'South Island': 'Южный остров',
  'Hispaniola': 'Гаити (остров)',
  Cuba: 'Куба',
  'Tierra del Fuego': 'Огненная Земля',
  'Patagonia': 'Патагония',
  'Sakhalin': 'Сахалин',
  'Balearic Islands': 'Балеарские острова',
  'Canary Islands': 'Канарские острова',
  'Azores': 'Азорские острова',
  'Madeira': 'Мадейра',
  'Cape Verde': 'Кабо-Верде',
  'Faroe Islands': 'Фарерские острова',
  'Shetland': 'Шетландские острова',
  'Orkney': 'Оркнейские острова',
  'Hebrides': 'Гебридские острова',
  'Dodecanese': 'Додеканес',
  'Cyclades': 'Киклады',
};

/** Cities — modern capitals plus the historical spellings the OHM style uses. */
const RU_CITY_MAP = {
  Rome: 'Рим',
  Roma: 'Рим',
  London: 'Лондон',
  Paris: 'Париж',
  Berlin: 'Берлин',
  Madrid: 'Мадрид',
  Lisbon: 'Лиссабон',
  Amsterdam: 'Амстердам',
  Brussels: 'Брюссель',
  Vienna: 'Вена',
  Prague: 'Прага',
  Warsaw: 'Варшава',
  Krakow: 'Краков',
  Budapest: 'Будапешт',
  Stockholm: 'Стокгольм',
  Oslo: 'Осло',
  Copenhagen: 'Копенгаген',
  Helsinki: 'Хельсинки',
  Reykjavik: 'Рейкьявик',
  Dublin: 'Дублин',
  Bern: 'Берн',
  Zurich: 'Цюрих',
  Geneva: 'Женева',
  Frankfurt: 'Франкфурт',
  Munich: 'Мюнхен',
  Hamburg: 'Гамбург',
  Cologne: 'Кёльн',
  Venice: 'Венеция',
  Firenze: 'Флоренция',
  Florence: 'Флоренция',
  Milan: 'Милан',
  Napoli: 'Неаполь',
  Naples: 'Неаполь',
  Genoa: 'Генуя',
  Palermo: 'Палермо',
  Barcelona: 'Барселона',
  Sevilla: 'Севилья',
  Seville: 'Севилья',
  Porto: 'Порту',
  Athens: 'Афины',
  'Thessaloniki': 'Салоники',
  Istanbul: 'Стамбул',
  Constantinople: 'Константинополь',
  Byzantium: 'Византий',
  Adrianople: 'Адрианополь',
  Ankara: 'Анкара',
  Izmir: 'Измир',
  Baghdad: 'Багдад',
  Basra: 'Басра',
  Damascus: 'Дамаск',
  Aleppo: 'Алеппо',
  Beirut: 'Бейрут',
  Jerusalem: 'Иерусалим',
  Mecca: 'Мекка',
  Medina: 'Медина',
  Riyadh: 'Эр-Рияд',
  Sanaa: 'Сана',
  Aden: 'Аден',
  Muscat: 'Маскат',
  Dubai: 'Дубай',
  Tehran: 'Тегеран',
  Tabriz: 'Тебриз',
  Isfahan: 'Исфахан',
  Persepolis: 'Персеполь',
  Babylon: 'Вавилон',
  Nineveh: 'Ниневия',
  Susa: 'Сузы',
  Petra: 'Петра',
  Palmyra: 'Пальмира',
  Cairo: 'Каир',
  Alexandria: 'Александрия',
  Giza: 'Гиза',
  Carthage: 'Карфаген',
  Tripoli: 'Триполи',
  Tunis: 'Тунис',
  Algiers: 'Алжир',
  Rabat: 'Рабат',
  Marrakesh: 'Марракеш',
  Fez: 'Фес',
  Timbuktu: 'Тимбукту',
  Lagos: 'Лагос',
  Dakar: 'Дакар',
  Accra: 'Аккра',
  Nairobi: 'Найроби',
  'Addis Ababa': 'Аддис-Абеба',
  Khartoum: 'Хартум',
  Mogadishu: 'Могадишо',
  Kinshasa: 'Киншаса',
  Luanda: 'Луанда',
  Maputo: 'Мапуту',
  'Cape Town': 'Кейптаун',
  Johannesburg: 'Йоханнесбург',
  Pretoria: 'Претория',
  Moscow: 'Москва',
  'Moskva': 'Москва',
  'Saint Petersburg': 'Санкт-Петербург',
  'St Petersburg': 'Санкт-Петербург',
  'Sankt Petersburg': 'Санкт-Петербург',
  Petrograd: 'Петроград',
  Novgorod: 'Новгород',
  'Veliky Novgorod': 'Великий Новгород',
  Pskov: 'Псков',
  Tver: 'Тверь',
  Vladimir: 'Владимир',
  Suzdal: 'Суздаль',
  Yaroslavl: 'Ярославль',
  Smolensk: 'Смоленск',
  Kazan: 'Казань',
  'Nizhny Novgorod': 'Нижний Новгород',
  Arkhangelsk: 'Архангельск',
  Volgograd: 'Волгоград',
  Stalingrad: 'Сталинград',
  Tsaritsyn: 'Царицын',
  Astrakhan: 'Астрахань',
  Rostov: 'Ростов',
  'Krasnodar': 'Краснодар',
  'Stavropol': 'Ставрополь',
  Sochi: 'Сочи',
  'Vladivostok': 'Владивосток',
  'Khabarovsk': 'Хабаровск',
  'Blagoveshchensk': 'Благовещенск',
  'Ulan-Ude': 'Улан-Удэ',
  Yakutsk: 'Якутск',
  'Krasnoyarsk': 'Красноярск',
  'Novosibirsk': 'Новосибирск',
  Omsk: 'Омск',
  'Yekaterinburg': 'Екатеринбург',
  Perm: 'Пермь',
  Ufa: 'Уфа',
  Orenburg: 'Оренбург',
  Saratov: 'Саратов',
  'Samara': 'Самара',
  Murmansk: 'Мурманск',
  Sevastopol: 'Севастополь',
  'Simferopol': 'Симферополь',
  Yalta: 'Ялта',
  Kerch: 'Керчь',
  Feodosia: 'Феодосия',
  Chersonesus: 'Херсонес',
  Panticapaeum: 'Пантикапей',
  Odessa: 'Одесса',
  Kyiv: 'Киев',
  Kiev: 'Киев',
  Kharkiv: 'Харьков',
  Kharkov: 'Харьков',
  Lviv: 'Львов',
  'Minsk': 'Минск',
  'Chisinau': 'Кишинёв',
  'Kishinev': 'Кишинёв',
  'Bucharest': 'Бухарест',
  'Sofia': 'София',
  'Belgrade': 'Белград',
  'Zagreb': 'Загреб',
  'Sarajevo': 'Сараево',
  'Skopje': 'Скопье',
  'Tirana': 'Тирана',
  'Ljubljana': 'Любляна',
  'Bratislava': 'Братислава',
  'Vilnius': 'Вильнюс',
  'Riga': 'Рига',
  'Tallinn': 'Таллин',
  'Baku': 'Баку',
  'Tbilisi': 'Тбилиси',
  'Tiflis': 'Тбилиси',
  'Yerevan': 'Ереван',
  'Derbent': 'Дербент',
  'Trebizond': 'Трапезунд',
  'Tashkent': 'Ташкент',
  'Samarkand': 'Самарканд',
  'Bukhara': 'Бухара',
  'Khiva': 'Хива',
  'Ashgabat': 'Ашхабад',
  'Dushanbe': 'Душанбе',
  'Bishkek': 'Бишкек',
  'Almaty': 'Алматы',
  'Astana': 'Астана',
  'Kabul': 'Кабул',
  'Herat': 'Герат',
  'Kandahar': 'Кандагар',
  'Peshawar': 'Пешавар',
  'Lahore': 'Лахор',
  'Islamabad': 'Исламабад',
  'Karachi': 'Карачи',
  'Delhi': 'Дели',
  'New Delhi': 'Дели',
  'Agra': 'Агра',
  'Varanasi': 'Варанаси',
  'Patna': 'Патна',
  'Kolkata': 'Калькутта',
  'Calcutta': 'Калькутта',
  'Mumbai': 'Мумбаи',
  'Bombay': 'Мумбаи',
  'Hyderabad': 'Хайдарабад',
  'Chennai': 'Ченнаи',
  'Bangalore': 'Бангалор',
  'Colombo': 'Коломбо',
  'Dhaka': 'Дакка',
  'Kathmandu': 'Катманду',
  'Thimphu': 'Тхимпху',
  'Beijing': 'Пекин',
  'Peking': 'Пекин',
  'Shanghai': 'Шанхай',
  'Nanjing': 'Нанкин',
  'Xi’an': 'Сиань',
  "Xi'an": 'Сиань',
  'Chang’an': 'Чанъань',
  'Luoyang': 'Лоян',
  'Hangzhou': 'Ханчжоу',
  'Guangzhou': 'Гуанчжоу',
  'Canton': 'Кантон',
  'Chongqing': 'Чунцин',
  'Wuhan': 'Ухань',
  'Harbin': 'Харбин',
  'Shenyang': 'Шэньян',
  'Lhasa': 'Лхаса',
  'Ulaanbaatar': 'Улан-Батор',
  'Tokyo': 'Токио',
  'Edo': 'Эдо',
  'Kyoto': 'Киото',
  'Osaka': 'Осака',
  'Nara': 'Нара',
  'Seoul': 'Сеул',
  'Hanyang': 'Ханъян',
  'Pyongyang': 'Пхеньян',
  'Busan': 'Пусан',
  'Bangkok': 'Бангкок',
  'Ayutthaya': 'Аюттхая',
  'Angkor': 'Ангкор',
  'Phnom Penh': 'Пномпень',
  'Vientiane': 'Вентьян',
  'Hanoi': 'Ханой',
  'Saigon': 'Сайгон',
  'Ho Chi Minh City': 'Хошимин',
  'Manila': 'Манила',
  'Jakarta': 'Джакарта',
  'Batavia': 'Батавия',
  'Kuala Lumpur': 'Куала-Лумпур',
  'Malacca': 'Малакка',
  'Singapore': 'Сингапур',
  'Tianjin': 'Тяньцзинь',
  'New York': 'Нью-Йорк',
  'New Amsterdam': 'Нью-Амстердам',
  'Boston': 'Бостон',
  'Philadelphia': 'Филадельфия',
  'Washington': 'Вашингтон',
  'Chicago': 'Чикаго',
  'New Orleans': 'Новый Орлеан',
  'Los Angeles': 'Лос-Анджелес',
  'San Francisco': 'Сан-Франциско',
  'Honolulu': 'Гонолулу',
  'Ottawa': 'Оттава',
  'Toronto': 'Торонто',
  'Montreal': 'Монреаль',
  'Quebec': 'Квебек',
  'Vancouver': 'Ванкувер',
  'Guadalajara': 'Гвадалахара',
  'Chichen Itza': 'Чичен-Ица',
  'Teotihuacan': 'Теотиуакан',
  'Tikal': 'Тикаль',
  'Tenochtitlan': 'Теночтитлан',
  'Havana': 'Гавана',
  'Santo Domingo': 'Санто-Доминго',
  'Port-au-Prince': 'Порт-о-Пренс',
  'Kingston': 'Кингстон',
  'San Juan': 'Сан-Хуан',
  'Caracas': 'Каракас',
  'Bogota': 'Богота',
  'Bogotá': 'Богота',
  'Quito': 'Кито',
  'Lima': 'Лима',
  'Cusco': 'Куско',
  'Machu Picchu': 'Мачу-Пикчу',
  'La Paz': 'Ла-Пас',
  'Asuncion': 'Асунсьон',
  'Montevideo': 'Монтевидео',
  'Buenos Aires': 'Буэнос-Айрес',
  'Santiago': 'Сантьяго',
  'Valparaiso': 'Вальпараисо',
  'Rio de Janeiro': 'Рио-де-Жанейро',
  'Sao Paulo': 'Сан-Паулу',
  'São Paulo': 'Сан-Паулу',
  'Brasilia': 'Бразилиа',
  'Brasília': 'Бразилиа',
  'Salvador': 'Салвадор',
  'Belem': 'Белен',
  'Panama City': 'Панама',
  'San Jose': 'Сан-Хосе',
  'Managua': 'Манагуа',
  'Tegucigalpa': 'Тегусигальпа',
  'Guatemala City': 'Гватемала (город)',
  'Sydney': 'Сидней',
  'Melbourne': 'Мельбурн',
  'Perth': 'Перт',
  'Adelaide': 'Аделаида',
  'Auckland': 'Окленд',
  'Wellington': 'Веллингтон',
  'Christchurch': 'Крайстчерч',
  'Port Moresby': 'Порт-Морсби',
  'Jerusalem City': 'Иерусалим',
  'Gaza City': 'Сектор Газа',
  'Golan': 'Голанские высоты',
  'Crimea': 'Крым',
  'Kaliningrad': 'Калининград',
  'Koenigsberg': 'Кёнигсберг',
  'Konigsberg': 'Кёнигсберг',
  'Danzig': 'Данциг',
  'Gdansk': 'Гданьск',
  'Breslau': 'Вроцлав',
  'Stettin': 'Щецин',
  'Brest': 'Брест',
  'Lvov': 'Львов',
  'Varna': 'Варна',
  'Tulcea': 'Тулча',
  'Ravenna': 'Равенна',
  'Verona': 'Верона',
  'Antwerp': 'Антверпен',
  'Rotterdam': 'Роттердам',
  'Strasbourg': 'Страсбург',
  'Lyon': 'Лион',
  'Marseille': 'Марсель',
  'Bordeaux': 'Бордо',
  'Toulouse': 'Тулуза',
  'Nice': 'Ницца',
  'Dresden': 'Дрезден',
  'Nuremberg': 'Нюрнберг',
  'Aachen': 'Ахен',
  'Troy': 'Троя',
  'Sparta': 'Спарта',
  'Olympia': 'Олимпия',
  'Delphi': 'Дельфы',
  'Marathon': 'Марафон',
  'Chaeronea': 'Херонея',
  'Cannae': 'Канны',
};

/** Rivers, mountain systems, deserts and other physical labels. */
const RU_PHYSICAL_FEATURE_MAP = {
  Nile: 'Нил',
  Amazon: 'Амазонка',
  Mississippi: 'Миссисипи',
  Missouri: 'Миссури',
  Volga: 'Волга',
  Ural: 'Урал',
  Don: 'Дон',
  Dnieper: 'Днепр',
  Dniester: 'Днестр',
  Danube: 'Дунай',
  Vistula: 'Висла',
  Oder: 'Одер',
  Elbe: 'Эльба',
  Rhine: 'Рейн',
  Seine: 'Сена',
  Loire: 'Луара',
  Thames: 'Темза',
  Po: 'По',
  Tiber: 'Тибр',
  Ganges: 'Ганг',
  Indus: 'Инд',
  Brahmaputra: 'Брахмапутра',
  Mekong: 'Меконг',
  Yangtze: 'Янцзы',
  'Yellow River': 'Хуанхэ',
  Huanghe: 'Хуанхэ',
  Tigris: 'Тигр',
  Euphrates: 'Евфрат',
  Jordan: 'Иордан',
  Niger: 'Нигер',
  Congo: 'Конго (река)',
  Zambezi: 'Замбези',
  Colorado: 'Колорадо (река)',
  Orinoco: 'Ориноко',
  Parana: 'Парана',
  'Saint Lawrence': 'река Святого Лаврентия',
  'Ob': 'Обь',
  'Yenisei': 'Енисей',
  'Lena': 'Лена',
  'Amur': 'Амур',
  'Ussuri': 'Уссури',
  'Kama': 'Кама',
  'Oka': 'Ока',
  'Pechora': 'Печора',
  'Dvina': 'Северная Двина',
  'Alps': 'Альпы',
  'Ural Mountains': 'Уральские горы',
  'Caucasus': 'Кавказ',
  'Caucasus Mountains': 'Кавказские горы',
  'Himalayas': 'Гималаи',
  'Himalaya': 'Гималаи',
  'Carpathians': 'Карпаты',
  'Apennines': 'Апеннины',
  'Pyrenees': 'Пиренеи',
  'Andes': 'Анды',
  'Rocky Mountains': 'Скалистые горы',
  'Rockies': 'Скалистые горы',
  'Appalachians': 'Аппалачи',
  'Atlas': 'Атлас (горы)',
  'Atlas Mountains': 'Атлас (горы)',
  'Tian Shan': 'Тянь-Шань',
  'Altai': 'Алтай',
  'Altai Mountains': 'Алтай',
  'Kilimanjaro': 'Килиманджаро',
  'Everest': 'Эверест',
  'Mont Blanc': 'Монблан',
  'Elbrus': 'Эльбрус',
  'Ararat': 'Арарат',
  'Vesuvius': 'Везувий',
  'Etna': 'Этна',
  'Sahara': 'Сахара',
  'Sahara Desert': 'Сахара',
  'Gobi': 'Гоби',
  'Gobi Desert': 'Гоби',
  'Kalahari': 'Калахари',
  'Namib': 'Намиб',
  'Arabian Desert': 'Аравийская пустыня',
  'Rub al Khali': 'Руб-эль-Хали',
  'Karakum': 'Каракумы',
  'Kyzylkum': 'Кызылкум',
  'Taklamakan': 'Такла-Макан',
  'Mojave Desert': 'Мохаве',
  'Great Basin': 'Большой Бассейн',
  'Thar Desert': 'Тхар',
  'Syrian Desert': 'Сирийская пустыня',
  'Siberia': 'Сибирь',
  'Western Siberian Plain': 'Западная Сибирь',
  'Central Asia': 'Средняя Азия',
  'South Asia': 'Южная Азия',
  'Southeast Asia': 'Юго-Восточная Азия',
  'North Asia': 'Северная Азия',
  'South East Asia': 'Юго-Восточная Азия',
  'Southwest Asia': 'Западная Азия',
  'Asia Minor': 'Малая Азия',
  'Anatolia': 'Анатолия',
  'Mesopotamia': 'Месопотамия',
  'Levant': 'Левант',
  'Persia': 'Персия',
};

/**
 * Tier order decides how the bounded `match` expression samples the dictionary:
 * entries are taken round-robin (one name per tier in rotation) so every class —
 * countries, country aliases, polities, seas and rivers, continents, cities, physical
 * features — stays represented even when the merged dictionary is larger than the budget.
 * Within a tier the declaration order still wins, so the world-map names listed first in
 * each tier are the ones kept.
 */
const DICTIONARY_TIERS = [
  buildCountryDictionaryFromSpatialDefinitions(),
  RU_COUNTRY_ALIAS_MAP,
  RU_POLITY_NAME_MAP,
  RU_HYDRONYM_MAP,
  RU_CONTINENT_MAP,
  RU_CITY_MAP,
  RU_PHYSICAL_FEATURE_MAP,
];

/**
 * Round-robin interleaved `[latinName, russianName]` list, deduplicated case-insensitively.
 * @returns {[string, string][]}
 */
function buildOrderedDictionaryEntries() {
  const tierKeys = DICTIONARY_TIERS.map((tier) => Object.keys(tier));
  const longest = tierKeys.reduce((max, keys) => Math.max(max, keys.length), 0);
  const seen = new Set();
  const entries = [];
  for (let rank = 0; rank < longest; rank += 1) {
    for (let tierIndex = 0; tierIndex < DICTIONARY_TIERS.length; tierIndex += 1) {
      const keys = tierKeys[tierIndex];
      if (rank >= keys.length) continue;
      const key = keys[rank].trim();
      const value = typeof DICTIONARY_TIERS[tierIndex][keys[rank]] === 'string'
        ? DICTIONARY_TIERS[tierIndex][keys[rank]].trim()
        : '';
      if (!key || !value) continue;
      const fingerprint = key.toLowerCase();
      if (seen.has(fingerprint)) continue;
      seen.add(fingerprint);
      entries.push([key, value]);
    }
  }
  return entries;
}

const ORDERED_DICTIONARY_ENTRIES = buildOrderedDictionaryEntries();

/** Every Russian name known to the atlas, in round-robin tier coverage order. */
export const RU_MAP_NAME_MAP = ORDERED_DICTIONARY_ENTRIES.reduce((merged, [key, value]) => {
  merged[key] = value;
  return merged;
}, {});

const NORMALIZED_RU_NAME_INDEX = new Map(
  ORDERED_DICTIONARY_ENTRIES.map(([key, value]) => [key.toLowerCase().replace(/\s+/g, ' '), value]),
);

const matchPairCache = new Map();

/**
 * Flat `[label, value, label, value, ...]` list for a style `match` expression.
 * Bounded by `limit` so a style layer keeps a small, cheap expression; the round-robin
 * entry order is what makes that budget cover every name class.
 */
export function getLocalizedMatchPairs(limit = MAX_MATCH_KEYS) {
  const cacheKey = Math.max(0, Math.floor(Number(limit) || 0));
  if (matchPairCache.has(cacheKey)) return matchPairCache.get(cacheKey);
  const pairs = [];
  ORDERED_DICTIONARY_ENTRIES.slice(0, cacheKey).forEach(([key, value]) => {
    pairs.push(key, value);
  });
  matchPairCache.set(cacheKey, pairs);
  return pairs;
}

/**
 * Translate one map label into Russian.
 * Returns the original name whenever no Russian variant is known, so a missed
 * dictionary lookup can never produce a blank label.
 */
export function localizeMapName(name, lang = MAP_LABEL_LANGUAGE) {
  if (typeof name !== 'string') return '';
  const clean = name.trim();
  if (!clean) return '';
  const language = String(lang || MAP_LABEL_LANGUAGE).toLowerCase().split(/[-_]/)[0];
  if (language !== MAP_LABEL_LANGUAGE) return name;
  if (RU_MAP_NAME_MAP[clean]) return RU_MAP_NAME_MAP[clean];
  const normalized = clean.toLowerCase().replace(/\s+/g, ' ');
  if (NORMALIZED_RU_NAME_INDEX.has(normalized)) return NORMALIZED_RU_NAME_INDEX.get(normalized);
  return name;
}

/** Property names a basemap label layer may take its text from. */
const NAME_PROPERTY_PATTERN = /^(int_name|name_int|name|name[:_].+|official_name|common_name)$/i;
const NON_LATIN_NAME_PROPERTY = /(nonlatin|name:ru$|^name:ru$)/i;
const PREFERRED_NAME_PROPERTIES = ['name', 'name_en', 'name:en', 'name:latin', 'int_name', 'name_int'];

/** Font families known to ship Cyrillic glyphs on the style’s own glyph server.
 *  `OpenHistorical*` coverage was verified against the OHM glyph endpoint (range 1024-1279). */
const CYRILLIC_FONT_PATTERN = /^(noto sans|noto serif|openhistorical|open sans|arial|dejavu|roboto|pt sans|pt serif|fira|liberation|source sans|source serif|inter|unifont|symbola|helvetica|segoe|noto naskh|noto naskh arabic)/i;

/** True when a text-field was already rewritten by this module (keeps style reloads idempotent). */
export function isRussianLabelExpression(textField) {
  if (!Array.isArray(textField) || !Array.isArray(textField[1])) return false;
  const guard = textField[1];
  const isFirstOperandNameRu = (operator) => guard[0] === operator && guard[1] === NATIVE_RUSSIAN_NAME_KEY;
  return (textField[0] === 'case' && isFirstOperandNameRu('has'))
    || (textField[0] === 'coalesce' && isFirstOperandNameRu('get'));
}

/**
 * Whether a layer's `text-font` stack can render Cyrillic.
 * Unknown stacks are reported as unsupported so we never replace a readable label
 * with tofu or an empty box.
 */
export function supportsCyrillicFontStack(fontStack) {
  if (fontStack === undefined || fontStack === null) return true; // MapLibre default Open Sans stack
  const families = (Array.isArray(fontStack) ? fontStack : [fontStack])
    .map((family) => String(family || '').trim())
    .filter(Boolean);
  if (families.length === 0) return true;
  return families.some((family) => CYRILLIC_FONT_PATTERN.test(family));
}

function hasUnsupportedOperator(node) {
  if (!Array.isArray(node)) return false;
  if (node[0] === 'image') return true;
  return node.some((child) => hasUnsupportedOperator(child));
}

function isFormatExpression(node) {
  return Array.isArray(node) && node[0] === 'format';
}

function collectNameProperties(node, collected) {
  if (!Array.isArray(node)) return collected;
  if (node[0] === 'get' && typeof node[1] === 'string') {
    const key = node[1];
    if (NAME_PROPERTY_PATTERN.test(key) && !NON_LATIN_NAME_PROPERTY.test(key) && !collected.includes(key)) collected.push(key);
  }
  node.forEach((child) => collectNameProperties(child, collected));
  return collected;
}

function orderNameProperties(properties) {
  const preferred = PREFERRED_NAME_PROPERTIES.filter((key) => properties.includes(key));
  const rest = properties.filter((key) => !preferred.includes(key));
  return [...preferred, ...rest].slice(0, MAX_NAME_PROPERTIES);
}

function parseLegacyTemplate(textField) {
  if (typeof textField !== 'string') return null;
  const single = /^\{\s*([^{}\s]+)\s*\}$/.exec(textField.trim());
  if (!single) return null;
  const key = single[1];
  if (!NAME_PROPERTY_PATTERN.test(key) || NON_LATIN_NAME_PROPERTY.test(key)) return null;
  return { expression: ['get', key], nameProperties: [key] };
}

const expressionCache = new Map();

/**
 * Build a text-field expression preferring Russian:
 *   1. the native `name:ru` tag when the tile carries it,
 *   2. otherwise the bounded dictionary `match` over the layer's own name properties,
 *   3. otherwise the layer's original text-field, which guarantees a non-empty label.
 *
 * A `case` guard is used instead of an outer `coalesce` because `coalesce` errors at
 * runtime when every operand is null, which unnamed features do produce.
 *
 * @returns {Array|null} a style expression, or null when the layer must be left untouched.
 */
export function buildRussianTextFieldExpression(textField, options = {}) {
  const maxKeys = Number.isFinite(options.maxKeys) ? options.maxKeys : MAX_MATCH_KEYS;
  if (textField === undefined || textField === null) return null;
  if (isRussianLabelExpression(textField)) return null;

  const cacheKey = `${maxKeys}|${typeof textField === 'string' ? textField : JSON.stringify(textField)}`;
  if (expressionCache.has(cacheKey)) return expressionCache.get(cacheKey);

  let normalized = null;
  if (typeof textField === 'string') {
    normalized = parseLegacyTemplate(textField);
  } else if (Array.isArray(textField)) {
    if (isFormatExpression(textField) || hasUnsupportedOperator(textField)) return null;
    const nameProperties = orderNameProperties(collectNameProperties(textField, []));
    if (nameProperties.length > 0) normalized = { expression: textField, nameProperties };
  }
  if (!normalized) return null;

  // The trailing empty string keeps unnamed features free of evaluation warnings: a nullable
  // `get` used straight as a string-typed `match` fallback would raise one per feature.
  let localized = ['coalesce', normalized.expression, ''];
  normalized.nameProperties.forEach((property) => {
    // Every candidate property needs the full slice: country names usually arrive in `name`
    // while Latin city names arrive in `name_en`/`name:latin`, depending on the tile.
    const pairs = getLocalizedMatchPairs(maxKeys);
    if (pairs.length === 0) return;
    localized = ['match', ['get', property], ...pairs, localized];
  });

  const built = ['case', ['has', NATIVE_RUSSIAN_NAME_KEY], ['get', NATIVE_RUSSIAN_NAME_KEY], localized];
  if (expressionCache.size > 48) expressionCache.clear();
  expressionCache.set(cacheKey, built);
  return built;
}

export default localizeMapName;
