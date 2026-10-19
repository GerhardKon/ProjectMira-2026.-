import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Calendar, Grid, List, MapPin, Search } from 'lucide-react';
import { getPrimaryCategory } from '../../data/historicalTaxonomy';
import { formatHistoricalYear } from '../../data/timelinePeriods';

const LibraryPage = ({ events = [], favoriteIds = [], onToggleFavorite, onSelectEvent }) => {
  const [viewMode, setViewMode] = useState('grid');
  const [query, setQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(true);

  const visibleEvents = useMemo(() => events
    .filter((event) => !showSavedOnly || favoriteIds.includes(event.id))
    .filter((event) => {
      const text = [event.title, event.description, event.locationName, event.region, event.type].join(' ').toLocaleLowerCase('ru');
      return text.includes(query.trim().toLocaleLowerCase('ru'));
    })
    .sort((a, b) => (b.year || 0) - (a.year || 0)), [events, favoriteIds, query, showSavedOnly]);

  return (
    <div className="library-page pb-20">
      <div className="library-toolbar">
        <label className="library-search">
          <Search size={16} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск по сохранённым событиям…" />
        </label>
        <div className="library-view-toggle" aria-label="Вид библиотеки">
          <button type="button" className={viewMode === 'grid' ? 'is-active' : ''} onClick={() => setViewMode('grid')} aria-label="Плитка"><Grid size={15} /></button>
          <button type="button" className={viewMode === 'list' ? 'is-active' : ''} onClick={() => setViewMode('list')} aria-label="Список"><List size={15} /></button>
        </div>
      </div>

      <div className="library-heading-row">
        <div>
          <p className="panel-eyebrow">ЛИЧНЫЙ АРХИВ</p>
          <h2>{showSavedOnly ? 'Сохранённые события' : 'Весь каталог'}</h2>
          <p>Собирайте собственную траекторию подготовки из проверяемых исторических карточек.</p>
        </div>
        <button type="button" className={`atlas-button ${!showSavedOnly ? 'atlas-button-primary' : ''}`} onClick={() => setShowSavedOnly((value) => !value)}>
          {showSavedOnly ? 'Показать весь каталог' : 'Только сохранённые'}
        </button>
      </div>

      {visibleEvents.length > 0 ? (
        <div className={`library-events ${viewMode === 'list' ? 'is-list' : ''}`}>
          {visibleEvents.map((event) => {
            const category = getPrimaryCategory(event);
            const isFavorite = favoriteIds.includes(event.id);
            return (
              <article className="library-event-card" key={event.id}>
                <button type="button" className="library-event-main" onClick={() => onSelectEvent?.(event)}>
                  <div className="library-event-accent" style={{ background: category.color }} />
                  <div className="library-event-copy">
                    <span className="library-event-category" style={{ color: category.color }}>{category.label}</span>
                    <h3>{event.title}</h3>
                    <p>{event.description}</p>
                    <div className="library-event-meta">
                      <span><Calendar size={12} /> {formatHistoricalYear(event.year)}</span>
                      {event.locationName && <span><MapPin size={12} /> {event.locationName}</span>}
                    </div>
                  </div>
                </button>
                <button type="button" className={`library-bookmark ${isFavorite ? 'is-saved' : ''}`} onClick={() => onToggleFavorite?.(event.id)} aria-label={isFavorite ? `Удалить из сохранённых: ${event.title}` : `Сохранить: ${event.title}`} aria-pressed={isFavorite}>
                  {isFavorite ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="library-empty">
          <Bookmark size={24} />
          <h3>{showSavedOnly ? 'Библиотека пока пуста' : 'Ничего не найдено'}</h3>
          <p>{showSavedOnly ? 'Откройте событие на карте и нажмите «Сохранить», чтобы вернуться к нему позже.' : 'Попробуйте изменить поисковый запрос.'}</p>
          {showSavedOnly && <a href="/" className="atlas-button atlas-button-primary">Перейти к карте</a>}
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
