import React, { useState, useEffect } from 'react';
import {
  X,
  Landmark,
  BookOpen,
  History,
  Image as ImageIcon,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import './CityHistoryModal.css';

/**
 * Formats a historical year (e.g., -30 -> "30 до н. э.", 80 -> "80 н. э.").
 */
function formatYearLabel(year) {
  if (!Number.isFinite(year)) return '';
  if (year < 0) return `${Math.abs(year)} до н. э.`;
  return `${year} н. э.`;
}

export default function CityHistoryModal({
  city,
  isOpen,
  onClose,
  onFocusCity,
  onSelectEvent,
  events = [],
}) {
  const [activeTab, setActiveTab] = useState('etymology');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    setFailedImages({});
    setActiveImageIndex(0);
    setActiveTab('etymology');
  }, [city?.id]);

  if (!isOpen || !city) return null;

  const cityEvents = (events || [])
    .filter((e) => {
      if (!e) return false;
      const loc = String(e.locationName || e.mapAnchorLocationName || '').toLowerCase();
      const title = String(e.title || '').toLowerCase();
      const cityName = String(city.name).toLowerCase();
      const latinName = String(city.latinName || '').toLowerCase();
      return loc.includes(cityName) || loc.includes(latinName) || title.includes(cityName);
    })
    .slice(0, 6);

  const images = city.archivalImages || [];
  const currentImage = images[activeImageIndex] || images[0];

  const handleFocusOnGlobe = () => {
    onFocusCity?.({
      ...city,
      center: city.coordinates,
      coordinates: city.coordinates,
      longitude: Array.isArray(city.coordinates) ? city.coordinates[0] : undefined,
      latitude: Array.isArray(city.coordinates) ? city.coordinates[1] : undefined,
      zoom: city.zoom || 11.2,
      year: city.foundingYear > -100 ? city.foundingYear : -30,
    });
    onClose();
  };

  return (
    <div
      className="city-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="city-modal-container">
        {/* Minimalist Top Bar */}
        <header className="city-modal-topbar">
          <nav className="city-modal-tabs" aria-label="Разделы городского досье">
            <button
              type="button"
              className={`city-modal-tab-btn ${activeTab === 'etymology' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('etymology')}
            >
              <BookOpen size={14} />
              <span>Почему так называется</span>
            </button>
            <button
              type="button"
              className={`city-modal-tab-btn ${activeTab === 'history' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={14} />
              <span>Летопись и события</span>
            </button>
            <button
              type="button"
              className={`city-modal-tab-btn ${activeTab === 'gallery' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('gallery')}
            >
              <ImageIcon size={14} />
              <span>Архивные фото ({images.length})</span>
            </button>
          </nav>

          <div className="city-modal-topbar-actions">
            {onFocusCity && (
              <button
                type="button"
                className="city-modal-globe-btn"
                onClick={handleFocusOnGlobe}
                title="Показать на глобусе"
              >
                <MapPin size={14} />
                <span>Показать на глобусе</span>
              </button>
            )}
            <button
              type="button"
              className="city-modal-close-btn"
              onClick={onClose}
              aria-label="Закрыть городское досье"
            >
              <X size={17} />
            </button>
          </div>
        </header>

        <div className="city-modal-scroll">
          {/* Clean Editorial Header */}
          <div className="city-modal-hero">
            <div className="city-modal-kicker-row">
              <span className="city-modal-kicker">Городское досье</span>
              {city.eraTag && <span className="city-modal-era-pill">{city.eraTag}</span>}
            </div>

            <h2 id="city-modal-title" className="city-modal-title">
              {city.name}
              {city.latinName && <span className="city-modal-title-latin">({city.latinName})</span>}
            </h2>

            {city.localName && city.localName !== city.name && (
              <p className="city-modal-local-name">{city.localName}</p>
            )}

            <p className="city-modal-short-desc">{city.shortDesc}</p>

            <div className="city-modal-meta-row">
              <span className="city-modal-meta-item">
                <MapPin size={13} />
                <span>{city.country}</span>
              </span>
              {Number.isFinite(city.foundingYear) && (
                <>
                  <span className="city-modal-meta-sep" aria-hidden="true">·</span>
                  <span className="city-modal-meta-item">
                    <History size={13} />
                    <span>Основан: {formatYearLabel(city.foundingYear)}</span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Body / Tab Content */}
          <div className="city-modal-body">
            {activeTab === 'etymology' && (
              <div className="city-modal-section">
                <div className="city-modal-etymology-highlight">
                  <div className="city-modal-section-label">
                    НАУЧНАЯ ЭТИМОЛОГИЯ И ПРОИСХОЖДЕНИЕ ИМЕНИ
                  </div>
                  <p className="city-modal-etymology-summary">
                    «{city.etymology?.summary || city.shortDesc}»
                  </p>
                </div>

                {city.etymology?.scientificExplanation && (
                  <div className="city-modal-card">
                    <h4 className="city-modal-section-label">
                      Лингвистический и исторический анализ
                    </h4>
                    <p className="city-modal-prose">{city.etymology.scientificExplanation}</p>
                  </div>
                )}

                {city.etymology?.historicalAliases?.length > 0 && (
                  <div className="city-modal-card">
                    <h4 className="city-modal-section-label">Исторические имена сквозь века</h4>
                    <div className="city-modal-chips-list">
                      {city.etymology.historicalAliases.map((alias, idx) => (
                        <span key={idx} className="city-modal-chip">
                          {alias}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {city.landmarks?.length > 0 && (
                  <div className="city-modal-card">
                    <h4 className="city-modal-section-label">Главные исторические памятники</h4>
                    <div className="city-modal-chips-list">
                      {city.landmarks.map((l, i) => (
                        <span key={i} className="city-modal-chip city-modal-chip--landmark">
                          <Landmark size={12} />
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="city-modal-section">
                {city.historyChronicle && (
                  <div className="city-modal-card">
                    <h4 className="city-modal-section-label">Что происходило в городе</h4>
                    <div className="city-modal-prose city-modal-prose--multiline">
                      {city.historyChronicle.split('\n\n').map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                )}

                {city.keyEvents?.length > 0 && (
                  <div className="city-modal-card">
                    <h4 className="city-modal-section-label">Ключевые вехи и поворотные моменты</h4>
                    <div className="city-modal-milestones">
                      {city.keyEvents.map((event, idx) => (
                        <div key={idx} className="city-modal-milestone-item">
                          <span className="city-modal-milestone-year">
                            {formatYearLabel(event.year)}
                          </span>
                          <div className="city-modal-milestone-desc">{event.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {cityEvents.length > 0 && (
                  <div className="city-modal-card">
                    <h4 className="city-modal-section-label">События MIRA в этой локации</h4>
                    <div className="city-modal-related-events">
                      {cityEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          className="city-modal-event-chip"
                          onClick={() => {
                            onSelectEvent?.(ev);
                            onClose();
                          }}
                        >
                          <div className="city-modal-event-chip-info">
                            <strong>{ev.title}</strong>
                            <small>{formatYearLabel(ev.year)}</small>
                          </div>
                          <ChevronRight size={14} className="city-modal-event-chip-arrow" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="city-modal-section">
                {currentImage ? (
                  <div className="city-modal-gallery-main">
                    <div className="city-modal-gallery-frame">
                      {failedImages[activeImageIndex] ? (
                        <div className="city-modal-gallery-fallback">
                          <Landmark size={36} className="city-modal-fallback-icon" />
                          <span className="city-modal-fallback-badge">
                            {city.eraTag || formatYearLabel(city.foundingYear)}
                          </span>
                          <strong className="city-modal-fallback-title">
                            {currentImage.caption || city.name}
                          </strong>
                          <p className="city-modal-fallback-subtitle">
                            {city.name} · {city.country}
                          </p>
                        </div>
                      ) : (
                        <img
                          src={currentImage.url}
                          alt={currentImage.caption || city.name}
                          className="city-modal-gallery-img"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [activeImageIndex]: true }))
                          }
                        />
                      )}
                    </div>
                    <div className="city-modal-gallery-caption">
                      <p>{currentImage.caption}</p>
                      {currentImage.author && <small>Источник: {currentImage.author}</small>}
                    </div>
                  </div>
                ) : (
                  <div className="city-modal-gallery-empty">
                    Архивные изображения для этого города пока не добавлены.
                  </div>
                )}

                {images.length > 1 && (
                  <div className="city-modal-gallery-thumbs">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`city-modal-gallery-thumb ${
                          idx === activeImageIndex ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveImageIndex(idx)}
                      >
                        {failedImages[idx] ? (
                          <span className="city-modal-thumb-fallback">
                            <Landmark size={14} />
                          </span>
                        ) : (
                          <img
                            src={img.url}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
