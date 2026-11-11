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
- **Исторические границы (Polities):** Набор **Cliopatria** (Seshat Global History Databank, CC BY 4.0) — 99 сжатых GeoJSON-пакетов (`*.geojson.gz`) по временным окнам в `frontend/public/data/boundaries/chunks/`; в корне `boundaries/` лежат индекс `index.json` (указывает в `chunks/`) и `ATTRIBUTION.md`.
- **State Management:** **Кастомный реактивный Store** (`frontend/src/store/useAtlasStore.js` на базе нативного `useSyncExternalStore` из `store/createStore.js`), полностью совместимый по контракту с API Zustand, с локальным кэшированием в `localStorage`.
- **Архитектурный принцип (Zero-Backend Static Atlas):** Для работы интерактивного атласа бэкенд не требуется. Вся временная математика, фильтрация границ и корпус из **≈1400 уникальных исторических событий** из 11 источников обрабатываются на клиенте.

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
│   ├── public/
│   │   └── data/
│   │       └── boundaries/            # Корень: индекс, атрибуция и маска суши/моря
│   │           ├── index.json         # Индекс 99 временных окон (указывает в chunks/)
│   │           ├── ATTRIBUTION.md     # Лицензия CC BY 4.0 (Seshat Databank)
│   │           ├── land-sea-mask.png  # Маска суша/море для палитр эпох
│   │           └── chunks/            # 99 сжатых GeoJSON пакетов (*.geojson.gz) Cliopatria
│   ├── scripts/
│   │   ├── copy-maplibre-worker.cjs   # Подготовка worker assets MapLibre
│   │   └── buildCliopatriaBoundaries.py # Скрипт сборки GeoJSON из исходного архива
│   └── src/
│       ├── App.js                     # Роутер, точка сборки, объединение ≈1400 событий
│       ├── store/
│       │   ├── useAtlasStore.js       # Центральный реактивный store (время, слои, сущности)
│       │   └── createStore.js         # Zero-dependency стор на базе useSyncExternalStore
│       ├── hooks/
│       │   └── useMapCamera.js        # Управление камерой карты (используется тестами CityHistoryModal)
│       ├── components/                # UI Компоненты
│       │   ├── MapLibreAtlasPrototype.jsx # Главный картографический движок (MapLibre v6)
│       │   ├── Timeline.jsx           # Временная шкала BCE/CE с гистограммой
│       │   ├── EventModal.jsx         # Модальное окно исторического события
│       │   ├── CityHistoryModal.jsx   # Досье городов (история, этимология, архивные фото)
│       │   ├── IndigenousTribeModal.jsx # Карточка племени коренных народов (слой маркеров)
│       │   ├── PolityDetailsSheet.jsx # Детали империи/политии по клику на полигон
│       │   ├── HistoryCatalogPanel.jsx# Поиск и фильтрация по 17 категориям
│       │   ├── StudyModePage.jsx      # Режим тренажера и подготовки к ЕГЭ/ОГЭ
│       │   ├── StoryTourMode.jsx      # Сюжетные исторические экскурсии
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
  toggleLayer         // Переключатель слоев карты
} = useAtlasStore();
```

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
