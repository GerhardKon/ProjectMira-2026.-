import React, { useMemo } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Clock3, MapPinned, X } from 'lucide-react';
import { formatHistoricalYear, periodForYear } from '../data/timelinePeriods';

const EraInfoPanel = ({ selectedYear, events = [], boundaryCoverage = null, isOpen = false, hasActivePolity = false, onToggle, onClose }) => {
  const currentPeriod = useMemo(() => periodForYear(selectedYear), [selectedYear]);
  const periodEvents = useMemo(() => events
    .filter((event) => Number.isFinite(event.year) && Math.abs(event.year - selectedYear) <= 100)
    .sort((a, b) => Math.abs(a.year - selectedYear) - Math.abs(b.year - selectedYear))
    .slice(0, 4), [events, selectedYear]);

  if (hasActivePolity) return null;

  return (
    <>
      <button
        type="button"
        aria-label={isOpen ? 'Свернуть контекст периода' : 'Показать контекст периода'}
        aria-expanded={isOpen}
        onClick={onToggle}
        className={`era-panel-toggle ${isOpen ? 'is-open' : ''}`}
      >
        {isOpen ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
      </button>
      {isOpen && <aside className="era-context-panel is-open" aria-label="Контекст выбранного периода">
        <div className="era-context-head">
          <div className="era-context-head-row"><p className="panel-eyebrow">КОНТЕКСТ ПЕРИОДА</p><button type="button" className="atlas-surface-close" onClick={onClose} aria-label="Свернуть контекст периода"><X size={14} /></button></div>
          <h2>{currentPeriod.name}</h2>
          <span className="era-context-date"><Clock3 size={13} /> {formatHistoricalYear(selectedYear)}</span>
        </div>
        <div className="era-context-content">
          <p className="era-context-description">{currentPeriod.description}</p>
          <div className="era-context-stat">
            <span className="era-context-icon"><BookOpen size={15} /></span>
            <div><strong>{periodEvents.length}</strong><span>события в пределах ±100 лет в каталоге</span></div>
          </div>
          <div className="boundary-coverage-note">
            <MapPinned size={14} />
            <div className="boundary-coverage-copy">
              <span>{boundaryCoverage || 'Исторические границы отображаются только при наличии источника и подходящего временного интервала.'}</span>
              <a className="boundary-data-source" href="https://doi.org/10.5281/zenodo.14714684" target="_blank" rel="noreferrer noopener" aria-label="Источник исторических границ Cliopatria версии 0.1.3, лицензия Creative Commons Attribution 4.0">
                Источник границ · Cliopatria v0.1.3 · CC BY 4.0
              </a>
            </div>
          </div>
          <div className="era-context-events">
            <p className="panel-eyebrow">РЯДОМ ПО ВРЕМЕНИ</p>
            {periodEvents.length ? periodEvents.map((event) => (
              <div className="era-event-row" key={event.id}>
                <span>{event.title}</span>
                <small>{formatHistoricalYear(event.year)}</small>
              </div>
            )) : <p className="era-empty">Для этой даты в текущем каталоге пока нет событий. Это пробел покрытия, а не отсутствие исторических процессов.</p>}
          </div>
          <a className="era-study-link" href="/study">Перейти к заданиям <ChevronRight size={14} /></a>
        </div>
      </aside>}
    </>
  );
};

export default EraInfoPanel;
