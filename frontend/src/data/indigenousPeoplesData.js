/**
 * Indigenous Peoples, Tribes and Clan Federations Dataset for MIRA Atlas.
 *
 * Provides comprehensive ethnographic, cultural, and historical records for peoples
 * and tribes across Africa, North and South America, Siberia/North Eurasia, and Australia/Oceania
 * who lived on the continents outside or prior to centralized state borders.
 *
 * Each record specifies:
 * - id: unique identifier
 * - name, originalName: Russian name and native endonym
 * - continent, region: geographical homeland
 * - coordinates: [longitude, latitude]
 * - startYear, endYear: historical period of tribal autonomy / presence
 * - markerShape: 'square' (settled horticulturists, tribal confederacies, mound builders)
 *              | 'circle' (nomadic pastoralists, hunter-gatherers, animists, navigators)
 * - color: cartographic accent color
 * - lifestyle: economic & subsistence type
 * - languageFamily: linguistic classification
 * - socialStructure: clan and tribal organization
 * - description: deep scholarly ethnographic narrative
 * - imageUrl, imageCaption, imageAttribution: verified archival / museum / petroglyph artwork
 * - freefieldPrompt: optimized historical prompt for local Freefield AI Studio generation
 */

export const INDIGENOUS_PEOPLES = [
  // =========================================================================
  // 1. АФРИКА (AFRICA)
  // =========================================================================
  {
    id: "tribe-san-bushmen",
    name: "Бушмены (Сан)",
    originalName: "Sān / ǃKung / Khomani",
    continent: "Африка",
    region: "Пустыня Калахари · Намибия, Ботсвана, ЮАР",
    coordinates: [22.5, -23.0],
    startYear: -20000,
    endYear: 2024,
    markerShape: "circle",
    color: "#f59e0b",
    lifestyle: "Охотники-собиратели засушливых саванн и пустынь",
    languageFamily: "Койсанские языки (знаменитые щелкающие звуки / клики)",
    socialStructure: "Эгалитарные мобильные группы из 20–50 сородичей без вождей",
    description:
      "Бушмены (сан) — древнейшее автохтонное население Южной Африки с уникальной генетической линией, уходящей к истокам человечества более чем на 100 000 лет. Непревзойденные следопыты, использующие легкие луки со стрелами, наконечники которых смазываются ядом личинок жука Diamphidia. Воду хранят в скорлупе страусиных яиц, закопанных в песок.",
    culturalLegacy:
      "Грандиозный массив наскальной живописи Драконовых гор и плато Твифелфонтейн (ЮНЕСКО). Трикстерские мифы о богомоле Цагне, ритуальные трансовые танцы исцеления вокруг костра («танец жирафа»).",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/San_rock_art_Drakensberg.jpg/1280px-San_rock_art_Drakensberg.jpg",
    imageCaption:
      "Полихромная наскальная живопись бушменов сан с изображением священных антилоп канна и танцоров (Драконовы горы / ЮНЕСКО)",
    imageAttribution: "Всемирное наследие ЮНЕСКО / Парк Дракенсберг",
    freefieldPrompt:
      "Authentic historical ethnographic photo of San Bushmen elders hunting in the red dunes of Kalahari desert with traditional wooden bows, quiver, ostrich eggshells, dramatic natural sunlight, 8k, documentary photography"
  },
  {
    id: "tribe-pygmies-mbuti",
    name: "Пигмеи (Мбути и Бака)",
    originalName: "Bambuti / BaAka",
    continent: "Африка",
    region: "Экваториальные дождевые леса бассейна реки Конго (Итури)",
    coordinates: [28.5, 1.2],
    startYear: -10000,
    endYear: 2024,
    markerShape: "circle",
    color: "#10b981",
    lifestyle: "Кочевые охотники-собиратели первичных дождевых лесов",
    languageFamily: "Пигмейские диалекты центральносуданской и бантуской семей",
    socialStructure: "Семейные группы; культ Леса как живого и любящего родителя",
    description:
      "Пигмеи мбути и бака — коренные хранители экваториальных джунглей Итури и бассейна Конго. Отличаются фенотипической низкорослостью (до 150 см), выработанной тысячелетиями эволюции в условиях густого полога тропического леса. Охотятся на антилоп дукеров с помощью плетеных сетей длиной до 100 метров и коротких копий.",
    culturalLegacy:
      "Уникальное полифоническое хоровое пение без слов с техникой йодля, признанное ЮНЕСКО шедевром нематериального наследия («песни Молимо» для пробуждения духа Леса), легкие купольные хижины из прутьев и листьев монгонго.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Mbuti_pygmies_Ituri_1930.jpg/1280px-Mbuti_pygmies_Ituri_1930.jpg",
    imageCaption:
      "Архивная фотография охотников народа мбути с традиционными луками и сетями в лесу Итури (Конго, ок. 1930 г.)",
    imageAttribution: "Американский музей естественной истории / Музейный архив",
    freefieldPrompt:
      "Historical documentary photography of Mbuti Pygmy family building dome leaf hut in dense misty Congo rainforest, dappled equatorial sunlight, authentic woven net, ethnographic realism, 8k"
  },
  {
    id: "tribe-bantu-expansion",
    name: "Народы Банту (Великая миграция)",
    originalName: "Abantu («Люди»)",
    continent: "Африка",
    region: "От Камерунского нагорья через бассейн Конго до Великих Озер",
    coordinates: [20.0, -4.5],
    startYear: -1500,
    endYear: 1800,
    markerShape: "square",
    color: "#8b5cf6",
    lifestyle: "Подсечно-огневое земледелие (ямс, бананы, масличная пальма) и металлургия железа",
    languageFamily: "Языки банту (бенуэ-конголезская макросемья)",
    socialStructure: "Вождества, родовые кланы и союзы территориальных общин",
    description:
      "Великая миграция банту — одно из самых масштабных демографических событий в истории Земли. Овладев сыродутным способом выплавки железа и земледелием около 1500 г. до н. э. на границе современных Нигерии и Камеруна, народы банту на протяжении двух тысячелетий заселили большую часть Центральной, Восточной и Южной Африки, ассимилировав автохтонные группы охотников-собирателей.",
    culturalLegacy:
      "Распространение железоделательного мастерства, терракотовые статуэтки культуры Уреве, сложные ритуальные маски предков и клановая система почитания духов земли.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Luba_shankadi_neckrest.jpg/800px-Luba_shankadi_neckrest.jpg",
    imageCaption:
      "Резной деревянный церемониальный подголовник мастеров банту (культура Луба, Центральная Африка)",
    imageAttribution: "Королевский музей Центральной Африки (Тервюрен)",
    freefieldPrompt:
      "Archaeological cinematic view of early Bantu ironworkers forging bloomery iron furnace in ancient African savannah near forest edge, molten orange metal glow, traditional tools, 8k"
  },
  {
    id: "tribe-dogon",
    name: "Догоны",
    originalName: "Dogon",
    continent: "Африка",
    region: "Плато и отвесный скальный уступ Бандиагара · Мали",
    coordinates: [-3.6, 14.3],
    startYear: 1000,
    endYear: 2024,
    markerShape: "square",
    color: "#d97706",
    lifestyle: "Террасное земледелие (просо, лук), ткачество и резьба по дереву",
    languageFamily: "Догонские языки (изолированная ветвь нигеро-конголезской семьи)",
    socialStructure: "Патрилинейные кланы во главе со священным старейшиной — Огоном",
    description:
      "Догоны — легендарный народ плато Бандиагара, укрывшийся в неприступных расщелинах скал от мусульманских завоевателей и работорговцев. Всемирно известны сложнейшей эзотерической космогонией: мифами о сотворении мира богом Амма, близнецах-демиургах Номмо и глубокими астрономическими знаниями о звездной системе Сириуса (Сиги толо).",
    culturalLegacy:
      "Глинобитные многоярусные зернохранилища с коническими соломенными крышами, общинный дом старейшин того-на с низкой крышей, знаменитые антропоморфные ритуальные маски канага и многометровые маски сириге.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Bandiagara_Dogon_village.jpg/1280px-Bandiagara_Dogon_village.jpg",
    imageCaption:
      "Деревня догонов с глиняными амбарами под отвесным 500-метровым обрывом уступа Бандиагара (Мали / ЮНЕСКО)",
    imageAttribution: "Всемирное наследие ЮНЕСКО / Культурный ландшафт Бандиагара",
    freefieldPrompt:
      "Atmospheric photography of ancient Dogon cliffside village built into the sandstone cliffs of Bandiagara, wooden toguna meeting house with carved pillars, warm late afternoon African light, 8k"
  },
  {
    id: "tribe-tuareg",
    name: "Туареги (Кель Тамашек)",
    originalName: "Kel Tamasheq / ⴾⵍ ⵜⵎⵛⵈ",
    continent: "Африка",
    region: "Центральная и Западная Сахара · Массивы Ахаггар, Аир, Тибести",
    coordinates: [5.5, 23.0],
    startYear: 400,
    endYear: 2024,
    markerShape: "circle",
    color: "#0284c7",
    lifestyle: "Кочевое верблюдоводство и охрана транс-сахарских караванных путей",
    languageFamily: "Берберские языки (письменность тифинаг)",
    socialStructure: "Матрилинейное общество во главе с аменокалем; знаменитые «синие люди пустыни»",
    description:
      "Туареги — властелины бескрайней Сахары. В отличие от большинства мусульманских народов, у туарегов лицо закрывают мужчины специальным синим покрывалом тагельмустом («лисам»), тогда как женщины пользуются высоким социальным статусом, владеют имуществом и хранят древнюю письменность тифинаг.",
    culturalLegacy:
      "Мастерство верховой езды на мехари (белых верблюдах), мечи такуба с крестовидными эфесами, серебряные ювелирные амулеты «Южный крест» (крест Агадеса) и поэтические собрания ахаль.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Tuareg_caravan_Sahara.jpg/1280px-Tuareg_caravan_Sahara.jpg",
    imageCaption:
      "Караван туарегов в синих покрывалах пересекает дюны Эрг-Шебби в лучах заката",
    imageAttribution: "Архив этнографических экспедиций Сахары",
    freefieldPrompt:
      "Cinematic realistic portrait of Tuareg rider in deep indigo blue robes and tagelmust veil riding white racing camel across Sahara desert sand dunes, sharp golden hour side-lighting, 8k"
  },
  {
    id: "tribe-maasai",
    name: "Масаи",
    originalName: "Maa / Maasai",
    continent: "Африка",
    region: "Великая рифтовая долина · Кения и северная Танзания",
    coordinates: [36.2, -1.8],
    startYear: 1500,
    endYear: 2024,
    markerShape: "circle",
    color: "#dc2626",
    lifestyle: "Полукочевые скотоводы саванн (зебу)",
    languageFamily: "Нилотские языки (восточносуданская семья)",
    socialStructure: "Возрастные классы; элитная каста воинов-моранов во главе с пророком-олойбони",
    description:
      "Масаи верят, что верховный бог Энкаи даровал им весь крупный рогатый скот мира. Воины-мораны с длинными волосами, заплетенными в косы и окрашенными охрой, славились бесстрашием в схватках со львами, вооруженные копьем с длинным листовидным наконечником и щитом из кожи буйвола.",
    culturalLegacy:
      "Танец прыжков адуму («прыжковый танец воинов»), яркие алые накидки шука, бисерные ожерелья и браслеты со сложными геометрическими кодами статуса, круглые укрепленные деревни бома из колючего кустарника.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Maasai_warriors_Kenya.jpg/1280px-Maasai_warriors_Kenya.jpg",
    imageCaption:
      "Воины-мораны народа масаи в традиционных алых одеяниях шука с копьями на фоне саванны Серенгети",
    imageAttribution: "Национальные парки Кении и Танзании",
    freefieldPrompt:
      "Striking documentary photograph of young Maasai warriors in red shuka shawls holding spears, standing tall in golden East African savannah at sunrise with Mount Kilimanjaro in distance, 8k"
  },

  // =========================================================================
  // 2. СЕВЕРНАЯ АМЕРИКА (NORTH AMERICA)
  // =========================================================================
  {
    id: "tribe-iroquois",
    name: "Ирокезы (Лига Хауденосауни)",
    originalName: "Haudenosaunee («Люди Длинного Дома»)",
    continent: "Северная Америка",
    region: "Леса Северо-Востока · Район Великих озер и штат Нью-Йорк",
    coordinates: [-76.0, 43.0],
    startYear: 1142,
    endYear: 1800,
    markerShape: "square",
    color: "#4f46e5",
    lifestyle: "Подсечно-огневое земледелие («Три сестры»: кукуруза, фасоль, тыква) и охота",
    languageFamily: "Ирокезские языки",
    socialStructure: "Матрилинейная конфедерация Пяти (позже Шести) наций: сенека, кайюга, онондага, онайда, мохоки",
    description:
      "Лига Хауденосауни — одна из древнейших непрерывных демократических конфедераций в мире. Основана Великим Миротворцем Деганавидой и Гайаватой на принципах «Великого Закона Мира» (Гаянешрагова). Старейшины-матери родов (клановые матери) обладали правом вето и назначали вождей-сахемов.",
    culturalLegacy:
      "Длинные дома из коры вяза (до 60 м длиной), пояса из священных раковин вампум, служившие дипломатическими договорами и исторической летописью, деревянные маски Ложных Лиц («Общество Ложных Лиц»).",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Hiawatha_Belt.svg/1280px-Hiawatha_Belt.svg.png",
    imageCaption:
      "Пояс Гайаваты из бусин вампум — символ священного союза пяти наций Лиги Хауденосауни под кроной Древа Мира",
    imageAttribution: "Совет вождей Хауденосауни / Смитсоновский национальный музей американских индейцев",
    freefieldPrompt:
      "Historical oil painting of Haudenosaunee Iroquois council inside huge bark longhouse with smoking central hearth, clan mothers and sachem chiefs deliberating over wampum belts, cinematic realism, 8k"
  },
  {
    id: "tribe-sioux-lakota",
    name: "Сиу (Лакота, Дакота, Накота)",
    originalName: "Očhéthi Šakówiŋ («Семь Очагов Совета»)",
    continent: "Северная Америка",
    region: "Великие Равнины · Бассейн реки Миссури и Блэк-Хилс",
    coordinates: [-101.5, 44.5],
    startYear: 1500,
    endYear: 1890,
    markerShape: "circle",
    color: "#ea580c",
    lifestyle: "Кочевые конные охотники на американского бизона",
    languageFamily: "Сиуанские языки",
    socialStructure: "Кочевые общины (тиошпайе); военные общества воинов («Лисы», «Сильные Сердца»)",
    description:
      "Лакота — легендарные всадники Великих Равнин. После приручения мустангов в XVIII веке создали яркую мобильную культуру охоты на миллионные стада бизонов. Священные Черные Холмы (Паха Сапа) почитались как духовное сердце Вселенной и обитель Вакан Танка (Великого Духа).",
    culturalLegacy:
      "Конические переносные палатки типи из бизоньих шкур, священный Танец Солнца (Wiwaŋyaŋg Wačhípi), головные уборы из перьев орла за боевые подвиги, летописи на шкурах («счет зим»).",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Sitting_Bull_in_feathered_war_bonnet_by_DF_Barry_1885.jpg/800px-Sitting_Bull_in_feathered_war_bonnet_by_DF_Barry_1885.jpg",
    imageCaption:
      "Верховный вождь и духовный лидер народа лакота Татанка Ийотаке (Сидящий Бык) в военном уборе (архивное фото 1885 г.)",
    imageAttribution: "Смитсоновский институт / Библиотека Конгресса США",
    freefieldPrompt:
      "Authentic archive photograph portrait of 19th-century Lakota Sioux war chief on horseback with eagle feather war bonnet, expansive South Dakota prairie, dramatic stormy sky, 8k"
  },
  {
    id: "tribe-inuit",
    name: "Эскимосы (Инуиты и Юпики)",
    originalName: "Inuit («Настоящие люди»)",
    continent: "Северная Америка",
    region: "Арктическое побережье от Аляски и Канадского архипелага до Гренландии",
    coordinates: [-95.0, 68.0],
    startYear: -2500,
    endYear: 2024,
    markerShape: "circle",
    color: "#06b6d4",
    lifestyle: "Морские охотники на китов, моржей, тюленей и сухопутные охотники на карибу",
    languageFamily: "Эскимосско-алеутские языки",
    socialStructure: "Сплоченные арктические стойбища; духовные наставники ангаккуки (шаманы)",
    description:
      "Инуиты совершили невероятный технологический подвиг, приспособившись к жизни в экстремальной ледяной Арктике. Создали скоростные каркасные кожаные лодки каяки и большие вместительные умиаки, собачьи упряжки со снеговыми санями (коматик), гарпуны с отделяющимися наконечниками и защитные очки от снежной слепоты из моржовой кости.",
    culturalLegacy:
      "Снежные купольные хижины иглу, каменные навигационные ориентиры инуксук в форме человека, теплая глухая одежда парка и анорак из шкур нерпы и песца, миниатюрная резьба по клыку моржа.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Inukshuk_Foxe_Peninsula.jpg/1280px-Inukshuk_Foxe_Peninsula.jpg",
    imageCaption:
      "Традиционный каменный инуксук на скалистом мысе полуострова Фокс (Баффинова Земля, Канадская Арктика)",
    imageAttribution: "Канадский музей истории / Национальные парки Канады",
    freefieldPrompt:
      "Historical arctic documentary photography of Inuit hunter in fur parka with bone harpoon standing beside traditional igloo under vibrant dancing green Aurora Borealis Northern Lights, 8k"
  },
  {
    id: "tribe-navajo",
    name: "Навахо (Динэ)",
    originalName: "Diné («Люди»)",
    continent: "Северная Америка",
    region: "Плато Колорадо · Аризона, Нью-Мексико, Юта (Четыре Угла)",
    coordinates: [-109.5, 36.2],
    startYear: 1200,
    endYear: 2024,
    markerShape: "circle",
    color: "#0d9488",
    lifestyle: "Овцеводство, земледелие, ткачество и серебряное ювелирное дело",
    languageFamily: "Языки на-дене (атабаскская ветвь)",
    socialStructure: "Матрилинейные кланы; духовный баланс «Хожо» (красота и гармония мира)",
    description:
      "Навахо переселились на Юго-Запад из субарктической Канады около XIII века. Усвоив земледелие у древних пуэбло, они создали уникальный уклад. Священная земля Динета ограничена четырьмя священными горами, в пределах которой человек обязан жить в гармонии Хожо.",
    culturalLegacy:
      "Шедевры ткачества шерстяных ковров с геометрическими узорами, священная живопись цветным песком (для целительных церемоний Синг), бирюзовые украшения в серебре, восьмиугольные деревянно-глиняные жилища хоганы.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Navajo_weaver_1904.jpg/1280px-Navajo_weaver_1904.jpg",
    imageCaption:
      "Мастерица навахо за традиционным ткацким станком возле хогана в каньоне де Шейи (фото Эдварда Кёртиса, 1904 г.)",
    imageAttribution: "Библиотека Конгресса США / Коллекция Эдварда С. Кёртиса",
    freefieldPrompt:
      "Historical portrait of 19th-century Navajo weaver in red rock Monument Valley weaving intricate geometric wool blanket on outdoor upright loom, Edward Curtis style lighting, 8k"
  },
  {
    id: "tribe-pueblo-anasazi",
    name: "Пуэбло (Анасази)",
    originalName: "Ancestral Puebloans / Hopi / Zuni",
    continent: "Северная Америка",
    region: "Каньоны Юго-Запада · Меса-Верде, Чако-Каньон, Таос-Пуэбло",
    coordinates: [-108.5, 37.2],
    startYear: -500,
    endYear: 1600,
    markerShape: "square",
    color: "#b45309",
    lifestyle: "Ирригационное террасное земледелие засушливых каньонов, гончарство",
    languageFamily: "Пуэблосские изоляты, хопи (юто-ацтекская), зуни",
    socialStructure: "Матрилокальные кланы, тайные жреческие общества (культ кукол качина)",
    description:
      "Древние пуэбло (анасази) — выдающиеся архитекторы каньонов Северной Америки. В XII веке они воздвигли в расселинах отвесных скал многоэтажные каменные города («скальные дворцы»), в которых сотни помещений соединялись лестницами и переходами.",
    culturalLegacy:
      "Скальный дворец Меса-Верде, Пуэбло-Бонито в каньоне Чако (крупнейшее здание Северной Америки до XIX века), круглые церемониальные подземные святилища кивы, изысканная черно-белая полихромная керамика.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Cliff_Palace_Mesa_Verde.jpg/1280px-Cliff_Palace_Mesa_Verde.jpg",
    imageCaption:
      "Многоэтажный скальный каменный город Клифф-Палас (Скальный Дворец) в нише песчаникового каньона Меса-Верде (ЮНЕСКО)",
    imageAttribution: "Служба национальных парков США / ЮНЕСКО",
    freefieldPrompt:
      "Breathtaking wide-angle view of prehistoric Ancestral Pueblo stone cliff dwellings built inside a massive sandstone cavern at Mesa Verde, warm desert sunset glow, 8k architectural archaeology"
  },

  // =========================================================================
  // 3. ЮЖНАЯ АМЕРИКА (SOUTH AMERICA)
  // =========================================================================
  {
    id: "tribe-tupi-guarani",
    name: "Тупи-Гуарани",
    originalName: "Tupinambá / Guaraní",
    continent: "Южная Америка",
    region: "Атлантическое побережье Бразилии и бассейны рек Парана и Парагвай",
    coordinates: [-48.0, -22.0],
    startYear: -500,
    endYear: 1800,
    markerShape: "square",
    color: "#16a34a",
    lifestyle: "Подсечно-огневое лесное земледелие (маниок, батат), охота и рыболовство",
    languageFamily: "Языки тупи-гуарани",
    socialStructure: "Родовые укрепленные поселения (малоки из пальмовых листьев); культ «Земли без Зла»",
    description:
      "Народы тупи-гуарани к приходу европейцев заселяли тысячи километров атлантического побережья Южной Америки. Их мировоззрение определялось духовным поиском «Иви Мареэй» — Земли без Зла, вечной обители бессмертия и изобилия, ради которой целые племена предпринимали многолетние религиозные странствия через континент.",
    culturalLegacy:
      "Селекция культур маниока, арахиса и каучука, изготовление гамаков (ини), филигранное перьевое искусство вождей (короны из перьев туканов и попугаев ара), ритуальные антропофагические обряды преодоления страха смерти.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Albert_Eckhout_Tapuya_1641.jpg/800px-Albert_Eckhout_Tapuya_1641.jpg",
    imageCaption:
      "Историческое полотно Альберта Экхаута: воин коренных народов Бразилии с луком и дротиками (1641 г.)",
    imageAttribution: "Национальный музей Дании (Копенгаген)",
    freefieldPrompt:
      "Historical painting of Tupinamba indigenous chieftain wearing bright yellow and red macaw feather headdress standing by Amazonian coastal river, lush tropical vegetation, cinematic realism, 8k"
  },
  {
    id: "tribe-yanomami",
    name: "Яномами",
    originalName: "Yanomamö",
    continent: "Южная Америка",
    region: "Горные дождевые леса границы Венесуэлы и Бразилии (бассейн Ориноко)",
    coordinates: [-64.5, 2.5],
    startYear: -3000,
    endYear: 2024,
    markerShape: "circle",
    color: "#059669",
    lifestyle: "Подсечно-переложное тропическое садоводство (плантаны, таро) и охота",
    languageFamily: "Яномамская языковая семья (лингвистический изолят)",
    socialStructure: "Эгалитарное общинное поселение внутри единого гигантского дома — шабоно",
    description:
      "Яномами — один из наиболее изолированных коренных народов бассейна Амазонии, сохранивший традиционный первобытный уклад в верховьях рек Ориноко и Риу-Бранку. Все жители деревни (до 400 человек) проживают в огромной круговой коллективной хижине шабоно с открытым центральным двором для ритуалов.",
    culturalLegacy:
      "Шаманские практики общения с духами природы хекура с использованием священного растительного порошка якоана, плетеные хлопковые гамаки, охота с трубками и ядом кураре.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Yanomami_Shabono_Aerial.jpg/1280px-Yanomami_Shabono_Aerial.jpg",
    imageCaption:
      "Аэрофотосъемка круговой общинной хижины шабоно народа яномами среди девственного амазонского леса",
    imageAttribution: "Survival International / Этнографический архив Амазонии",
    freefieldPrompt:
      "Aerial view of Yanomami indigenous round communal shabono village nestled inside emerald green pristine Amazonian canopy, smoke rising from family hearths, documentary photography, 8k"
  },
  {
    id: "tribe-mapuche",
    name: "Мапуче (Арауканы)",
    originalName: "Mapuche («Люди Земли»)",
    continent: "Южная Америка",
    region: "Леса и предгорья Южных Анд · Центральный и южный Чили, Патагония",
    coordinates: [-72.5, -38.5],
    startYear: 500,
    endYear: 1883,
    markerShape: "square",
    color: "#dc2626",
    lifestyle: "Земледелие, ламоводство, конное скотоводство и серебряное ремесло",
    languageFamily: "Язык мапудунгун (изолят)",
    socialStructure: "Клановые союзы (реуэ) во главе с военными вождями — токи; жрицы-шаманки мачи",
    description:
      "Мапуче — легендарный народ-воин, единственный в обеих Америках, который не покорился ни могущественной Империи Инков (остановив их наступление на реке Мауле), ни испанским конкистадорам. Более 300 лет мапуче вели непреклонную Арауканскую войну, заставив Испанскую корону в 1641 году подписать Квилинский договор и признать их суверенитет.",
    culturalLegacy:
      "Деревянные скульптуры предков шемамюль у могильных курганов, ритуальный инструмент культрун (шаманский барабан, символизирующий структуру вселенной), массивные серебряные пекторали трапелакоча.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Chemamyll_statues_Mapuche.jpg/1280px-Chemamyll_statues_Mapuche.jpg",
    imageCaption:
      "Монументальные резные деревянные статуи предков шемамюль народа мапуче в предгорьях Анд",
    imageAttribution: "Чилийский музей доколумбова искусства (Сантьяго)",
    freefieldPrompt:
      "Historical portrait of Mapuche toqui war leader holding chueca club on horseback in Chilean Araucaria pine forest, misty Andes mountains backdrop, cinematic documentary, 8k"
  },

  // =========================================================================
  // 4. СИБИРЬ И СЕВЕРНАЯ ЕВРАЗИЯ (SIBERIA & NORTH EURASIA)
  // =========================================================================
  {
    id: "tribe-khanty-mansi",
    name: "Ханты и Манси (Югра)",
    originalName: "Ханты / Маньси / Югра",
    continent: "Сибирь и Евразия",
    region: "Западная Сибирь · Бассейн реки Оби и притоков, Северный Урал",
    coordinates: [68.0, 61.5],
    startYear: -1000,
    endYear: 2024,
    markerShape: "square",
    color: "#0284c7",
    lifestyle: "Таежное рыболовство, охота на соболя и лося, домашнее оленеводство",
    languageFamily: "Угорская ветвь уральской языковой семьи (родственники венгров)",
    socialStructure: "Фратрии Пор и Мось; княжества Кода, Пелым, Обдорск",
    description:
      "Ханты и манси — коренные таежные угры Западной Сибири, известные в русских летописях с XI века как «Югра». Создатели средневековых укрепленных городков-княжеств с деревянными стенами и рвами на берегах Оби и Иртыша, платившие дань пушниной.",
    culturalLegacy:
      "Священный Медвежий праздник (Медвежьи игрища) с сакральными драматическими песнями и танцами в берестяных масках, орнаментальные узоры из бересты и бисера («заячьи ушки», «рога оленя»), берестяные лодки-калданки.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Khanty_storage_shed_Tobolsk.jpg/1280px-Khanty_storage_shed_Tobolsk.jpg",
    imageCaption:
      "Традиционный свайный деревянный лабаз-хранилище хантов для охотничьих припасов в тайге Приобья",
    imageAttribution: "Тобольский историко-архитектурный музей-заповедник",
    freefieldPrompt:
      "Authentic ethnographic photo of Siberian Khanty hunter in reindeer-fur malitsa coat standing next to wooden carved idol in snow-covered taiga forest, soft winter twilight, 8k"
  },
  {
    id: "tribe-evenks-tungus",
    name: "Эвенки (Тунгусы)",
    originalName: "Эвенкил («Люди тайги»)",
    continent: "Сибирь и Евразия",
    region: "Восточная Сибирь · От Енисея до Охотского моря, плато Путорана",
    coordinates: [100.0, 63.0],
    startYear: -1000,
    endYear: 2024,
    markerShape: "circle",
    color: "#14b8a6",
    lifestyle: "Верховое оленеводство в тайге, кочевая охота с луком и ружьем",
    languageFamily: "Тунгусо-маньчжурская языковая семья",
    socialStructure: "Патрилинейные кочевые роды; шаманизм (само слово «шаман» происходит из эвенкийского языка)",
    description:
      "Эвенки — величайшие кочевники сибирской тайги, расселившиеся по гигантской территории в миллионы квадратных километров от Енисея до Тихого океана. В отличие от тундровых оленеводов, эвенки использовали оленя для верховой езды и вьючной перевозки грузов, что позволяло им стремительно преодолевать непроходимые таежные дебри.",
    culturalLegacy:
      "Конический чум (дю), крытый берестой или оленьими шкурами, изысканные кафтаны с нагрудниками, расшитыми бисером, классический тунгусский шаманизм с ритуальным бубном, символизирующим лодку во вселенной.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Evenk_shaman_1908.jpg/800px-Evenk_shaman_1908.jpg",
    imageCaption:
      "Архивная фотография эвенкийского шамана в ритуальном облачении с бубном (экспедиция 1908 г., Енисейская губерния)",
    imageAttribution: "Музей антропологии и этнографии им. Петра Великого (Кунсткамера РАН)",
    freefieldPrompt:
      "Historic ethnographic photography of an Evenk reindeer rider navigating through birch and larch taiga along a rocky Siberian river, misty morning light, authentic fur parka, 8k"
  },
  {
    id: "tribe-chukchi",
    name: "Чукчи (Луораветлан)",
    originalName: "Ԓыгъоравэтԓьат («Настоящие люди»)",
    continent: "Сибирь и Евразия",
    region: "Чукотский полуостров · Между Северным Ледовитым и Тихим океанами",
    coordinates: [175.0, 66.0],
    startYear: -500,
    endYear: 2024,
    markerShape: "circle",
    color: "#f43f5e",
    lifestyle: "Крупнотабунное тундровое оленеводство (чаучу) и приморская охота на моржей (анкалын)",
    languageFamily: "Чукотско-камчатская языковая семья",
    socialStructure: "Стойбища кочевых оленеводов; несокрушимый воинский кодекс чести",
    description:
      "Чукчи — бесстрашные коренные жители северо-восточной оконечности Азии. В XVIII веке чукчи оказали упорнейшее сопротивление военным отрядам Российской империи (экспедиции Павлуцкого), сохранив фактическую независимость до конца XIX века. Делились на оленных чукчей тундры и береговых морских зверобоев.",
    culturalLegacy:
      "Яранга — уникальное жилище из деревянных шестов и моржовых шкур с внутренним обогреваемым меховым пологом (чогра), гравировка по моржовому клыку с микроскопической детализацией сцен охоты, пластинчатые доспехи из китового уса и кости.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Chukchi_family_in_front_of_yaranga_1913.jpg/1280px-Chukchi_family_in_front_of_yaranga_1913.jpg",
    imageCaption:
      "Семья чукчей возле своей яранги на берегу Берингова пролива (архивное фото 1913 г.)",
    imageAttribution: "Российский этнографический музей (Санкт-Петербург)",
    freefieldPrompt:
      "Authentic historical photograph of Chukchi reindeer herders outside a massive fur yaranga on windswept snow tundra of Chukotka, frozen coastline under polar twilight, 8k"
  },
  {
    id: "tribe-nenets",
    name: "Ненцы (Самоеды)",
    originalName: "Ненэй ненэче («Настоящие люди»)",
    continent: "Сибирь и Евразия",
    region: "Арктическая тундра · Полуострова Ямал, Гыдан, Таймыр",
    coordinates: [72.0, 70.0],
    startYear: -1000,
    endYear: 2024,
    markerShape: "circle",
    color: "#38bdf8",
    lifestyle: "Крупнотабунное кочевое тундровое оленеводство (ты)",
    languageFamily: "Самодийская ветвь уральской языковой семьи",
    socialStructure: "Патрилинейные роды; культ Нума (неба) и владыки подземного мира Нга",
    description:
      "Ненцы — хозяева тундры Евразии, совершающие ежегодные кочевки на нартах со стадами оленей протяженностью до 1000 километров от лесотундры к побережью Карского моря. Их оленеводческая культура считается самой жизнеспособной и крупной в современном мире.",
    culturalLegacy:
      "Теплая глухая меховая одежда малица и савики, нарта с дуговыми копыльями, почитание священных идолов острова Вайгач (Хэхэ), берестяные и меховые орнаменты.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Nenets_camp_Yamal.jpg/1280px-Nenets_camp_Yamal.jpg",
    imageCaption:
      "Стойбище ненцев-оленеводов с чумами и упряжками оленей в заснеженной тундре Ямала",
    imageAttribution: "Ассоциация коренных малочисленных народов Севера",
    freefieldPrompt:
      "Wide scenic documentary shot of Nenets nomads moving large reindeer herd across vast white Arctic tundra in Yamal, wooden chums in background, crisp polar sun, 8k"
  },

  // =========================================================================
  // 5. АВСТРАЛИЯ И ОКЕАНИЯ (AUSTRALIA & OCEANIA)
  // =========================================================================
  {
    id: "tribe-aboriginal-australia",
    name: "Австралийские Аборигены (Йолнгу, Аранда, Вираджури)",
    originalName: "Yolŋu / Arrernte / Wiradjuri",
    continent: "Австралия и Океания",
    region: "Континент Австралия · От Арнемленда до Красного Центра (Улуру)",
    coordinates: [133.0, -25.0],
    startYear: -65000,
    endYear: 2024,
    markerShape: "circle",
    color: "#ea580c",
    lifestyle: "Охотники-собиратели засушливого буша и прибрежных мангров",
    languageFamily: "Семья пама-ньюнга и непама-ньюнгские языки (более 250 языков)",
    socialStructure: "Кланы, тотемические брачные секции (кожи); старейшины — хранители Знания",
    description:
      "Коренные австралийцы — древнейшая непрерывная цивилизация на планете Земля с подтвержденным возрастом археологических стоянок свыше 65 000 лет. Их культура базируется на концепции Времени Сновидений (Jukurrpa / Чукурпа) — священной предвечной эпохи, когда предки-демиурги в образе Радужного Змея сформировали скалы, реки и закон нравственной жизни человека.",
    culturalLegacy:
      "Древнейшая наскальная живопись планеты (Убирр, Наварла Габарнманг), точечная живопись охрой, духовой инструмент диджериду (йидаки), бумеранги и копьеметалки вумера.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Ubirr_rock_art.jpg/1280px-Ubirr_rock_art.jpg",
    imageCaption:
      "Сакральная наскальная живопись аборигенов в «рентгеновском стиле» в пещерах Убирр (Национальный парк Какаду / ЮНЕСКО)",
    imageAttribution: "Всемирное наследие ЮНЕСКО / Парк Какаду",
    freefieldPrompt:
      "Cinematic historical portrait of Australian Aboriginal elder with traditional white ochre body paint holding yidaki didgeridoo in front of glowing red Uluru monolith at sunset, 8k documentary"
  },
  {
    id: "tribe-polynesians",
    name: "Полинезийские Мореплаватели",
    originalName: "Polynesian Voyagers / Ta’ata",
    continent: "Австралия и Океания",
    region: "Полинезийский треугольник · Гавайи, Таити, Самоа, Тонга, остров Пасхи (Рапануи)",
    coordinates: [-149.5, -17.6],
    startYear: -1000,
    endYear: 1800,
    markerShape: "circle",
    color: "#06b6d4",
    lifestyle: "Океаническое мореплавание, рыболовство, выращивание таро, хлебного дерева и кокосов",
    languageFamily: "Полинезийские языки австронезийской семьи",
    socialStructure: "Сакральные вождества (ариики); навигаторы-вайяда («путешественники звезд»)",
    description:
      "Полинезийцы совершили величайший подвиг в истории мореплавания, заселив миллионы квадратных километров просторов Тихого океана на двухкорпусных каноэ (вака) за тысячи лет до появления европейских компасов. Их система навигации основывалась на чтении звездных путей, океанской зыби, полетов птиц и облачных отражений атоллов.",
    culturalLegacy:
      "Каменные монументы моаи на острове Пасхи (Рапануи), сакральные каменные святилища мараэ, ритуальные татуировки татау, каноэ с аутригерами.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ahu_Tongariki_sunrise.jpg/1280px-Ahu_Tongariki_sunrise.jpg",
    imageCaption:
      "Платформа Аху Тонгарики с 15 монолитными базальтовыми исполинами моаи на восходе солнца (Рапануи / ЮНЕСКО)",
    imageAttribution: "Всемирное наследие ЮНЕСКО / Национальный парк Рапа-Нуи",
    freefieldPrompt:
      "Majestic shot of traditional Polynesian double-hulled sailing waka canoe voyaging across azure open Pacific Ocean waves with woven triangular mat sails, dramatic clouds, 8k"
  },
  {
    id: "tribe-maori",
    name: "Маори (Аотеароа)",
    originalName: "Māori («Обычные / Естественные»)",
    continent: "Австралия и Океания",
    region: "Острова Аотеароа (Новая Зеландия)",
    coordinates: [175.0, -39.0],
    startYear: 1280,
    endYear: 1840,
    markerShape: "square",
    color: "#15803d",
    lifestyle: "Земледелие (кумара / батат), прибрежное рыболовство, фортификация",
    languageFamily: "Язык маори (восточнополинезийская группа)",
    socialStructure: "Племена (иви) и подроды (хапу) во главе с наследственными вождями (рангатира)",
    description:
      "Прибыв в Новую Зеландию около 1280–1300 годов из Восточной Полинезии, маори создали самобытную воинскую культуру. Они возводили сложнейшие фортифицированные холмовые крепости па с валами, частоколами и террасами, способные выдерживать длительные осады.",
    culturalLegacy:
      "Ритуальный боевой танец хака с устрашающей мимикой и высунутым языком (пукана), священное искусство лицевой татуировки та-моко, резьба по дереву с инкрустацией раковинами пауа, нефритовые кулоны тики.",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Maori_warrior_with_Taiaha_1880s.jpg/800px-Maori_warrior_with_Taiaha_1880s.jpg",
    imageCaption:
      "Воин народа маори с полным лицевым та-моко и традиционным деревянным копьем-палицей тайаха (архивное фото конца XIX в.)",
    imageAttribution: "Национальная библиотека Новой Зеландии (Те Пуна Матауранга о Аотеароа)",
    freefieldPrompt:
      "Stunning documentary photograph of fierce Maori warrior with full face ta-moko tattoo performing traditional haka dance holding carved taiaha spear outside marae meeting house, 8k"
  }
];

/**
 * Returns indigenous peoples and tribes active in `year`.
 *
 * @param {number|null} year
 * @returns {Array}
 */
export function getIndigenousPeoplesForYear(year) {
  if (year == null || !Number.isFinite(Number(year))) return [];
  const numYear = Number(year);
  return INDIGENOUS_PEOPLES.filter(
    (p) => numYear >= p.startYear && numYear <= p.endYear
  );
}

/**
 * Builds a GeoJSON FeatureCollection of indigenous peoples active in `year`.
 *
 * @param {number|null} year
 * @returns {GeoJSON.FeatureCollection}
 */
export function buildIndigenousPeoplesGeoJson(year) {
  const activePeoples = getIndigenousPeoplesForYear(year);

  const features = activePeoples.map((p) => ({
    type: "Feature",
    id: p.id,
    properties: {
      id: p.id,
      name: p.name,
      originalName: p.originalName,
      continent: p.continent,
      region: p.region,
      markerShape: p.markerShape,
      color: p.color,
      lifestyle: p.lifestyle,
      languageFamily: p.languageFamily,
      socialStructure: p.socialStructure,
      description: p.description,
      culturalLegacy: p.culturalLegacy || "",
      imageUrl: p.imageUrl,
      imageCaption: p.imageCaption,
      imageAttribution: p.imageAttribution,
      freefieldPrompt: p.freefieldPrompt,
      startYear: p.startYear,
      endYear: p.endYear,
    },
    geometry: {
      type: "Point",
      coordinates: p.coordinates
    }
  }));

  return {
    type: "FeatureCollection",
    features
  };
}
