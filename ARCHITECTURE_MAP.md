# 🌍 MIRA — Architecture & Context Map (Карта Времени и Мира)

Этот документ описывает полную архитектуру, потоки данных, картографические движки и состояние интерактивного исторического атласа **Project MIRA**. Документ служит единым источником истины (Single Source of Truth) и системным контекстом для ИИ-агентов и разработчиков.

---

## 0. 🌐 Map of Content (Связи в Obsidian)

> [!NOTE] **Центральный архитектурный хаб Project MIRA**
> Этот документ — главное ядро кодовой базы и технической реализации проекта. 
> - Стратегическое видение и концепция: [[PM]]
> - Полный бизнес-план и финансовая модель: [[Бизнес план проект карта времени и Мира]]
> - Технические инструменты и стек: [[Инструменты PM]]
> - Корневой индекс папки: [[00_Индекс_Project_MIRA]]
> - Главный хаб базы знаний: [[Мой космос]]

---

## 1. 🏗 High-Level Стек и Архитектура

- **Frontend Core:** React 19, React Router v7, Create React App (react-scripts 5.0.1) + Craco 7.1.0, Tailwind CSS, Lucide React.
- **Картографический движок (Primary 2D/Globe):** MapLibre GL JS v6 (`maplibre-gl ^6.14.0`) с поддержкой глобусной проекции, кастомных шейдеров и кластеризации.
  - Подложка мира: векторные тайлы **OpenFreeMap**.
  - Детализация древних городов: **OpenHistoricalMap** (автоматический переход при масштабе Рима 30 г. до н. э. / эпоха Августа).
  - Подписи: на каждой загрузке стиля применяется приоритет `name:ru` → общий словарь `src/data/mapLabelLocalization.js` → исходное поле слоя (механизм — п. 4.8), поэтому подпись не бывает пустой.
- **Исторические границы (Polities):** Набор **Cliopatria** (Seshat Global History Databank, CC BY 4.0) — 99 сжатых GeoJSON-пакетов (`*.geojson.gz`) по временным окнам в `frontend/public/data/boundaries/chunks/`; в корне `boundaries/` лежат индекс `index.json` (указывает в `chunks/`) и `ATTRIBUTION.md`.
- **State Management:** **Кастомный реактивный Store** (`frontend/src/store/useAtlasStore.js` на базе нативного `useSyncExternalStore` из `store/createStore.js`), полностью совместимый по контракту с API Zustand, с локальным кэшированием в `localStorage`.
- **Архитектурный принцип (Zero-Backend Static Atlas):** Для работы интерактивного атласа бэкенд не требуется. Вся временная математика, фильтрация границ и корпус из **≈1400 уникальных исторических событий** из 11 источников обрабатываются на клиенте. Тяжёлые производные индексы (привязка событий к державам, словарь русских подписей, подтверждённые связи графа) стратятся офлайн скриптами `frontend/scripts/` и попадают в бандл как обычные ESM-модули, поэтому рантайм остаётся статическим.

---

## 2. 🗺 Mermaid-графы

### 2.1. Data Flow Diagram (Потоки данных атласа)
```mermaid
flowchart TD
    User([Пользователь / Ученик]) -->|Сдвиг шкалы времени| Timeline[Timeline.jsx / Slider]
    Timeline -->|setSelectedYear BCE/CE| Store[(useAtlasStore)]
    
    Store -->|Год + Категория| TemporalFilter{temporalDateMath}
    
    TemporalFilter -->|Выбор GeoJSON окна| BoundariesLoader[99 пакетов Cliopatria / public]
    TemporalFilter -->|Выборка событий| EventCorpus[≈1400 Curated, Supplement & Russia Eurasia Events]
    TemporalFilter -->|Выборка городов| CityDB[historicalCitiesData.js]
    
    BoundariesLoader -->|Векторные полигоны| MapLibre[MapLibre GL JS v6 Canvas]
    EventCorpus -->|Кластеризация маркеров| MapLibre
    CityDB -->|Точки древних столиц| MapLibre
    
    MapLibre -->|Клик по политии| PolitySheet[PolityDetailsSheet.jsx]
    MapLibre -->|Клик / Hover по событию| EventModal[EventModal.jsx]
    MapLibre -->|Клик по городу| CityModal[CityHistoryModal.jsx]
    MapLibre -->|Приближение Рима -30 г.| OHM[OpenHistoricalMap Tile Switch]

    EventCorpus -->|одна точка склейки по event.id в App.js| PolityIndex["eventPolityIndex.js / EVENT_POLITY_MAP + POLITY_PROFILE_INDEX"]
    AttachScript["scripts/attachPolityIds.mjs (node, офлайн)"] -->|генерирует| PolityIndex
    PolityIndex -->|полития · топ-80 с поиском| PolityFilter[polityEventFilter.js]
    PolityFilter -->|applyPolityFilter| CatalogFilter[HistoryCatalogPanel.jsx]
    PolityIndex -->|список событий державы| PolityProfile["PolityProfilePage.jsx · маршрут /polity/:id"]
    PolitySheet -->|Открыть полный профиль| PolityProfile

    EventModal -->|граф связей| EventGraph[EventGraphView.jsx]
    EventGraph -->|68 рёбер cause / consequence / part_of / contemporary| Relations[verifiedEventRelations.js]
    Relations -->|CI-проверка id и словаря| GraphValidator["scripts/validateEventGraph.mjs (exit 1)"]
```

---

### 2.2. Entity & Store Hierarchy (Связи состояний и компонентов)
```mermaid
erDiagram
    ATLAS_STORE ||--o{ TEMPORAL_STATE : controls
    ATLAS_STORE ||--o{ MAP_LAYERS : toggles
    ATLAS_STORE ||--o{ USER_LIBRARY : persists
    ATLAS_STORE ||--o{ STUDY_HISTORY : tracks

    ATLAS_STORE {
        int selectedYear "-3500..2024"
        string selectedCategory "all, wars, culture, science..."
        string appMode "history, study, tours"
        object selectedEvent "Active modal entity"
        object activePolity "Inspected empire / state"
        object activeCity "Inspected ancient / modern city"
        string activeSurface "openfreemap / openhistoricalmap"
    }

    MAP_LAYERS {
        boolean borders "Cliopatria GeoJSON polygons"
        boolean events "Historical markers"
        boolean connections "Geodesic trade/military arcs"
        boolean romeArchive "Augustan Rome tile overlay"
    }

    USER_LIBRARY {
        string[] favoriteEventIds "localStorage"
    }

    STUDY_HISTORY {
        int answered "Total questions"
        int correct "Score counter"
        string[] wrongQuestionIds "Mistakes review"
    }
```

---

### 2.3. Sequence Diagram (Асинхронный сдвиг времени и рендеринг слоев)
```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant TL as Timeline.jsx
    participant Store as useAtlasStore
    participant ML as MapLibreAtlasPrototype.jsx
    participant Cache as BoundaryCache / Network
    participant Canvas as MapLibre WebGL Viewport

    User->>TL: Перемещает бегунок на -430 г. (Пелопоннесская война)
    TL->>Store: setSelectedYear(-430)
    Store->>ML: notify: selectedYear изменился
    
    par Параллельная обработка слоев
        ML->>Cache: Запрос GeoJSON-окна ([-500, -400].geojson)
        Cache-->>ML: Возврат сжатых контуров Cliopatria
        ML->>ML: Применение фильтра [FromYear <= -430 <= ToYear]
        ML->>Canvas: setGeoJSON('mira-polities', filteredPolygons)
    and Фильтрация маркеров
        ML->>ML: Выборка событий эпохи из allHistoricalEvents
        ML->>Canvas: Обновление источника 'mira-events' с кластеризацией
    and Смена контекста эпохи
        ML->>TL: Обновление гистограммы плотности и названия эпохи («Античность»)
    end

    Canvas-->>User: Плавный рендер карты с границами греческих полисов и маркерами
```

---

### 2.4. State Diagram (FSM Навигации и Режимов Атласа)
```mermaid
stateDiagram-v2
    [*] --> GLOBAL_ORBIT : Запуск приложения

    GLOBAL_ORBIT --> REGIONAL_VIEW : Zoom In / Клик по региону
    REGIONAL_VIEW --> GLOBAL_ORBIT : Zoom Out

    REGIONAL_VIEW --> CITY_ARCHIVE : Zoom 11+ в Риме (-30 г. до н. э.)
    CITY_ARCHIVE --> REGIONAL_VIEW : Смена года или отвод камеры

    REGIONAL_VIEW --> EVENT_INSPECTION : Клик по маркеру события
    EVENT_INSPECTION --> REGIONAL_VIEW : Закрыть модалку

    REGIONAL_VIEW --> POLITY_DETAILS : Клик по полигону государства
    POLITY_DETAILS --> REGIONAL_VIEW : Свернуть карточку

    REGIONAL_VIEW --> CITY_DOSSIER : Клик по маркеру города
    CITY_DOSSIER --> REGIONAL_VIEW : Закрыть досье

    GLOBAL_ORBIT --> STUDY_MODE : Клик «Подготовка к экзамену» (ЕГЭ/ОГЭ)
    STUDY_MODE --> GLOBAL_ORBIT : Выход в атлас

    GLOBAL_ORBIT --> STORY_TOUR : Выбор интерактивного тура
    STORY_TOUR --> GLOBAL_ORBIT : Завершение тура
```

---

## 3. 📂 Структура проекта (`ProjectMira-main`)

```text
ProjectMira-main/
├── README.md                          # Полное руководство, охват эпох и ограничения
├── RUN.md                             # Инструкция запуска frontend
├── frontend/
│   ├── package.json                   # Зависимости (React 19, MapLibre v6, Radix, Tailwind)
│   ├── craco.config.js                # Конфигурация сборки и alias @/
│   ├── eslint.config.js               # Flat-конфиг ESLint 9: линтуется только src, scripts/** исключён
│   ├── public/
│   │   └── data/
│   │       └── boundaries/            # Корень: индекс, атрибуция и маска суши/моря
│   │           ├── index.json         # Индекс 99 временных окон (указывает в chunks/)
│   │           ├── ATTRIBUTION.md     # Лицензия CC BY 4.0 (Seshat Databank)
│   │           ├── land-sea-mask.png  # Маска суша/море для палитр эпох
│   │           └── chunks/            # 99 сжатых GeoJSON пакетов (*.geojson.gz) Cliopatria
│   ├── scripts/
│   │   ├── copy-maplibre-worker.cjs   # Подготовка worker assets MapLibre
│   │   ├── buildCliopatriaBoundaries.py # Скрипт сборки GeoJSON из исходного архива
│   │   ├── attachPolityIds.mjs        # Офлайн-генерация eventPolityIndex.js (ray casting по чанкам Cliopatria)
│   │   ├── validateEventGraph.mjs     # Проверка подтверждённых рёбер графа (exit 1 при битых id)
│   │   ├── miraDataLoader.mjs         # Node-хуки импорта ESM-датасетов без webpack
│   │   └── lib/loadEventData.mjs      # Общий сбор корпуса событий для скриптов
│   └── src/
│       ├── App.js                     # Роутер (/polity/:id и др.), объединение ≈1400 событий, deep links, склейка polityIds
│       ├── store/
│       │   ├── useAtlasStore.js       # Центральный реактивный store (время, слои, сущности)
│       │   └── createStore.js         # Zero-dependency стор на базе useSyncExternalStore
│       ├── hooks/
│       │   └── useMapCamera.js        # Управление камерой карты (используется тестами CityHistoryModal)
│       ├── lib/
│       │   └── boundaryColdStart.js   # Чистый план и счётчик «Готовим данные эпохи… N/M» для первого экрана
│       ├── components/                # UI Компоненты
│       │   ├── MapLibreAtlasPrototype.jsx # Главный картографический движок (MapLibre v6)
│       │   ├── Timeline.jsx           # Временная шкала BCE/CE с гистограммой и проигрыванием
│       │   ├── EventModal.jsx         # Модальное окно исторического события
│       │   ├── CityHistoryModal.jsx   # Досье городов (история, этимология, архивные фото)
│       │   ├── IndigenousTribeModal.jsx # Карточка племени коренных народов (слой маркеров)
│       │   ├── PolityDetailsSheet.jsx # Детали империи/политии по клику на полигон + ссылка на профиль
│       │   ├── PolityProfilePage.jsx  # Страница /polity/:id: интервал, энциклопедия, привязанные события
│       │   ├── EventGraphView.jsx     # Граф: подтверждённые связи отдельно от предположительных
│       │   ├── HistoryCatalogPanel.jsx# Поиск, 17 категорий и фильтр по державе, навигация стрелками
│       │   ├── StudyModePage.jsx      # Режим тренажера ЕГЭ/ОГЭ: серия занятий и разбор ошибок
│       │   ├── StoryTourMode.jsx      # Сюжетные исторические экскурсии (10 маршрутов)
│       │   └── MapLayerDock.jsx       # Панель переключения слоев (границы, арки, тайлы)
│       └── data/                      # Исторические датасеты и энциклопедии (≈1400 событий)
│           ├── mockData.js            # Базовые события и новости
│           ├── curatedEvents.js       # Отобранные и верифицированные события
│           ├── verifiedHistoricalEventSupplement.js # Проверенные дополнения
│           ├── globalRegionalHistorySupplement.js   # Региональные хроники
│           ├── globalTimelineEventsExpander.js      # Глобальный экспандер ленты
│           ├── wikipediaEventEnrichment.js          # Обогащение из Википедии
│           ├── examHistoricalEvents.js              # Экзаменационный банк событий
│           ├── modernAndGlobalEventsSupplement.js   # Новое и новейшее время
│           ├── globalTwentiethCenturySupplement.js  # XX век
│           ├── historicalConnectionsSupplement.js  # Торговые и дипломатические связи
│           ├── historicalCitiesData.js# База древних и современных городов с этимологией
│           ├── polityHistoricalEncyclopedia.js # База знаний по государствам и империям
│           ├── spatialCountryClassifier.js     # Пространственный классификатор стран
│           ├── additionalCountryProfiles.js    # Энциклопедические профили стран
│           ├── eventGeodesicArcs.js   # Геодезические дуги торговых путей и походов
│           ├── supplementalHistoricalPolities.js # Дополнительные (supplementary) политии
│           ├── indigenousPeoplesData.js # Племена коренных народов и их геометрические маркеры
│           ├── russia/                # Русско-евразийская энциклопедия: 10 эпох по 100 событий
│           ├── eventPolityIndex.js    # ГЕНЕРИРУЕТСЯ scripts/attachPolityIds.mjs: EVENT_POLITY_MAP (1246 событий) + POLITY_PROFILE_INDEX (237 держав)
│           ├── polityEventFilter.js   # Чистые хелперы фильтра каталога: топ-80 опций, поиск, applyPolityFilter
│           ├── verifiedEventRelations.js # 68 вручную размеченных рёбер: cause / consequence / part_of / contemporary
│           ├── mapLabelLocalization.js # Единый словарь ru-подписей и сборка text-field выражения
│           ├── dailyStory.js          # «Сюжет дня»: пул верифицированных событий + детерминированный выбор по дате
│           ├── studyStreak.js         # Переходы серии занятий (localStorage-ключ mira.study.streak)
│           ├── storyToursData.js      # 10 сюжетных маршрутов с шагами, привязанными к id событий
│           ├── timelinePeriods.js     # Определение 8 глобальных исторических эпох
│           ├── temporalDateMath.js    # Математика и парсинг отрицательных дат (BCE/CE)
│           └── studyQuestions.js      # Банк тестовых вопросов ЕГЭ/ОГЭ
└── legacy/                            # Отдельный устаревший сервис (не используется)
```

---

## 4. 🧭 Ключевые картографические и исторические механизмы

1. **Непрерывная шкала времени BCE/CE (`temporalDateMath.js`):**
   - Диапазон: от **-3500 года (3500 г. до н. э.)** до **+2024 года**.
   - Нулевой год отсутствует по историческому стандарту (1 г. до н. э. сразу переходит в 1 г. н. э.).
   - 8 макро-эпох: *Древний мир, Античность, Раннее средневековье, Высокое средневековье, Возрождение, Новое время, Индустриальная эпоха, Новейшая история*.
2. **Динамическая нарезка границ Cliopatria (Seshat):**
   - Полигоны не грузятся одним монолитным файлом на 500 МБ.
   - Клиент запрашивает легковесный GeoJSON соответствующего временного окна (например, `chunks/bce-0500-0401.geojson.gz`) и применяет внутри MapLibre шейдерный фильтр `['all', ['<=', ['get', 'FromYear'], currentYear], ['>=', ['get', 'ToYear'], currentYear]]`.
3. **Бесшовный переход в Augustan Rome (OpenHistoricalMap):**
   - При приближении к Риму (координаты `[12.4964, 41.9028]`) при дате около **-30 г. до н. э.** активируется картостиль OpenHistoricalMap, раскрывая античную планировку, форумы и храмы времен Августа.
4. **Кластеризация событий (Supercluster):**
   - При отдалении камеры события группируются в кластеры с бейджами количества. При наведении всплывает превью событий кластера (`cluster-hover-card`), при клике — камера плавно приближается и раскрывает индивидуальные маркеры.
5. **Досье городов (`CityHistoryModal.jsx`):**
   - Древние столицы (Рим, Афины, Александрия, Константинополь, Багдад, Москва, Новгород и др.) снабжены глубокой научной этимологией названий («почему так называются»), хроникой эпох и архивными иллюстрациями.
6. **Дополнительный слой политий и племён коренных народов (геометрические маркеры):**
   - Помимо полигонов Cliopatria, движок `MapLibreAtlasPrototype.jsx` рендерит дополнительный слой «supplementary polities» / племён коренных народов из `data/supplementalHistoricalPolities.js` и `data/indigenousPeoplesData.js` (`buildIndigenousPeoplesGeoJson`, `getIndigenousTribeById`).
   - Эти общности показываются не полигонами, а геометрическими маркерами через отдельные слои MapLibre (`mira-indigenous-tribes` → `mira-tribes-aura`, `mira-tribes-circles`, `mira-tribes-squares`, `mira-tribes-labels`), фильтруются по выбранному году и открываются в `IndigenousTribeModal.jsx`.
7. **Адаптивные палитры эпох и медиа-петли:**
   - Палитры суши, воды и подписей адаптируются под выбранную эпоху (см. `data/epochCartographyStyles.js`), торговые и военные связи рисуются геодезическими арками (`data/eventGeodesicArcs.js`), а для карточек событий проигрываются сгенерированные медиа-петли из манифеста `data/generatedMediaManifest.json`.
8. **Поток времени, державы, русские подписи и вовлечение (механизмы этапов 1–5):**
   - **Проигрывание шкалы (`Timeline.jsx`):** rAF-цикл с аккумулятором, `YEARS_PER_SECOND_AT_1X = 10` и кнопки `PLAY_SPEEDS = [1, 5, 20]` (то есть 10 / 50 / 200 лет в секунду). Год клампится к диапазону и нормализуется через `normalizeHistoricalYear`, поэтому нулевой год пропускается; на `timelineMaxYear` цикл останавливается сам и выводит одну строку `console.debug('[Timeline] поток времени: тиков … · средний интервал … мс · худший тик … мс')`. При `prefers-reduced-motion: reduce` список скоростей сворачивается к `[1]`, а `changeSpeed` отбрасывает любые другие значения.
   - **Смена среза границ — fade → swap → rise по непрозрачности, а не по геометрии (`MapLibreAtlasPrototype.jsx`):** `setPolityOpacityFactor` временно умножает базовые выражения `fill-opacity` / `line-opacity` на `POLITY_CROSSFADE_LOW_FACTOR = 0.18` на 190 мс (`_DIP_MS`), затем `source.setData` подменяет срез в `mira-political-units`, и фактор возвращается к 1 за 230 мс (`_RISE_MS`). Это сознательное приближение единственного доступного источника: Cliopatria отдаёт только дискретные интервалы `FromYear`/`ToYear`, интерполировать контуры нечего. Первый кадр, перезагрузка стиля, тик быстрее предыдущего затухания и `prefers-reduced-motion` переключают срез мгновенно.
   - **Импульс новых событий и живая подпись:** разница множеств видимых `eventId` даёт «входящие» события; до 8 из них получают CSS-пульс `.mira-event-pulse` на 650 мс (при `prefers-reduced-motion` пульсы не создаются вовсе), а заголовок максимум двух событий показывается 2500 мс в постоянном регионе `.mira-entry-live` с `role="status" aria-live="polite" aria-atomic="true"`.
   - **Офлайн-склейка событий с державами:** `scripts/attachPolityIds.mjs` без внешних зависимостей (`node:zlib` + модульные хуки `scripts/miraDataLoader.mjs`, корпус собирается как в `App.js`) лучевым тестированием находит полигоны, чей интервал покрывает год; до `MAX_POLITY_IDS_PER_EVENT = 3` id на событие, при полном промахе — восьмиточечная окрестность с радиусами 0.06 / 0.2 / 0.6° (≈7 / 22 / 66 км). Результат — один генерируемый файл `data/eventPolityIndex.js` (`EVENT_POLITY_MAP` на 1246 событий, 1065 `exact` / 181 `geo-only`, и `POLITY_PROFILE_INDEX` на 237 держав); исходные корпуса не редактируются, `App.js` подмешивает `polityIds` / `polityConfidence` в единственном `.map()` после сборки `allHistoricalEvents`.
   - **Фильтр и профиль державы:** `data/polityEventFilter.js` отдаёт топ-80 опций по числу событий (`POLITY_FILTER_OPTION_LIMIT = 80`), сужает их строкой поиска каталога (`filterPolityOptions`) и режет выдачу через `applyPolityFilter`; `PolityProfilePage.jsx` (`/polity/:id`) берёт описание из `polityHistoricalEncyclopedia` / `supplementalHistoricalPolities`, признаком настоящей записи считает `profile.isCustomProfile`, а иначе показывает `NO_DATA_HINT` и «Ни одно событие корпуса пока не привязано к этой державе…»; список событий ограничен 120 позициями с явной пометкой «приблизительно» для `geo-only`. `PolityDetailsSheet.jsx` ведёт на страницу по каноническому имени полигона (`Открыть полный профиль`).
   - **Подтверждённые против предположительных связей:** `data/verifiedEventRelations.js` — 68 вручную размеченных рёбер со словарём `cause | consequence | part_of | contemporary`. `EventGraphView.jsx` раскладывает по трём колонкам («ПРЕДПОСЫЛКИ И ПРИЧИНЫ», «ПАРАЛЛЕЛИ И СОВРЕМЕННИКИ», «ПОСЛЕДСТВИЯ И ВЛИЯНИЕ») только подтверждённые связи — размеченные рёбра со значком `ShieldCheck` плюс `relatedEvents`, объявленные в самой карточке, а эвристика (та же категория или регион при |Δгод| ≤ 85) вынесена в отдельный блок «ПРЕДПОЛОЖИТЕЛЬНЫЕ СВЯЗИ» с прямым дисклеймером, что это не причинность. `scripts/validateEventGraph.mjs` работает как CI-проверка: завершается кодом 1, если конец ребра не найден в корпусе или тип вне словаря.
   - **Русские подписи (`applyRussianLabelLayer`):** вызывается из каждого обработчика `style.load` — для OpenFreeMap, OpenHistoricalMap и ручной смены подложки — до применения палитры эпохи. Меняет только `layout['text-field']` не-`mira-` слоёв на `['case', ['has', 'name:ru'], ['get', 'name:ru'], …match по словарю…, ['coalesce', исходное выражение, '']]`, поэтому промах словаря никогда не обнуляет подпись. Словарь единственный — `data/mapLabelLocalization.js`, 7 тиров (страны, алиасы стран, политии, гидронимы, материки, города, физобъекты), отбирается round-robin в бюджет `MAX_MATCH_KEYS = 700` ключей и не более `MAX_NAME_PROPERTIES = 2` свойств на слой. Стили без `glyphs` и слои без кириллического шрифта не трогаются, повторные проходы отсекаются WeakMap-подписью стиля и проверкой `isRussianLabelExpression`.
   - **Холодный старт:** чистые `boundaryColdStartPlan` / `boundaryColdStartProgress` (`src/lib/boundaryColdStart.js`) строят план = индекс + все чанки, чьё окно покрывает год первой отрисовки; пока план не выполнен, статус и `maplibre-prototype__cold-start` показывают «Готовим данные эпохи… N/M», на первом готовом кадре пишется одна строка `console.debug('[Atlas] холодный старт: карта готова · performance.now … мс')`. Нечитаемый индекс даёт `plan === null` — счётчик просто не показывается, прежнее поведение загрузки сохраняется.
   - **Мобиль и доступность:** хит-боксы мелких целей расширяются невидимыми `::after` без изменения отрисованного размера (рельс инструментов, бегунок шкалы, кнопки пуска/скорости), а `@media (pointer: coarse)` добавляет `min-height: 44px` тем же кнопкам, слоям и действиям карточки сюжета. Выдача каталога листается `ArrowUp` / `ArrowDown` / `Home` / `End` (`handleResultsKeyDown` в `HistoryCatalogPanel.jsx`) с видимой `:focus-visible` обводкой, подсказка о навигации вынесена в `.sr-only`, а контраст трёх вспомогательных подписей поднят с `#64748b` до `#94a3b8` (`.timeline-coverage`, `.timeline-speed-label`, `.map-layer-foot`).
   - **Возвратные ссылки и вовлечение:** `parseDeepLink` в `App.js` разбирает `?event=&year=&polity=` ровно один раз при старте и кэширует результат; неизвестные id и битый query молча игнорируются (обычный лендинг), старый формат «только событие» остаётся валидным, а `shareEvent` в `EventModal.jsx` собирает тот же URL через `URLSearchParams`. «Сюжет дня» — `pickDailyEvent` с FNV-1a по ключу `YYYY-MM-DD` из пула ≈1036 верифицированных записей (непустой `fullText` + ≥1 источник + год в [-3500; 2024]), отказ карточки запоминается в `localStorage`. `studyStreak.nextStreakState` по первому ответу за день обновляет бейдж «Серия: N д.», а псевдокатегория `mistakes` даёт режим «Разобрать ошибки (N)». Сюжетных маршрутов стало 10 (было 4).

---

## 5. ⚛️ Иерархия State-менеджмента (useAtlasStore / useSyncExternalStore)

В отличие от классического React с пробросом пропсов (prop drilling), все глобальные состояния управляются через центральный хук:
```javascript
const {
  selectedYear,       // Текущий год (число, напр. -30 или 1812)
  setSelectedYear,    // Метод изменения года с автоматическим клампингом
  selectedCategory,   // Фильтр тематики ('all', 'military', 'science'...)
  selectedEvent,      // Активное событие для показа карточки
  setSelectedEvent,   // Открытие модалки события
  activePolity,       // Выбранное государство для PolityDetailsSheet
  mapLayers,          // Объект тумблеров: { borders, events, connections, romeArchive }
  toggleLayer,        // Переключатель слоев карты
  studyStreak,        // { lastDay: 'YYYY-MM-DD', days } — серия занятий, localStorage mira.study.streak
  recordAnswer        // Фиксирует ответ и по первому ответу дня продвигает studyStreak
} = useAtlasStore();
```

Фильтр каталога по державе (`selectedPolityFilter`) и состояние проигрывания шкалы живут не в сторе, а в `App.js` / `Timeline.jsx`: стор остаётся источником времени, слоёв и сущностей, а проигрывание дополнительно пишет год через `setSelectedYear`, чтобы карта и гистограмма обновлялись одним механизмом.

---

## 6. 🚀 Запуск и Среда Окружения

Поскольку атлас работает по архитектуре **Offline-First / Zero-Backend**, для запуска нужен только Node.js:

```bash
cd /Users/aeroad/Desktop/MIRA/ProjectMira-main/frontend
npm install
HOST=127.0.0.1 PORT=3000 BROWSER=none npm start
```

Сборка продакшн:
```bash
npm run build
```

Тестирование картографических и временных модулей:
```bash
npm test -- --watchAll=false
```

Проверка стиля кода (ESLint 9, flat config `frontend/eslint.config.js`):
```bash
npm run lint
```

Текущая базовая линия качества: **23 тестовых набора / 230 тестов** (22 `.test.js` в `src/data` и `src/lib` плюс рендер-тест `src/components/CityHistoryModal.test.jsx`; параметрический `test.each` в `temporalDateMath.test.js` даёт 6 тестов из одного объявления) и **0 ошибок ESLint** при одном предупреждении `react/no-unknown-property` в `src/components/ui/command.jsx`. Скрипты генерации и проверки данных (`node scripts/attachPolityIds.mjs`, `node scripts/validateEventGraph.mjs`) выполняются на чистом Node, вне npm и без линта: `scripts/**` исключён из конфига, потому что это офлайн-инструменты сборки данных, а не код рантайма.
