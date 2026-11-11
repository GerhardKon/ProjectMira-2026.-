import React, { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, ChevronDown, GraduationCap, MapPin, Search, Shuffle, X } from 'lucide-react';
import { eventMatchesCategory, getPrimaryCategory, historicalCategories } from '../data/historicalTaxonomy';
import { POLITY_FILTER_ALL, buildPolityFilterOptions, filterPolityOptions } from '../data/polityEventFilter';
import { POLITY_PROFILE_INDEX } from '../data/eventPolityIndex';
import { formatHistoricalYear } from '../data/timelinePeriods';

const regions = ['Все регионы', 'Европа', 'Азия', 'Африка', 'Северная Америка', 'Южная Америка', 'Океания'];

function classifyRegion(event) {
  if (event.region) return event.region;
  const { latitude: lat, longitude: lon } = event;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return 'Другой регион';
  if (lon >= -18 && lon <= 52 && lat >= -35 && lat <= 37) return 'Африка';
  if (lon >= 110 && lat <= 0) return 'Океания';
  if (lon >= -82 && lon <= -34 && lat < 15) return 'Южная Америка';
  if (lon >= -170 && lon <= -45 && lat >= 15) return 'Северная Америка';
  if (lon >= -12 && lon < 45 && lat >= 35) return 'Европа';
  if (lon >= 40 || lon < -170) return 'Азия';
  return 'Другой регион';
}

const HistoryCatalogPanel = ({ events = [], selectedYear, activeCategory, onCategoryChange, onEventSelect, isNews = false, isOpen = true, onClose, polityFilter = POLITY_FILTER_ALL, onPolityFilterChange }) => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('Все регионы');
  const [range, setRange] = useState('all');
  const [examOnly, setExamOnly] = useState(false);
  const [lastRandomEventId, setLastRandomEventId] = useState(null);

  // Державы берутся из готового индекса EVENT_POLITY_MAP: список ограничен первыми 80 по
  // числу событий, а строка поиска дополнительно сужает его, поэтому выбрать можно и
  // редкую политию, просто набрав её название.
  const polityOptions = useMemo(() => buildPolityFilterOptions(), []);
  const visiblePolityOptions = useMemo(() => filterPolityOptions(polityOptions, query), [polityOptions, query]);
  const selectedPolityLabel = polityFilter ? (POLITY_PROFILE_INDEX[polityFilter]?.nameRu || polityFilter) : '';
  const selectedPolityVisible = visiblePolityOptions.some((option) => option.id === polityFilter);

  const matchingEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru');
    return events
      .filter((event) => eventMatchesCategory(event, activeCategory))
      .filter((event) => !examOnly || event.examTags?.length)
      .filter((event) => region === 'Все регионы' || classifyRegion(event) === region)
      .filter((event) => {
        if (!normalizedQuery) return true;
        const text = [event.title, event.description, event.fullText, event.locationName, event.region, ...(event.participants || [])].join(' ').toLocaleLowerCase('ru');
        return text.includes(normalizedQuery);
      })
      .filter((event) => {
        if (isNews || range === 'all' || !Number.isFinite(event.year)) return true;
        return Math.abs(event.year - selectedYear) <= Number(range);
      })
      .sort((a, b) => {
        if (!Number.isFinite(a.year)) return -1;
        if (!Number.isFinite(b.year)) return 1;
        return Math.abs(a.year - selectedYear) - Math.abs(b.year - selectedYear);
      });
  }, [events, activeCategory, region, query, range, selectedYear, isNews, examOnly]);

  const openRandomArticle = () => {
    const alternatives = matchingEvents.filter((event) => event.id !== lastRandomEventId);
    const pool = alternatives.length ? alternatives : matchingEvents;
    if (!pool.length) return;
    const event = pool[Math.floor(Math.random() * pool.length)];
    setLastRandomEventId(event.id);
    onEventSelect?.(event);
  };

  // Клавиатурная навигация по выдаче: стрелки переводят фокус между статьями, Home/End —
  // к первой и последней, Enter открывает статью (штатное поведение кнопки).
  const handleResultsKeyDown = (event) => {
    const items = Array.from(event.currentTarget.querySelectorAll('.catalog-event'));
    if (!items.length) return;
    const currentIndex = items.indexOf(document.activeElement);
    const targets = {
      ArrowDown: currentIndex + 1,
      ArrowUp: currentIndex - 1,
      Home: 0,
      End: items.length - 1,
    };
    const targetIndex = targets[event.key];
    if (targetIndex === undefined) return;
    event.preventDefault();
    items[Math.max(0, Math.min(items.length - 1, targetIndex))].focus();
  };

  if (!isOpen) return null;

  return (
    <aside className="history-catalog" aria-label="Энциклопедия истории">
      <div className="catalog-heading">
        <div>
          <p className="panel-eyebrow">{isNews ? 'ЛЕНТА СОБЫТИЙ' : 'ЭНЦИКЛОПЕДИЯ ИСТОРИИ'}</p>
          <h2>{isNews ? 'Новости на карте' : 'Найти статью'}</h2>
        </div>
        <div className="catalog-heading-actions">
          <span className="catalog-count">{matchingEvents.length}</span>
          <button type="button" className="atlas-surface-close" onClick={onClose} aria-label="Свернуть каталог"><X size={14} /></button>
        </div>
      </div>

      {!isNews && (
        <button type="button" className="catalog-random-button" onClick={openRandomArticle} disabled={!matchingEvents.length}>
          <Shuffle size={14} aria-hidden="true" /> Открыть случайную статью
        </button>
      )}

      <label className="catalog-search">
        <Search size={16} aria-hidden="true" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Статья, место, участник…" />
        <span className="sr-only">Поиск статей и событий</span>
      </label>

      <div className="catalog-filters">
        <label>
          <span className="sr-only">Историческая категория</span>
          <select value={activeCategory} onChange={(event) => onCategoryChange(event.target.value)}>
            {historicalCategories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
          </select>
          <ChevronDown size={13} aria-hidden="true" />
        </label>
        <label>
          <span className="sr-only">Регион мира</span>
          <select value={region} onChange={(event) => setRegion(event.target.value)}>
            {regions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <ChevronDown size={13} aria-hidden="true" />
        </label>
        {!isNews && (
          <label>
            <span className="sr-only">Держава по реконструкции границ</span>
            <select
              value={polityFilter}
              onChange={(event) => onPolityFilterChange?.(event.target.value)}
              aria-label="Фильтр по державе"
              title="Державы определены по реконструкции границ Cliopatria: событие относится к державе, чья территория и период его охватывают"
            >
              <option value={POLITY_FILTER_ALL}>Все державы</option>
              {visiblePolityOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.label} · {option.count}</option>
              ))}
              {polityFilter !== POLITY_FILTER_ALL && !selectedPolityVisible && (
                <option value={polityFilter}>{selectedPolityLabel}</option>
              )}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>
        )}
        {!isNews && (
          <label>
            <span className="sr-only">Временной диапазон от выбранного года</span>
            <select value={range} onChange={(event) => setRange(event.target.value)}>
              <option value="all">Весь период</option>
              <option value="25">±25 лет</option>
              <option value="100">±100 лет</option>
              <option value="500">±500 лет</option>
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>
        )}
        {!isNews && <button type="button" className={`catalog-exam-filter ${examOnly ? 'is-active' : ''}`} onClick={() => setExamOnly((value) => !value)} aria-pressed={examOnly}><GraduationCap size={13} /> ЕГЭ · ОГЭ</button>}
      </div>

      {!isNews && <div className="catalog-time-context"><CalendarDays size={13} /> Ближайший к выбранному на глобусе году</div>}

      {!isNews && <p className="sr-only">Результаты подобраны по году на глобусе. Стрелки вверх и вниз переносят фокус между статьями, Home и End — к первой и последней, Enter открывает статью.</p>}

      <div className="catalog-results" aria-live="polite" aria-label="Результаты каталога" onKeyDown={handleResultsKeyDown}>
        {matchingEvents.slice(0, 30).map((event) => {
          const category = getPrimaryCategory(event);
          return (
            <button className="catalog-event" key={event.id} type="button" onClick={() => onEventSelect(event)}>
              <span className="catalog-event-mark" style={{ '--category-color': category.color }} />
              <span className="catalog-event-copy">
                <span className="catalog-event-title">{event.title}</span>
                <span className="catalog-event-meta">
                  {Number.isFinite(event.year) && <span>{formatHistoricalYear(event.year)}</span>}
                  {event.date && !Number.isFinite(event.year) && <span>{event.date}</span>}
                  {event.locationName && <span><MapPin size={11} /> {event.locationName}</span>}
                </span>
              </span>
              <span className="catalog-event-category" title={category.label}>{category.label}</span>
            </button>
          );
        })}
        {matchingEvents.length === 0 && (
          <div className="catalog-empty">
            <BookOpen size={19} />
            <p>
              {polityFilter !== POLITY_FILTER_ALL
                ? `В корпусе нет статей, привязанных к державе «${selectedPolityLabel}» при текущих фильтрах.`
                : 'Материалов по этим фильтрам пока нет.'}
            </p>
            <span>
              {polityFilter !== POLITY_FILTER_ALL
                ? 'Снимите фильтр по державе или смените тему, регион и временной диапазон. Границы политий — реконструкция, часть событий осталась без привязки.'
                : 'Смените тему, регион или временной диапазон.'}
            </span>
            {polityFilter !== POLITY_FILTER_ALL && (
              <button type="button" className="catalog-polity-reset" onClick={() => onPolityFilterChange?.(POLITY_FILTER_ALL)}>
                Сбросить фильтр по державе
              </button>
            )}
          </div>
        )}
        {matchingEvents.length > 30 && <div className="catalog-more">Показаны ближайшие 30 из {matchingEvents.length}</div>}
      </div>
    </aside>
  );
};

export default HistoryCatalogPanel;
