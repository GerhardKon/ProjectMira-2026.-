import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { BrainCircuit, Clock3, Compass, Globe, GraduationCap, Landmark, Layers3, MapPinned, PanelRight, Radio, Search, Sparkles, X } from 'lucide-react';
import './App.css';
import Timeline from './components/Timeline';
import EventModal from './components/EventModal';
import Sidebar from './components/Sidebar';
import EraInfoPanel from './components/EraInfoPanel';
import HistoryCatalogPanel from './components/HistoryCatalogPanel';
import StudyModePage from './components/StudyModePage';
import MapLayerDock from './components/MapLayerDock';
import StoryTourMode from './components/StoryTourMode';
import PolityDetailsSheet from './components/PolityDetailsSheet';
import RegionalHintCard from './components/RegionalHintCard';
import AiHistoryTutorModal from './components/AiHistoryTutorModal';
import CityHistoryModal from './components/CityHistoryModal';
import IndigenousTribeModal from './components/IndigenousTribeModal';
import PersonDossierModal from './components/PersonDossierModal';
import ArtifactModal from './components/ArtifactModal';
import { getCityById } from './data/historicalCitiesData';
import { storyTours } from './data/storyToursData';
import { pickDailyEvent, dailyStoryPool, dailyStoryDateKey, DAILY_STORY_DISMISS_KEY } from './data/dailyStory';
import { useAtlasStore } from './store/useAtlasStore';
import { historicalEvents, newsEvents } from './data/mockData';
import { curatedHistoricalEvents } from './data/curatedEvents';
import { verifiedHistoricalEventSupplement } from './data/verifiedHistoricalEventSupplement';
import { globalRegionalHistorySupplement } from './data/globalRegionalHistorySupplement';
import { globalTimelineEventsExpander } from './data/globalTimelineEventsExpander';
import { wikipediaEventEnrichment, wikipediaHistoricalEvents } from './data/wikipediaEventEnrichment';
import { examHistoricalEvents } from './data/examHistoricalEvents';
import { modernAndGlobalEventsSupplement } from './data/modernAndGlobalEventsSupplement';
import { globalTwentiethCenturySupplement } from './data/globalTwentiethCenturySupplement';
import { historicalConnectionsSupplement } from './data/historicalConnectionsSupplement';
import { russiaEurasiaMasterEncyclopedia, russiaEpochsSupplement } from './data/russia';
import { normalizeLegacyEvents } from './data/legacyEventCorrections';
import { EVENT_POLITY_MAP, POLITY_PROFILE_INDEX } from './data/eventPolityIndex';
import { applyPolityFilter } from './data/polityEventFilter';
import PolityProfilePage from './components/PolityProfilePage';
import { eventMatchesCategory, getEventCategoryIds, historicalCategories } from './data/historicalTaxonomy';
import { formatHistoricalYear, getHistoricalTemporalWindow, timelineMaxYear, timelineMinYear } from './data/timelinePeriods';

import ProfilePage from './components/MenuPages/ProfilePage';
import LibraryPage from './components/MenuPages/LibraryPage';
import SettingsPage from './components/MenuPages/SettingsPage';

export const ANCIENT_CAPITALS = [
  { id: 'rome', name: 'Рим', year: -30, coords: [12.4964, 41.9028], zoom: 11.2, desc: 'Столица Римской империи' },
  { id: 'athens', name: 'Афины', year: -430, coords: [23.7275, 37.9838], zoom: 11.5, desc: 'Золотой век Перикла и Акрополь' },
  { id: 'alexandria', name: 'Александрия', year: -250, coords: [29.9187, 31.2001], zoom: 11.0, desc: 'Эллинистический центр, Маяк и Мусейон' },
  { id: 'constantinople', name: 'Константинополь', year: 537, coords: [28.9784, 41.0082], zoom: 11.5, desc: 'Новый Рим, Святая София' },
  { id: 'baghdad', name: 'Багдад', year: 800, coords: [44.3661, 33.3152], zoom: 11.0, desc: '«Круглый город» и Дом мудрости' },
];

const MapLibreAtlasPrototype = React.lazy(() => import('./components/MapLibreAtlasPrototype'));

const MapLibreBackground = (props) => {
  const location = useLocation();
  if (location.pathname === '/map-prototype') return null;
  return (
    <div className="fixed inset-0 z-0">
      <React.Suspense fallback={<div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#eef4f6', background: '#071018' }}>Подключаем интерактивную карту…</div>}>
        <MapLibreAtlasPrototype {...props} embedded />
      </React.Suspense>
    </div>
  );
};

const enrichCuratedEvent = (event) => {
  const enrichment = wikipediaEventEnrichment[event.id];
  if (!enrichment) return event;
  const { sources: additionalSources = [], relatedEvents: additionalRelations = [], ...details } = enrichment;
  const sourcesByUrl = new Map();
  [...(event.sources || []), ...additionalSources].forEach((source) => {
    if (source?.url && !sourcesByUrl.has(source.url)) sourcesByUrl.set(source.url, source);
  });
  return {
    ...event,
    ...details,
    sources: Array.from(sourcesByUrl.values()),
    relatedEvents: Array.from(new Set([...(event.relatedEvents || []), ...additionalRelations])),
  };
};

const allHistoricalEvents = [
  ...normalizeLegacyEvents(historicalEvents),
  ...curatedHistoricalEvents.map(enrichCuratedEvent),
  ...verifiedHistoricalEventSupplement,
  ...globalRegionalHistorySupplement,
  ...globalTimelineEventsExpander,
  ...wikipediaHistoricalEvents,
  ...examHistoricalEvents,
  ...modernAndGlobalEventsSupplement,
  ...globalTwentiethCenturySupplement,
  ...historicalConnectionsSupplement,
  ...russiaEurasiaMasterEncyclopedia,
  ...russiaEpochsSupplement,
].map((event) => {
  // Single join point: attach the offline polity match (scripts/attachPolityIds.mjs) so the
  // polity filter and profiles can read event.polityIds without touching the source corpora.
  const polityMatch = EVENT_POLITY_MAP[event.id];
  if (!polityMatch) return event;
  return { ...event, polityIds: polityMatch.polityIds, polityConfidence: polityMatch.polityConfidence };
});
const getHistoricalWindow = (year) => getHistoricalTemporalWindow(year);

// Глубокие ссылки вида ?event=<id>&year=<год>&polity=<ид политии>.
// Разбираются один раз при старте приложения; неизвестные id и битый query
// молча игнорируются (обычный лендинг). Формат «только событие» остаётся валидным:
// year и polity необязательны.
function parseDeepLink(search) {
  const link = { year: null, event: null, polity: '' };
  try {
    const params = new URLSearchParams(search);
    const rawYear = Number.parseInt(params.get('year') ?? '', 10);
    if (Number.isFinite(rawYear)) {
      link.year = Math.max(timelineMinYear, Math.min(timelineMaxYear, rawYear));
    }
    const eventId = params.get('event');
    if (eventId) link.event = allHistoricalEvents.find((entry) => String(entry.id) === eventId) || null;
    const polity = params.get('polity');
    if (polity && POLITY_PROFILE_INDEX[polity]) link.polity = polity;
  } catch (error) {
    // нечитаемый URL — стартуем как обычно
  }
  return link;
}

let cachedDeepLink = null;
function getDeepLink() {
  if (!cachedDeepLink) cachedDeepLink = parseDeepLink(window.location.search);
  return cachedDeepLink;
}

const PageWrapper = ({ children, title, eyebrow }) => (
  <div className="page-wrapper">
    <div className="page-wrapper-inner">
      <p className="panel-eyebrow">{eyebrow || 'MIRA · ИСТОРИЧЕСКИЙ АТЛАС'}</p>
      <h1>{title}</h1>
      {children}
    </div>
  </div>
);

function AtlasHome({
  appMode,
  setAppMode,
  selectedYear,
  setSelectedYear,
  selectedCategory,
  setSelectedCategory,
  selectedPolityFilter,
  setSelectedPolityFilter,
  onSelectEvent,
  onRomeFocus,
  onWorldFocus,
  events,
  mapEvents,
  boundaryCoverage,
  historicalEvents,
  mapLayers,
  onToggleLayer,
  activeSurface,
  onSurfaceToggle,
  selectedPolity,
  onSelectPolity,
  selectedRegionalHint,
  onSelectRegionalHint,
  selectedTribe,
  onSelectTribe,
  onOpenTutor,
  onSelectCity,
}) {
  const [isCapitalsOpen, setIsCapitalsOpen] = useState(false);
  const [isTourSelectorOpen, setIsTourSelectorOpen] = useState(false);
  const [activeStoryTour, setActiveStoryTour] = useState(null);
  const [activeTourStepIndex, setActiveTourStepIndex] = useState(0);

  // «Сюжет дня»: детерминированная карточка, скрывается один раз на текущие сутки.
  const dailyStoryKey = useMemo(() => dailyStoryDateKey(), []);
  const dailyEvent = useMemo(() => pickDailyEvent(dailyStoryPool, dailyStoryKey), [dailyStoryKey]);
  const [isDailyStoryDismissed, setIsDailyStoryDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(DAILY_STORY_DISMISS_KEY) === dailyStoryKey;
    } catch (error) {
      return false;
    }
  });
  const dismissDailyStory = () => {
    setIsDailyStoryDismissed(true);
    try {
      window.localStorage.setItem(DAILY_STORY_DISMISS_KEY, dailyStoryKey);
    } catch (error) {
      // storage unavailable
    }
  };
  const handleDailyStoryShowOnMap = () => {
    const longitude = Number(dailyEvent?.longitude);
    const latitude = Number(dailyEvent?.latitude);
    if (Number.isFinite(longitude) && Number.isFinite(latitude)) {
      setSelectedYear(dailyEvent.year);
      useAtlasStore.getState().setFocusedLocation({
        center: [longitude, latitude],
        zoom: 6.4,
        year: dailyEvent.year,
      });
    }
    dismissDailyStory();
  };

  useEffect(() => {
    if (selectedPolity || selectedRegionalHint || selectedTribe || activeSurface) {
      setIsCapitalsOpen(false);
      setIsTourSelectorOpen(false);
    }
  }, [selectedPolity, selectedRegionalHint, selectedTribe, activeSurface]);

  const handleToggleCapitals = () => {
    setIsCapitalsOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsTourSelectorOpen(false);
        onSurfaceToggle?.(null);
        onSelectPolity?.(null);
        onSelectRegionalHint?.(null);
      }
      return next;
    });
  };

  const handleToggleTourSelector = () => {
    setIsTourSelectorOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsCapitalsOpen(false);
        onSurfaceToggle?.(null);
        onSelectPolity?.(null);
        onSelectRegionalHint?.(null);
      }
      return next;
    });
  };

  const handleOpenTutor = () => {
    setIsCapitalsOpen(false);
    setIsTourSelectorOpen(false);
    onSurfaceToggle?.(null);
    onSelectPolity?.(null);
    onSelectRegionalHint?.(null);
    onOpenTutor?.();
  };

  const newsFilters = useMemo(() => {
    const ids = Array.from(new Set(newsEvents.flatMap((event) => getEventCategoryIds(event))));
    return [
      { id: 'all', label: 'Все' },
      ...ids.map((id) => ({ id, label: historicalCategories.find((category) => category.id === id)?.label || id })),
    ];
  }, []);

  return (
    <>
      <div className="atlas-brand" aria-label="MIRA — исторический атлас">
        <span className="atlas-brand-mark"><span /></span>
        <div><strong>MIRA</strong><small>ИСТОРИЯ · МЕСТО · ВРЕМЯ</small></div>
      </div>

      <div className="fixed top-5 right-5 z-50 flex max-w-[calc(100vw-5rem)] flex-wrap items-center justify-end gap-2">
        {appMode === 'news' && (
          <div className="news-filter-strip" aria-label="Категории новостей">
            {newsFilters.map((filter) => (
              <button key={filter.id} type="button" onClick={() => setSelectedCategory(filter.id)} className={selectedCategory === filter.id ? 'is-active' : ''}>
                {filter.label}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setAppMode((mode) => mode === 'history' ? 'news' : 'history');
            setSelectedCategory('all');
            setSelectedPolityFilter?.('');
            if (appMode === 'history') setSelectedYear(timelineMaxYear);
          }}
          className={`mode-toggle ${appMode === 'news' ? 'mode-toggle-live' : ''}`}
          aria-label={appMode === 'history' ? 'Переключиться на демонстрационные события' : 'Вернуться к историческому атласу'}
        >
          {appMode === 'news' ? <Radio size={16} className="animate-pulse" /> : <Globe size={16} />}
          <span>{appMode === 'news' ? 'ДЕМО · СОБЫТИЯ' : 'ИСТОРИЧЕСКИЙ АТЛАС'}</span>
        </button>
      </div>

      <div className="atlas-tool-rail" aria-label="Инструменты карты">
        <button
          type="button"
          className="atlas-tool-rail-ai"
          onClick={handleOpenTutor}
          aria-label="ИИ-педагог по истории MIRA"
          title="🧠 ИИ-педагог MIRA · Анализ эпохи, разбор причин и подготовка к экзаменам (ЕГЭ/ОГЭ)"
        >
          <BrainCircuit size={17} />
          <span className="atlas-tool-rail-ai-pulse" />
        </button>
        <button type="button" className={activeSurface === 'catalog' ? 'is-active' : ''} onClick={() => onSurfaceToggle('catalog')} aria-label="Открыть каталог" aria-expanded={activeSurface === 'catalog'}><Search size={15} /></button>
        <button type="button" className={activeSurface === 'era' ? 'is-active' : ''} onClick={() => onSurfaceToggle('era')} aria-label="Открыть контекст периода" aria-expanded={activeSurface === 'era'}><PanelRight size={15} /></button>
        <button type="button" className={activeSurface === 'layers' ? 'is-active' : ''} onClick={() => onSurfaceToggle('layers')} aria-label="Открыть слои карты" aria-expanded={activeSurface === 'layers'}><Layers3 size={15} /></button>
        <button type="button" className={isCapitalsOpen ? 'is-active' : ''} onClick={handleToggleCapitals} aria-label="Древние столицы" title="Древние центры цивилизаций"><Landmark size={15} /></button>
        <button type="button" className={isTourSelectorOpen || activeStoryTour ? 'is-active' : ''} onClick={handleToggleTourSelector} aria-label="Исторические маршруты" title="Сюжетные исторические маршруты"><Compass size={15} /></button>
        <button type="button" onClick={onRomeFocus} aria-label="Перейти к архивной карте Рима, 30 год до нашей эры" title="Рим · 30 до н. э."><MapPinned size={15} /></button>
        <button type="button" onClick={onWorldFocus} aria-label="Показать общий вид мира" title="Общий вид мира"><Globe size={15} /></button>
        <button type="button" className={activeSurface === 'timeline' ? 'is-active' : ''} onClick={() => onSurfaceToggle('timeline')} aria-label="Открыть временную шкалу" aria-expanded={activeSurface === 'timeline'}><Clock3 size={15} /></button>
      </div>

      {appMode === 'history' && dailyEvent && !isDailyStoryDismissed && (
        <div className="daily-story-card" role="complementary" aria-label="Сюжет дня">
          <div className="daily-story-card-head">
            <span className="panel-eyebrow">СЮЖЕТ ДНЯ</span>
            <button type="button" className="daily-story-card-close" onClick={dismissDailyStory} aria-label="Скрыть сюжет дня"><X size={13} /></button>
          </div>
          <strong className="daily-story-card-title">{dailyEvent.title}</strong>
          <p className="daily-story-card-meta">{formatHistoricalYear(dailyEvent.year)}{dailyEvent.locationName ? ` · ${dailyEvent.locationName}` : ''}</p>
          <div className="daily-story-card-actions">
            <button type="button" onClick={() => onSelectEvent(dailyEvent)}>Открыть</button>
            <button type="button" onClick={handleDailyStoryShowOnMap}>На карте</button>
          </div>
        </div>
      )}

      {isCapitalsOpen && (
        <div className="capitals-popover" role="dialog" aria-label="Древние столицы">
          <div className="capitals-popover-header">
            <span className="panel-eyebrow">ДРЕВНИЕ СТОЛИЦЫ И ЦЕНТРЫ</span>
            <button type="button" className="atlas-surface-close" onClick={() => setIsCapitalsOpen(false)} aria-label="Закрыть"><X size={13} /></button>
          </div>
          <div className="capitals-list">
            {ANCIENT_CAPITALS.map((cap) => {
              const cityData = getCityById(cap.id);
              return (
                <div key={cap.id} className="capital-item-container">
                  <button
                    type="button"
                    className="capital-item"
                    onClick={() => {
                      setSelectedYear(cap.year);
                      useAtlasStore.getState().setFocusedLocation({ center: cap.coords, zoom: cap.zoom, year: cap.year });
                      setIsCapitalsOpen(false);
                    }}
                  >
                    <div className="capital-item-copy">
                      <strong>{cap.name}</strong>
                      <small>{cap.desc}</small>
                    </div>
                    <span className="capital-year-badge">{formatHistoricalYear(cap.year)}</span>
                  </button>
                  {cityData && onSelectCity && (
                    <button
                      type="button"
                      className="capital-dossier-pill"
                      onClick={() => {
                        onSelectCity(cityData);
                        setIsCapitalsOpen(false);
                      }}
                      title={`Открыть историческое досье и архивные фото: ${cityData.name}`}
                    >
                      📖 Досье
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isTourSelectorOpen && (
        <div className="tour-selector-sheet" role="dialog" aria-label="Выбор исторического маршрута">
          <div className="tour-selector-header">
            <div>
              <span className="panel-eyebrow">СЮЖЕТНЫЕ ЭКСКУРСИИ ПО КАРТЕ</span>
              <h3>Исторические маршруты</h3>
            </div>
            <button type="button" className="atlas-surface-close" onClick={() => setIsTourSelectorOpen(false)} aria-label="Закрыть"><X size={15} /></button>
          </div>
          <div className="tours-grid">
            {storyTours.map((tour) => (
              <button
                key={tour.id}
                type="button"
                className="tour-card-btn"
                style={{ borderLeftColor: tour.themeColor }}
                onClick={() => {
                  setActiveStoryTour(tour);
                  setActiveTourStepIndex(0);
                  setIsTourSelectorOpen(false);
                  const firstStep = tour.steps[0];
                  if (firstStep) {
                    setSelectedYear(firstStep.year);
                    useAtlasStore.getState().setFocusedLocation({
                      center: firstStep.coordinates,
                      zoom: firstStep.zoom,
                      year: firstStep.year,
                    });
                  }
                }}
              >
                <div className="tour-card-title-row">
                  <strong>{tour.title}</strong>
                  <span className="tour-card-steps-count">{tour.steps.length} этапов</span>
                </div>
                <p>{tour.shortDescription}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeStoryTour && (
        <StoryTourMode
          tour={activeStoryTour}
          currentStepIndex={activeTourStepIndex}
          onStepChange={setActiveTourStepIndex}
          onClose={() => setActiveStoryTour(null)}
          onNavigateStep={({ coordinates, zoom, year }) => {
            if (Number.isFinite(year)) setSelectedYear(year);
            if (coordinates) {
              useAtlasStore.getState().setFocusedLocation({
                center: coordinates,
                zoom,
                year,
              });
            }
          }}
        />
      )}

      <HistoryCatalogPanel
        events={events}
        selectedYear={selectedYear}
        activeCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        polityFilter={selectedPolityFilter}
        onPolityFilterChange={setSelectedPolityFilter}
        onEventSelect={onSelectEvent}
        isNews={appMode === 'news'}
        isOpen={activeSurface === 'catalog'}
        onClose={() => onSurfaceToggle('catalog')}
      />

      <MapLayerDock values={mapLayers} onChange={onToggleLayer} isOpen={activeSurface === 'layers'} onToggle={() => onSurfaceToggle('layers')} onClose={() => onSurfaceToggle('layers')} />

      {appMode === 'history' ? (
        <>
          <EraInfoPanel
            selectedYear={selectedYear}
            events={allHistoricalEvents}
            boundaryCoverage={boundaryCoverage}
            isOpen={activeSurface === 'era'}
            hasActivePolity={Boolean(selectedPolity || selectedRegionalHint)}
            onToggle={() => onSurfaceToggle('era')}
            onClose={() => onSurfaceToggle('era')}
          />
          <Timeline events={events} selectedYear={selectedYear} onYearChange={setSelectedYear} isOpen={activeSurface === 'timeline'} onToggle={() => onSurfaceToggle('timeline')} onClose={() => onSurfaceToggle('timeline')} />
          {selectedPolity && (
            <PolityDetailsSheet
              polity={selectedPolity}
              onClose={() => onSelectPolity?.(null)}
              events={allHistoricalEvents}
              onSelectEvent={onSelectEvent}
              selectedYear={selectedYear}
            />
          )}
          {selectedRegionalHint && (
            <RegionalHintCard
              hint={selectedRegionalHint}
              onClose={() => onSelectRegionalHint?.(null)}
              onOpenEvent={(eventId) => {
                const ev = allHistoricalEvents.find((e) => e.id === eventId);
                if (ev) {
                  onSelectEvent?.(ev);
                }
              }}
              selectedYear={selectedYear}
            />
          )}
          {selectedTribe && (
            <IndigenousTribeModal
              tribe={selectedTribe}
              onClose={() => onSelectTribe?.(null)}
              selectedYear={selectedYear}
            />
          )}
        </>
      ) : (
        <div className="real-time-banner">
          <span className="real-time-pulse" /> СОБЫТИЯ В ДЕМО-ЛЕНТЕ · НЕ ОБНОВЛЯЕТСЯ В РЕАЛЬНОМ ВРЕМЕНИ
        </div>
      )}

      <a className="study-quick-link" href="/study">
        <GraduationCap size={16} /> Подготовка к экзамену
      </a>
      <div className="map-events-count" aria-live="polite">{mapEvents.length} {mapEvents.length === 1 ? 'событие' : 'событий'} на глобусе</div>
    </>
  );
}

function App() {
  const [selectedYear, setSelectedYear] = useState(() => {
    const link = getDeepLink();
    if (link.year !== null) return link.year;
    if (link.event && Number.isFinite(link.event.year)) return link.event.year;
    return 2022;
  });
  const [romeFocusRequest, setRomeFocusRequest] = useState(0);
  const [worldFocusRequest, setWorldFocusRequest] = useState(0);
  const [boundaryCoverage, setBoundaryCoverage] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(() => getDeepLink().event);
  const [isModalOpen, setIsModalOpen] = useState(() => Boolean(getDeepLink().event));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState(null);
  const [appMode, setAppMode] = useState('history');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPolityFilter, setSelectedPolityFilter] = useState(() => getDeepLink().polity);
  const [activeSurface, setActiveSurface] = useState(null);
  const [selectedPolity, setSelectedPolity] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedArtifact, setSelectedArtifact] = useState(null);
  const [selectedRegionalHint, setSelectedRegionalHint] = useState(null);
  const [selectedTribe, setSelectedTribe] = useState(null);
  const [isGlobalTutorOpen, setIsGlobalTutorOpen] = useState(false);
  const [mapLayers, setMapLayers] = useState({
    events: true,
    photos: true,
    boundaries: true,
    cities: true,
    russiaTerritories: true,
    russiaPersons: true,
    russiaArtifacts: true,
    indigenousTribes: true,
    tradeRoutes: true,
    eurasiaArchive: false,
    atmosphere: false,
    stars: true,
  });
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem('mira.favoriteEvents') || '[]');
    } catch (error) {
      return [];
    }
  });

  useEffect(() => {
    window.localStorage.setItem('mira.favoriteEvents', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    const handleShortcut = (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable) return;
      if (event.key === 'Escape') {
        if (selectedRegionalHint) setSelectedRegionalHint(null);
        if (selectedPolity) setSelectedPolity(null);
        if (selectedTribe) setSelectedTribe(null);
        if (activeSurface) setActiveSurface(null);
        if (isSidebarOpen) setIsSidebarOpen(false);
        return;
      }
      const shortcuts = { c: 'catalog', p: 'era', l: 'layers', t: 'timeline' };
      const nextSurface = shortcuts[event.key.toLowerCase()];
      if (nextSurface) {
        setSelectedPolity(null);
        setSelectedRegionalHint(null);
        setSelectedTribe(null);
        setActiveSurface((current) => current === nextSurface ? null : nextSurface);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [activeSurface, isSidebarOpen, selectedPolity, selectedRegionalHint, selectedTribe]);

  const eventSet = appMode === 'history' ? allHistoricalEvents : newsEvents;
  const filteredEvents = useMemo(() => {
    const byCategory = eventSet.filter((event) => eventMatchesCategory(event, selectedCategory));
    return appMode === 'history' ? applyPolityFilter(byCategory, selectedPolityFilter) : byCategory;
  }, [appMode, eventSet, selectedCategory, selectedPolityFilter]);
  const mapEvents = useMemo(() => appMode === 'news'
    ? filteredEvents
    : filteredEvents.filter((event) => {
      if (!Number.isFinite(event.year) || event.year < timelineMinYear || event.year > timelineMaxYear) return false;
      const window = getHistoricalWindow(selectedYear);
      return Math.abs(event.year - selectedYear) <= window;
    }),
  [appMode, filteredEvents, selectedYear]);

  const handleSelectEvent = useCallback((event) => {
    if (Number.isFinite(event.year)) setSelectedYear(event.year);
    setSelectedEvent(event);
    setIsModalOpen(true);
    setSelectedPolity(null);
    setSelectedRegionalHint(null);
    setSelectedTribe(null);
    setActiveSurface(null);
  }, []);

  const handleCloseModal = useCallback((open = false) => {
    if (open) return;
    setIsModalOpen(false);
    window.setTimeout(() => setSelectedEvent(null), 250);
  }, []);

  const handleVisualizeEvent = useCallback((event) => {
    const longitude = Number(event?.longitude);
    const latitude = Number(event?.latitude);
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
    const year = Number.isFinite(event.year) ? event.year : selectedYear;
    const isRome = Math.abs(longitude - 12.4964) < 1.7 && Math.abs(latitude - 41.9028) < 1.15;
    const isGreenland = longitude >= -75 && longitude <= -10 && latitude >= 58 && latitude <= 84.5;
    const isAntarctica = latitude <= -60;
    setSelectedYear(year);
    useAtlasStore.getState().setFocusedLocation({
      center: [longitude, latitude],
      zoom: isRome ? 11.2 : isGreenland ? 4.8 : isAntarctica ? 3.8 : (event.zoom || 6.2),
      year,
    });
    setSelectedPolity(null);
    setSelectedRegionalHint(null);
    setSelectedTribe(null);
    setActiveSurface(null);
    handleCloseModal(false);
  }, [handleCloseModal, selectedYear]);

  const toggleFavorite = useCallback((eventId) => {
    setFavoriteIds((ids) => ids.includes(eventId) ? ids.filter((id) => id !== eventId) : [...ids, eventId]);
  }, []);

  const toggleMapLayer = useCallback((layerId) => {
    setMapLayers((layers) => ({ ...layers, [layerId]: !layers[layerId] }));
  }, []);

  const handleSelectPolity = useCallback((polity) => {
    setSelectedPolity(polity);
    if (polity) {
      setSelectedRegionalHint(null);
      setSelectedTribe(null);
      setActiveSurface(null);
    }
  }, []);

  const handleSelectRegionalHint = useCallback((hint) => {
    setSelectedRegionalHint(hint);
    if (hint) {
      setSelectedPolity(null);
      setSelectedTribe(null);
      setActiveSurface(null);
    }
  }, []);

  const handleSelectTribe = useCallback((tribe) => {
    setSelectedTribe(tribe);
    if (tribe) {
      setSelectedPolity(null);
      setSelectedRegionalHint(null);
      setActiveSurface(null);
    }
  }, []);

  const handleFocusCity = useCallback((city) => {
    if (!city) return;
    let center = null;
    if (Array.isArray(city) && city.length >= 2) {
      center = [Number(city[0]), Number(city[1])];
    } else if (Array.isArray(city.center) && city.center.length >= 2) {
      center = [Number(city.center[0]), Number(city.center[1])];
    } else if (Array.isArray(city.coordinates) && city.coordinates.length >= 2) {
      center = [Number(city.coordinates[0]), Number(city.coordinates[1])];
    } else if (Array.isArray(city.coords) && city.coords.length >= 2) {
      center = [Number(city.coords[0]), Number(city.coords[1])];
    } else if (Number.isFinite(Number(city.longitude)) && Number.isFinite(Number(city.latitude))) {
      center = [Number(city.longitude), Number(city.latitude)];
    } else if (Number.isFinite(Number(city.lng)) && Number.isFinite(Number(city.lat))) {
      center = [Number(city.lng), Number(city.lat)];
    }

    if (!center || !Number.isFinite(center[0]) || !Number.isFinite(center[1])) {
      console.warn('[handleFocusCity] Cannot determine valid coordinates from city object:', city);
      return;
    }

    const year = Number.isFinite(city.year)
      ? city.year
      : Number.isFinite(city.foundingYear)
        ? (city.foundingYear > -100 ? city.foundingYear : -30)
        : selectedYear;

    const zoom = Number.isFinite(city.zoom) ? city.zoom : 11.2;

    setSelectedYear(year);
    useAtlasStore.getState().setFocusedLocation({
      center,
      zoom,
      year,
    });
  }, [selectedYear]);

  const toggleSurface = useCallback((surface) => {
    setSelectedPolity(null);
    setSelectedRegionalHint(null);
    setActiveSurface((current) => current === surface ? null : surface);
  }, []);
  const requestRomeArchive = () => {
    setSelectedYear(-30);
    setRomeFocusRequest((request) => request + 1);
  };
  const requestWorldView = () => setWorldFocusRequest((request) => request + 1);

  return (
    <Router>
      <div className="App relative h-screen w-full overflow-hidden bg-black text-white selection:bg-amber-400 selection:text-black">
        <Sidebar
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          activeSubMenu={activeSubMenu}
          setActiveSubMenu={setActiveSubMenu}
          onOpenTutor={() => setIsGlobalTutorOpen(true)}
        />

        <MapLibreBackground
          selectedYear={selectedYear}
          onYearChange={setSelectedYear}
          romeFocusRequest={romeFocusRequest}
          worldFocusRequest={worldFocusRequest}
          events={mapEvents}
          allEvents={filteredEvents}
          mapLayers={mapLayers}
          onSelectEvent={handleSelectEvent}
          onSelectCity={setSelectedCity}
          onSelectPerson={setSelectedPerson}
          onSelectArtifact={setSelectedArtifact}
          onBoundaryCoverage={setBoundaryCoverage}
          selectedPolity={selectedPolity}
          onSelectPolity={handleSelectPolity}
          selectedRegionalHint={selectedRegionalHint}
          onSelectRegionalHint={handleSelectRegionalHint}
          selectedTribe={selectedTribe}
          onSelectTribe={handleSelectTribe}
        />

        <Routes>
          <Route path="/" element={
            <AtlasHome
              appMode={appMode}
              setAppMode={setAppMode}
              selectedYear={selectedYear}
              setSelectedYear={setSelectedYear}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedPolityFilter={selectedPolityFilter}
              setSelectedPolityFilter={setSelectedPolityFilter}
              onSelectEvent={handleSelectEvent}
              onRomeFocus={requestRomeArchive}
              onWorldFocus={requestWorldView}
              events={filteredEvents}
              mapEvents={mapEvents}
              boundaryCoverage={boundaryCoverage}
              historicalEvents={allHistoricalEvents}
              mapLayers={mapLayers}
              onToggleLayer={toggleMapLayer}
              activeSurface={activeSurface}
              onSurfaceToggle={toggleSurface}
              selectedPolity={selectedPolity}
              onSelectPolity={handleSelectPolity}
              selectedRegionalHint={selectedRegionalHint}
              onSelectRegionalHint={handleSelectRegionalHint}
              selectedTribe={selectedTribe}
              onSelectTribe={handleSelectTribe}
              onOpenTutor={() => setIsGlobalTutorOpen(true)}
              onSelectCity={setSelectedCity}
            />
          } />
          <Route path="/study" element={<PageWrapper title="Подготовка к экзамену" eyebrow="ЗАКРЕПИТЕ ЗНАНИЯ · ПРОВЕРЬТЕ СЕБЯ"><StudyModePage /></PageWrapper>} />
          <Route
            path="/polity/:id"
            element={(
              <PolityProfilePage
                events={allHistoricalEvents}
                onSelectEvent={handleSelectEvent}
                selectedYear={selectedYear}
              />
            )}
          />
          <Route path="/profile" element={<PageWrapper title="Мой профиль"><ProfilePage activeSubMenu={activeSubMenu} /></PageWrapper>} />
          <Route path="/library" element={<PageWrapper title="Библиотека"><LibraryPage activeSubMenu={activeSubMenu} events={allHistoricalEvents} favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} onSelectEvent={handleSelectEvent} /></PageWrapper>} />
          <Route path="/map-prototype" element={(
            <React.Suspense fallback={<div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'grid', placeItems: 'center', color: '#eef4f6', background: '#071018' }}>Загрузка картографического прототипа…</div>}>
              <MapLibreAtlasPrototype
                selectedYear={selectedYear}
                onYearChange={setSelectedYear}
                events={mapEvents}
                allEvents={filteredEvents}
                onSelectEvent={handleSelectEvent}
                onSelectCity={setSelectedCity}
                onBoundaryCoverage={setBoundaryCoverage}
                romeFocusRequest={romeFocusRequest}
                worldFocusRequest={worldFocusRequest}
                selectedRegionalHint={selectedRegionalHint}
                onSelectRegionalHint={handleSelectRegionalHint}
                selectedTribe={selectedTribe}
                onSelectTribe={handleSelectTribe}
                mapLayers={mapLayers}
                onToggleLayer={toggleMapLayer}
              />
            </React.Suspense>
          )} />
          <Route path="/settings" element={<PageWrapper title="Настройки"><SettingsPage activeSubMenu={activeSubMenu} /></PageWrapper>} />
        </Routes>

        <EventModal
          event={selectedEvent}
          events={allHistoricalEvents}
          isOpen={isModalOpen}
          onSelectEvent={handleSelectEvent}
          onSelectPerson={(person) => {
            setIsModalOpen(false);
            setSelectedPerson(person);
          }}
          onSelectArtifact={(artifact) => {
            setIsModalOpen(false);
            setSelectedArtifact(artifact);
          }}
          onVisualizeEvent={handleVisualizeEvent}
          isFavorite={selectedEvent ? favoriteIds.includes(selectedEvent.id) : false}
          onToggleFavorite={toggleFavorite}
          onClose={handleCloseModal}
        />

        <PersonDossierModal
          person={selectedPerson}
          isOpen={Boolean(selectedPerson)}
          onClose={() => setSelectedPerson(null)}
          onFocusLocation={(loc) => {
            if (Number.isFinite(loc?.year)) setSelectedYear(loc.year);
            useAtlasStore.getState().setFocusedLocation(loc);
          }}
          onSelectEvent={handleSelectEvent}
          events={allHistoricalEvents}
        />

        <ArtifactModal
          artifact={selectedArtifact}
          isOpen={Boolean(selectedArtifact)}
          onClose={() => setSelectedArtifact(null)}
          onFocusLocation={(loc) => {
            if (Number.isFinite(loc?.year)) setSelectedYear(loc.year);
            useAtlasStore.getState().setFocusedLocation(loc);
          }}
        />

        <CityHistoryModal
          city={selectedCity}
          isOpen={Boolean(selectedCity)}
          onClose={() => setSelectedCity(null)}
          onFocusCity={handleFocusCity}
          onSelectEvent={handleSelectEvent}
          events={allHistoricalEvents}
        />

        <AiHistoryTutorModal
          isOpen={isGlobalTutorOpen}
          onClose={setIsGlobalTutorOpen}
          selectedYear={selectedYear}
          activeEvent={selectedEvent}
        />
      </div>
    </Router>
  );
}

export default App;
