import React, { useEffect } from 'react';
import { Compass, ExternalLink, Globe, Info, MapPin, Sparkles, X } from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';

const RegionalHintCard = ({
  hint,
  onClose,
  onOpenEvent,
  selectedYear,
}) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!hint) return null;

  const currentYearLabel = Number.isFinite(selectedYear) ? formatHistoricalYear(selectedYear) : '';
  const isGreenland = hint.type === 'greenland';
  const isAntarctica = hint.type === 'antarctica';
  const isCoverageGap = hint.type === 'coverage-gap';
  const isRegionalHorizon = hint.type === 'regional-horizon';

  const hasHorizons = (isGreenland || isAntarctica || isRegionalHorizon) && Array.isArray(hint.cultures) && hint.cultures.length > 0;
  const activeHorizons = hasHorizons
    ? hint.cultures.filter((c) => c.active)
    : [];
  const inactiveHorizons = hasHorizons
    ? hint.cultures.filter((c) => !c.active)
    : [];

  return (
    <aside
      className="regional-hint-card"
      role="dialog"
      aria-labelledby="regional-hint-title"
      aria-modal="false"
    >
      <header className="regional-hint-card__header">
        <div className="regional-hint-card__title-group">
          <span className="regional-hint-card__eyebrow">
            <Compass size={12} /> РЕГИОНАЛЬНЫЙ КОНТЕКСТ
          </span>
          <h3 id="regional-hint-title">{hint.title}</h3>
          <div className="regional-hint-card__meta-row">
            {hint.continent && (
              <span className="regional-hint-card__continent-badge">
                <Globe size={11} /> {hint.continent}
              </span>
            )}
            {hint.subRegion && (
              <span className="regional-hint-card__subregion-badge">
                {hint.subRegion}
              </span>
            )}
            {hint.coordinate && (
              <span className="regional-hint-card__coord-badge">
                <MapPin size={11} /> {hint.coordinate}
              </span>
            )}
            {currentYearLabel && (
              <span className="regional-hint-card__year-badge">
                {currentYearLabel}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          className="regional-hint-card__close-btn"
          onClick={onClose}
          aria-label="Закрыть карточку региона"
          title="Закрыть (Escape)"
        >
          <X size={16} />
        </button>
      </header>

      <div className="regional-hint-card__body">
        <p className="regional-hint-card__summary">{hint.summary}</p>

        {hasHorizons && (
          <div className="regional-hint-card__greenland-content">
            {activeHorizons.length > 0 ? (
              <div className="regional-hint-card__section">
                <h4 className="regional-hint-card__section-title regional-hint-card__section-title--active">
                  <Sparkles size={12} /> {isAntarctica ? `АКТИВНЫЙ ИСТОРИЧЕСКИЙ ЭТАП ДЛЯ ${currentYearLabel.toUpperCase()}` : `АКТИВНЫЕ КУЛЬТУРЫ И ГОРИЗОНТЫ ДЛЯ ${currentYearLabel.toUpperCase()}`}
                </h4>
                <div className="regional-hint-card__culture-list">
                  {activeHorizons.map((culture) => (
                    <article key={culture.id} className="regional-culture-card regional-culture-card--active">
                      <div className="regional-culture-card__head">
                        <strong>{culture.name}</strong>
                        <span className="regional-culture-card__period">{culture.period}</span>
                      </div>
                      <p className="regional-culture-card__region"><strong>Ареал:</strong> {culture.region}</p>
                      <p className="regional-culture-card__desc">{culture.description}</p>
                      {culture.eventId && (
                        <button
                          type="button"
                          className="regional-culture-card__event-btn"
                          onClick={() => onOpenEvent?.(culture.eventId)}
                        >
                          <MapPin size={13} /> Открыть опорное событие · {culture.name}
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              <div className="regional-hint-card__gap-note">
                <Info size={14} />
                <span>
                  В нашей краткой выборке нет отдельного горизонта ровно на {currentYearLabel}.
                  Ниже показана общая последовательность.
                </span>
              </div>
            )}

            {inactiveHorizons.length > 0 && (
              <div className="regional-hint-card__section">
                <h4 className="regional-hint-card__section-title">
                  {isAntarctica ? 'ХРОНОЛОГИЯ ИССЛЕДОВАНИЙ И ОТКРЫТИЙ' : isGreenland ? 'ОБЩАЯ АРХЕОЛОГИЧЕСКАЯ ПОСЛЕДОВАТЕЛЬНОСТЬ' : 'ХРОНОЛОГИЧЕСКАЯ ПОСЛЕДОВАТЕЛЬНОСТЬ ЭПОХ'}
                </h4>
                <div className="regional-hint-card__culture-list">
                  {inactiveHorizons.map((culture) => (
                    <article key={culture.id} className="regional-culture-card">
                      <div className="regional-culture-card__head">
                        <strong>{culture.name}</strong>
                        <span className="regional-culture-card__period">{culture.period}</span>
                      </div>
                      <p className="regional-culture-card__region"><strong>Ареал:</strong> {culture.region}</p>
                      <p className="regional-culture-card__desc">{culture.description}</p>
                      {culture.eventId && (
                        <button
                          type="button"
                          className="regional-culture-card__event-btn regional-culture-card__event-btn--quiet"
                          onClick={() => onOpenEvent?.(culture.eventId)}
                        >
                          <MapPin size={13} /> Открыть опорное событие
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            <div className="regional-hint-card__disclaimer">
              {isAntarctica
                ? 'Антарктида не имеет постоянного коренного населения. Континент защищён Договором об Антарктике 1959 года как нейтральная территория исключительно мирных научных исследований.'
                : 'Археологические культуры и исторические горизонты указаны в соответствии с академической хронологией. Границы ареалов носят диффузный характер и не являются жесткими государственными демаркациями.'}
            </div>
          </div>
        )}

        {isCoverageGap && (
          <div className="regional-hint-card__note-box">
            <Info size={15} />
            <div>
              <strong>Картографическое покрытие Cliopatria</strong>
              <p>
                Неокрашенная суша означает отсутствие оцифрованного политического контура в историческом наборе Cliopatria для {currentYearLabel}. Это не означает отсутствие людей или неизвестность территории.
              </p>
            </div>
          </div>
        )}

        {hint.sources && hint.sources.length > 0 && (
          <div className="regional-hint-card__sources">
            <h4 className="regional-hint-card__section-title">ИСТОЧНИКИ ДЛЯ ПРОВЕРКИ</h4>
            <ul className="regional-hint-card__source-list">
              {hint.sources.map((src, idx) => (
                <li key={`${src.url}-${idx}`}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="regional-hint-card__source-link"
                  >
                    <span>{src.label}</span>
                    <ExternalLink size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
};

export default RegionalHintCard;
