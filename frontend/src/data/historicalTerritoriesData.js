/**
 * Historical Territories, Lands, Tribes and Khanates Dataset for MIRA Atlas.
 *
 * Provides epoch-calibrated territorial labels for Eurasia, Siberia, Steppes,
 * the Far East, and Eastern Europe for times when modern cities and modern administrative
 * regions did not exist ("чья это была земля").
 *
 * Each territory entry specifies:
 * - id: unique identifier
 * - name: authentic historical land / tribal name
 * - startYear, endYear: temporal period of relevance
 * - coordinates: [longitude, latitude] of regional center
 * - minzoom, maxzoom: zoom level range
 * - category: 'tribe' | 'state' | 'culture' | 'horde' | 'principality' | 'gubernia'
 * - color, haloColor: cartographic typography styling
 * - description: historical description of the people / polity
 */

export const HISTORICAL_TERRITORIES = [
  // =========================================================================
  // 1. АНТИЧНОСТЬ И ЖЕЛЕЗНЫЙ ВЕК (-1000 — 500 гг. н. э.)
  // =========================================================================
  {
    id: 'terr-scythia-great',
    name: 'ВЕЛИКАЯ СКИФИЯ',
    startYear: -800,
    endYear: -200,
    coordinates: [34.5, 47.5],
    minzoom: 2.0,
    maxzoom: 6.5,
    category: 'state',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Североиранские кочевые племена царских скифов в степях от Днепра до Дона.'
  },
  {
    id: 'terr-bosporan-kingdom',
    name: 'БОСПОРСКОЕ ЦАРСТВО',
    startYear: -480,
    endYear: 370,
    coordinates: [36.5, 45.2],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'state',
    color: '#93c5fd',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Античное эллинистическое государство по берегам Керченского пролива (Пантикапей, Фанагория, Горгиппия).'
  },
  {
    id: 'terr-sarmatia',
    name: 'САРМАТИЯ',
    startYear: -350,
    endYear: 375,
    coordinates: [44.0, 48.0],
    minzoom: 2.5,
    maxzoom: 6.8,
    category: 'tribe',
    color: '#fed7aa',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Сарматские союзы племен (роксоланы, аланы, аорсы) в степях между Волгой, Доном и Уралом.'
  },
  {
    id: 'terr-sauromatians-sakas',
    name: 'ЗЕМЛИ САВРОМАТОВ И САКОВ',
    startYear: -700,
    endYear: -100,
    coordinates: [56.0, 50.0],
    minzoom: 3.0,
    maxzoom: 6.8,
    category: 'tribe',
    color: '#fed7aa',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Кочевые племена савроматов и саков на Южном Урале, реке Урал (Яик) и в степях северного Казахстана.'
  },
  {
    id: 'terr-tagar-culture',
    name: 'ТАГАРСКАЯ КУЛЬТУРА',
    startYear: -800,
    endYear: -200,
    coordinates: [91.5, 53.7],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'culture',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Эпоха бронзы и раннего железа в Минусинской котловине (Южная Сибирь, Хакасия).'
  },
  {
    id: 'terr-pazyryk-culture',
    name: 'ПАЗЫРЫКСКАЯ КУЛЬТУРА',
    startYear: -600,
    endYear: -200,
    coordinates: [87.8, 50.5],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'culture',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Горно-алтайская археологическая культура скифского круга («Принцесса Укока», мерзлотные курганы).'
  },
  {
    id: 'terr-tashtyk-culture',
    name: 'ТАШТЫКСКАЯ КУЛЬТУРА',
    startYear: -150,
    endYear: 450,
    coordinates: [91.0, 54.5],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'culture',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Смешанная европеоидно-монголоидная культура на Енисее, предшественники енисейских кыргызов.'
  },
  {
    id: 'terr-ust-poluy',
    name: 'УСТЬ-ПОЛУЙСКАЯ КУЛЬТУРА',
    startYear: -400,
    endYear: 200,
    coordinates: [66.5, 66.5],
    minzoom: 3.5,
    maxzoom: 7.2,
    category: 'culture',
    color: '#ccfbf1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Древнее святилище и культура предков угров и самодийцев в низовьях Оби близ Салехарда.'
  },
  {
    id: 'terr-xiongnu-zabaikal',
    name: 'ДЕРЖАВА ХУННУ (СЮННУ)',
    startYear: -209,
    endYear: 155,
    coordinates: [106.0, 50.5],
    minzoom: 2.8,
    maxzoom: 6.8,
    category: 'state',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Первая великая кочевая империя Модэ в степях Забайкалья (Иволгинское городище) и Монголии.'
  },

  // =========================================================================
  // 2. РАННЕЕ СРЕДНЕВЕКОВЬЕ И ЭПОХА 971 ГОДА (500 — 1222 гг.)
  // =========================================================================
  {
    id: 'terr-ugra-ob-samoyed',
    name: 'ЗЕМЛИ УГРОВ И САМОДИЙЦЕВ (ЮГРА)',
    startYear: 400,
    endYear: 1586,
    coordinates: [68.0, 60.5],
    minzoom: 2.8,
    maxzoom: 6.8,
    category: 'tribe',
    color: '#ccfbf1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Историческая земля предков хантов (остяков), манси (вогулов) и ненцев в бассейнах Оби, Иртыша и Конды.'
  },
  {
    id: 'terr-kulaika-potchevash',
    name: 'КУЛАЙСКО-ПОТЧЕВАШСКИЕ КУЛЬТУРЫ',
    startYear: 500,
    endYear: 1200,
    coordinates: [82.0, 56.5],
    minzoom: 3.0,
    maxzoom: 7.0,
    category: 'culture',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Таежные оседлые племена охотников, рыболовов и литейщиков Средней Оби, Томи и Чулыма.'
  },
  {
    id: 'terr-kimak-khaganate',
    name: 'КИМАКСКИЙ КАГАНАТ',
    startYear: 743,
    endYear: 1035,
    coordinates: [75.0, 51.5],
    minzoom: 2.5,
    maxzoom: 6.5,
    category: 'state',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Древнетюркское кочевое государство племен кимаков и кыпчаков в бассейне Иртыша и степях Казахстана.'
  },
  {
    id: 'terr-kyrgyz-khaganate',
    name: 'КЫРГЫЗСКИЙ КАГАНАТ',
    startYear: 840,
    endYear: 1207,
    coordinates: [92.0, 55.0],
    minzoom: 2.8,
    maxzoom: 6.8,
    category: 'state',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Государство енисейских кыргызов («кыргызское великодержавие») в Минусинской котловине и верховьях Енисея.'
  },
  {
    id: 'terr-kurykans-baikal',
    name: 'ЗЕМЛИ КУРЫКАН (ПРИБАЙКАЛЬЕ)',
    startYear: 550,
    endYear: 1200,
    coordinates: [104.5, 52.8],
    minzoom: 3.0,
    maxzoom: 7.2,
    category: 'tribe',
    color: '#e2e8f0',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Племенной союз курыкан в долине Ангары и у озера Байкал, предки якутов и бурят.'
  },
  {
    id: 'terr-tungus-tribes',
    name: 'ТУНГУССКИЕ ПЛЕМЕНА (ЭВЕНКИ)',
    startYear: 500,
    endYear: 1650,
    coordinates: [115.0, 62.0],
    minzoom: 2.5,
    maxzoom: 6.5,
    category: 'tribe',
    color: '#e2e8f0',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Охотничьи и оленеводческие тунгусо-маньчжурские роды в таежных бассейнах рек Лены, Вилюя и Тунгуски.'
  },
  {
    id: 'terr-khazar-khaganate',
    name: 'ХАЗАРСКИЙ КАГАНАТ',
    startYear: 650,
    endYear: 969,
    coordinates: [46.0, 46.5],
    minzoom: 2.5,
    maxzoom: 6.8,
    category: 'state',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Могущественное тюрко-иудейское государство на Нижней Волге (столица Итиль), Дону (Саркел) и Северном Кавказе.'
  },
  {
    id: 'terr-volga-bulgaria',
    name: 'ВОЛЖСКАЯ БУЛГАРИЯ',
    startYear: 750,
    endYear: 1236,
    coordinates: [50.0, 54.8],
    minzoom: 2.8,
    maxzoom: 7.0,
    category: 'state',
    color: '#86efac',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Тюркское мусульманское государство в Волго-Камском регионе (города Великий Булгар, Биляр, Сувар).'
  },
  {
    id: 'terr-pechenegs-steppe',
    name: 'ПЕЧЕНЕЖСКИЕ КОЧЕВЬЯ',
    startYear: 880,
    endYear: 1036,
    coordinates: [37.0, 48.0],
    minzoom: 2.8,
    maxzoom: 6.8,
    category: 'tribe',
    color: '#fed7aa',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Кочевые орды печенегов в причерноморских и приазовских степях между Доном и Дунаем.'
  },
  {
    id: 'terr-polovtsy-desht-i-kipchak',
    name: 'ПОЛОВЕЦКАЯ СТЕПЬ (ДЕШТ-И-КИПЧАК)',
    startYear: 1055,
    endYear: 1240,
    coordinates: [42.0, 48.5],
    minzoom: 2.5,
    maxzoom: 6.5,
    category: 'tribe',
    color: '#fed7aa',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Кочевой мир тюркоязычных половцев (кипчаков, куманов) от Иртыша до низовьев Дуная.'
  },
  {
    id: 'terr-kievan-rus-macro',
    name: 'ДРЕВНЕРУССКОЕ ГОСУДАРСТВО (РУСЬ)',
    startYear: 862,
    endYear: 1132,
    coordinates: [32.0, 54.5],
    minzoom: 2.2,
    maxzoom: 6.0,
    category: 'state',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Единая раннефеодальная держава Рюриковичей на пути «из варяг в греки».'
  },
  {
    id: 'terr-novgorod-land',
    name: 'НОВГОРОДСКАЯ ЗЕМЛЯ',
    startYear: 862,
    endYear: 1478,
    coordinates: [33.5, 59.0],
    minzoom: 3.0,
    maxzoom: 7.2,
    category: 'principality',
    color: '#bfdbfe',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Владения Великого Новгорода: от Балтики до Белого моря и Северного Урала.'
  },
  {
    id: 'terr-rostov-suzdal-merya',
    name: 'ЗЕМЛЯ МЕРИ И РОСТОВСКАЯ ЗЕМЛЯ',
    startYear: 800,
    endYear: 1157,
    coordinates: [39.5, 57.0],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'principality',
    color: '#bfdbfe',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Финно-угорские племена мери и славянские колонисты в Волго-Окском междуречье.'
  },
  {
    id: 'terr-vyatichi-land',
    name: 'ЗЕМЛИ ВЯТИЧЕЙ',
    startYear: 800,
    endYear: 1150,
    coordinates: [36.0, 53.5],
    minzoom: 3.8,
    maxzoom: 7.5,
    category: 'tribe',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Восточнославянский племенной союз бассейна Верхней и Средней Оки.'
  },
  {
    id: 'terr-muroma-meshchera',
    name: 'ЗЕМЛИ МУРОМЫ, МЕЩЕРЫ И МОРДВЫ',
    startYear: 600,
    endYear: 1250,
    coordinates: [43.5, 54.8],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'tribe',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Поволжские финно-угорские племена в бассейне рек Оки, Цны и Мокши.'
  },
  {
    id: 'terr-balhae-state',
    name: 'ГОСУДАРСТВО БОХАЙ',
    startYear: 698,
    endYear: 926,
    coordinates: [131.5, 43.5],
    minzoom: 3.2,
    maxzoom: 7.0,
    category: 'state',
    color: '#fbcfe8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Тунгусо-маньчжурское раннесредневековое государство в Приморье и Маньчжурии.'
  },
  {
    id: 'terr-liao-empire',
    name: 'ИМПЕРИЯ ЛЯО (КИДАНИ)',
    startYear: 916,
    endYear: 1125,
    coordinates: [118.0, 46.0],
    minzoom: 2.8,
    maxzoom: 6.8,
    category: 'state',
    color: '#fbcfe8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Кочевая империя монголоязычных киданей в Забайкалье, Маньчжурии и Северном Китае.'
  },

  // =========================================================================
  // 3. ЭПОХА ЗОЛОТОЙ ОРДЫ И ФЕОДАЛЬНОЙ РАЗДРОБЛЕННОСТИ (1223 — 1500 гг.)
  // =========================================================================
  {
    id: 'terr-golden-horde',
    name: 'УЛУС ДЖУЧИ (ЗОЛОТАЯ ОРДА)',
    startYear: 1242,
    endYear: 1480,
    coordinates: [48.0, 48.5],
    minzoom: 2.0,
    maxzoom: 5.8,
    category: 'horde',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Монголо-татарское государство хана Батыя от Иртыша до Дуная (столица Сарай).'
  },
  {
    id: 'terr-vladimir-suzdal',
    name: 'ВЛАДИМИРСКОЕ ВЕЛИКОЕ КНЯЖЕСТВО',
    startYear: 1157,
    endYear: 1389,
    coordinates: [40.5, 56.5],
    minzoom: 3.5,
    maxzoom: 7.2,
    category: 'principality',
    color: '#bfdbfe',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Главный политический центр Северо-Восточной Руси (Владимир, Суздаль, Переславль-Залесский).'
  },
  {
    id: 'terr-moscow-principality',
    name: 'ВЕЛИКОЕ КНЯЖЕСТВО МОСКОВСКОЕ',
    startYear: 1283,
    endYear: 1547,
    coordinates: [37.6, 55.7],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'principality',
    color: '#bfdbfe',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Центр объединения русских земель под началом Даниила Александровича, Ивана Калиты и Дмитрия Донского.'
  },
  {
    id: 'terr-perm-great',
    name: 'ПЕРМЬ ВЕЛИКАЯ',
    startYear: 1323,
    endYear: 1505,
    coordinates: [56.5, 60.0],
    minzoom: 3.5,
    maxzoom: 7.2,
    category: 'principality',
    color: '#a7f3d0',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Историческая коми-пермяцкая земля в Верхнем Прикамье (Чердынь).'
  },
  {
    id: 'terr-siberian-yurt',
    name: 'СИБИРСКИЙ (ТАЙБУГИНСКИЙ) ЮРТ',
    startYear: 1250,
    endYear: 1468,
    coordinates: [66.0, 57.0],
    minzoom: 3.2,
    maxzoom: 7.0,
    category: 'horde',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Тюрко-угорское княжество тайбугинов в Западной Сибири со столицей Чинги-Тура (ныне Тюмень).'
  },

  // =========================================================================
  // 4. РУССКОЕ ЦАРСТВО И СИБИРСКИЕ ХАНСТВА (1500 — 1700 гг.)
  // =========================================================================
  {
    id: 'terr-tsardom-of-russia',
    name: 'РУССКОЕ ЦАРСТВО',
    startYear: 1547,
    endYear: 1721,
    coordinates: [40.0, 57.0],
    minzoom: 2.2,
    maxzoom: 5.5,
    category: 'state',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Единое суверенное Российское государство от венчания Ивана Грозного до провозглашения Империи Петром I.'
  },
  {
    id: 'terr-kazan-khanate',
    name: 'КАЗАНСКОЕ ХАНСТВО',
    startYear: 1438,
    endYear: 1552,
    coordinates: [49.5, 55.5],
    minzoom: 3.5,
    maxzoom: 7.2,
    category: 'horde',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Татарское государство в Среднем Поволжье и Прикамье, возникшее после распада Золотой Орды.'
  },
  {
    id: 'terr-astrakhan-khanate',
    name: 'АСТРАХАНСКОЕ ХАНСТВО',
    startYear: 1459,
    endYear: 1556,
    coordinates: [48.0, 46.5],
    minzoom: 3.5,
    maxzoom: 7.2,
    category: 'horde',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Осколок Золотой Орды в низовьях Волги вокруг города Хаджи-Тархан.'
  },
  {
    id: 'terr-siberian-khanate',
    name: 'СИБИРСКОЕ ХАНСТВО',
    startYear: 1468,
    endYear: 1598,
    coordinates: [67.0, 58.0],
    minzoom: 3.0,
    maxzoom: 6.8,
    category: 'horde',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Тюркское государство хана Кучума со столицей Искер (Кашлык) на Иртыше.'
  },
  {
    id: 'terr-nogai-horde',
    name: 'НОГАЙСКАЯ ОРДА',
    startYear: 1440,
    endYear: 1634,
    coordinates: [52.0, 49.5],
    minzoom: 3.0,
    maxzoom: 6.8,
    category: 'horde',
    color: '#fed7aa',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Кочевое тюркское объединение в степях между Волгой и рекой Урал (Яик).'
  },
  {
    id: 'terr-pegaia-horde',
    name: 'ПЕГАЯ ОРДА (СЕЛЬКУПЫ)',
    startYear: 1500,
    endYear: 1610,
    coordinates: [81.5, 58.5],
    minzoom: 3.5,
    maxzoom: 7.5,
    category: 'tribe',
    color: '#cbd5e1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Племенное объединение самодийцев-селькупов во главе с князем Воней в бассейне рек Средней Оби, Томи и Парабели.'
  },
  {
    id: 'terr-crimean-khanate',
    name: 'КРЫМСКОЕ ХАНСТВО',
    startYear: 1441,
    endYear: 1783,
    coordinates: [34.0, 45.3],
    minzoom: 3.5,
    maxzoom: 7.2,
    category: 'state',
    color: '#fde68a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Государство династии Гераев в Крыму и Причерноморских степях (Бахчисарай).'
  },
  {
    id: 'terr-dzhungar-khanate',
    name: 'ДЖУНГАРСКОЕ ХАНСТВО',
    startYear: 1635,
    endYear: 1758,
    coordinates: [85.0, 46.5],
    minzoom: 2.8,
    maxzoom: 6.5,
    category: 'state',
    color: '#fef08a',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Мощное кочевое ойратское (монгольское) государство в Джунгарии, на Алтае и в Семиречье.'
  },
  {
    id: 'terr-buryat-tribes',
    name: 'ЗЕМЛИ БУРЯТСКИХ РОДОВ',
    startYear: 1400,
    endYear: 1750,
    coordinates: [107.0, 52.0],
    minzoom: 3.2,
    maxzoom: 7.0,
    category: 'tribe',
    color: '#e2e8f0',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Кочевые бурятские роды (булагаты, эхириты, хоринцы) вокруг Байкала и в долине Селенги.'
  },
  {
    id: 'terr-sakha-yakut-tribes',
    name: 'ЗЕМЛИ ЯКУТСКИХ УЛУСОВ (САХА)',
    startYear: 1300,
    endYear: 1700,
    coordinates: [129.5, 62.5],
    minzoom: 2.8,
    maxzoom: 6.8,
    category: 'tribe',
    color: '#ccfbf1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Тюркоязычный народ саха в среднем течении реки Лены (долина Туймаада).'
  },
  {
    id: 'terr-chukchi-koryak',
    name: 'ЗЕМЛИ ЧУКЧЕЙ И КОРЯКОВ',
    startYear: 1000,
    endYear: 1850,
    coordinates: [170.0, 65.0],
    minzoom: 2.5,
    maxzoom: 6.5,
    category: 'tribe',
    color: '#ccfbf1',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Оленные и морские арктические охотники Чукотки и Камчатки.'
  },

  // =========================================================================
  // 5. ИМПЕРСКИЙ ПЕРИОД: ГУБЕРНИИ И НАМЕСТНИЧЕСТВА (1708 — 1917 гг.)
  // =========================================================================
  {
    id: 'terr-siberian-gubernia',
    name: 'СИБИРСКАЯ ГУБЕРНИЯ',
    startYear: 1708,
    endYear: 1782,
    coordinates: [78.0, 58.0],
    minzoom: 2.5,
    maxzoom: 6.0,
    category: 'gubernia',
    color: '#94a3b8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Учреждена указом Петра I в 1708 г. от Урала до Камчатки со столицей в Тобольске.'
  },
  {
    id: 'terr-tobolsk-gubernia',
    name: 'ТОБОЛЬСКАЯ ГУБЕРНИЯ',
    startYear: 1796,
    endYear: 1920,
    coordinates: [68.5, 59.5],
    minzoom: 3.2,
    maxzoom: 6.8,
    category: 'gubernia',
    color: '#94a3b8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Губерния Российской империи в Западной Сибири (Тобольск, Тюмень, Сургут, Березов, Курган).'
  },
  {
    id: 'terr-tomsk-gubernia',
    name: 'ТОМСКАЯ ГУБЕРНИЯ',
    startYear: 1804,
    endYear: 1925,
    coordinates: [84.0, 55.5],
    minzoom: 3.2,
    maxzoom: 6.8,
    category: 'gubernia',
    color: '#94a3b8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Губерния в бассейнах Оби и Томи (Томск, Барнаул, Кузнецк, Колывань, позже Ново-Николаевск).'
  },
  {
    id: 'terr-yeniseysk-gubernia',
    name: 'ЕНИСЕЙСКАЯ ГУБЕРНИЯ',
    startYear: 1822,
    endYear: 1925,
    coordinates: [93.0, 57.5],
    minzoom: 3.2,
    maxzoom: 6.8,
    category: 'gubernia',
    color: '#94a3b8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Губерния Восточной Сибири по реке Енисей (центр Красноярск, Минусинск, Енисейск, Ачинск).'
  },
  {
    id: 'terr-irkutsk-gubernia',
    name: 'ИРКУТСКАЯ ГУБЕРНИЯ',
    startYear: 1764,
    endYear: 1926,
    coordinates: [104.0, 55.0],
    minzoom: 3.0,
    maxzoom: 6.8,
    category: 'gubernia',
    color: '#94a3b8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Главная губерния Восточной Сибири и Прибайкалья (центр Иркутск, резиденция генерал-губернатора).'
  },
  {
    id: 'terr-steppe-general-governorship',
    name: 'СТЕПНОЕ ГЕНЕРАЛ-ГУБЕРНАТОРСТВО',
    startYear: 1882,
    endYear: 1918,
    coordinates: [72.0, 50.0],
    minzoom: 2.8,
    maxzoom: 6.5,
    category: 'gubernia',
    color: '#94a3b8',
    haloColor: 'rgba(10, 15, 26, 0.95)',
    description: 'Военно-административный округ Российской империи (Акмолинская и Семипалатинская области).'
  }
];

/**
 * Returns a GeoJSON FeatureCollection of historical territories active during `selectedYear`.
 *
 * @param {number|null} selectedYear - Historical year on timeline
 * @returns {GeoJSON.FeatureCollection}
 */
export function getHistoricalTerritoriesFeatureCollection(selectedYear = null) {
  if (selectedYear == null || !Number.isFinite(selectedYear)) {
    return { type: 'FeatureCollection', features: [] };
  }

  // Modern era (1922+ / USSR and Russian Federation): modern administrative borders take over
  if (selectedYear >= 1922) {
    return { type: 'FeatureCollection', features: [] };
  }

  const activeTerritories = HISTORICAL_TERRITORIES.filter(
    (t) => selectedYear >= t.startYear && selectedYear <= t.endYear
  );

  const features = activeTerritories.map((t) => ({
    type: 'Feature',
    id: t.id,
    properties: {
      territoryId: t.id,
      name: t.name,
      category: t.category,
      startYear: t.startYear,
      endYear: t.endYear,
      minzoom: t.minzoom,
      maxzoom: t.maxzoom,
      color: t.color || '#fef08a',
      haloColor: t.haloColor || 'rgba(10, 15, 26, 0.95)',
      description: t.description || '',
    },
    geometry: {
      type: 'Point',
      coordinates: t.coordinates,
    },
  }));

  return {
    type: 'FeatureCollection',
    features,
  };
}
