import React, { useState } from 'react';
import { ArrowUpRight, CalendarDays, Compass, Landmark, MapPin, Sparkles, X } from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';
import './RussiaDossierModals.css';

export default function ArtifactModal({
  artifact,
  isOpen,
  onClose,
  onFocusLocation,
}) {
  const [imgError, setImgError] = useState(false);

  if (!isOpen || !artifact) return null;

  const dating =
    artifact.datingFrom === artifact.datingTo
      ? formatHistoricalYear(artifact.datingFrom)
      : `${formatHistoricalYear(artifact.datingFrom)} — ${formatHistoricalYear(artifact.datingTo)}`;

  return (
    <div
      className="dossier-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artifact-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="dossier-container">
        <header className="dossier-topbar">
          <span className="dossier-topbar-kicker">
            <Landmark size={14} /> Исторический предмет и артефакт
          </span>
          <div className="dossier-topbar-actions">
            {onFocusLocation && Array.isArray(artifact.coordinates) && (
              <button
                type="button"
                className="dossier-action-btn dossier-action-btn--accent"
                onClick={() => {
                  onFocusLocation({
                    center: artifact.coordinates,
                    zoom: 6.8,
                    year: artifact.datingFrom,
                  });
                  onClose?.();
                }}
              >
                <Compass size={14} />
                <span>Место находки</span>
              </button>
            )}
            <button
              type="button"
              className="dossier-close-btn"
              onClick={onClose}
              aria-label="Закрыть карточку артефакта"
            >
              <X size={17} />
            </button>
          </div>
        </header>

        <div className="dossier-scroll">
          <div className="dossier-hero">
            {artifact.culture && <span className="dossier-tag">{artifact.culture}</span>}
            <h2 id="artifact-modal-title" className="dossier-title">
              {artifact.title}
            </h2>
            <div className="dossier-meta-row">
              <span>
                <CalendarDays size={13} /> {dating}
              </span>
              {artifact.findPlace && (
                <>
                  <span className="dossier-meta-sep">·</span>
                  <span>
                    <MapPin size={13} /> {artifact.findPlace}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="dossier-body">
            {artifact.image && !imgError && (
              <figure className="dossier-figure">
                <img
                  src={artifact.image}
                  alt={artifact.title}
                  className="dossier-figure-img"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                />
                {artifact.isReconstruction && (
                  <figcaption className="dossier-figure-caption">
                    <Sparkles size={12} /> Художественная реконструкция
                  </figcaption>
                )}
              </figure>
            )}

            {artifact.description && (
              <section className="dossier-section">
                <h3 className="dossier-section-label">Описание и значение</h3>
                <p className="dossier-prose">{artifact.description}</p>
              </section>
            )}

            <section className="dossier-facts-card">
              <h3 className="dossier-section-label">Паспорт экспоната</h3>
              <dl className="dossier-facts">
                <div className="dossier-fact-row">
                  <dt>Датировка</dt>
                  <dd>{dating}</dd>
                </div>
                {artifact.material && (
                  <div className="dossier-fact-row">
                    <dt>Материал и техника</dt>
                    <dd>{artifact.material}</dd>
                  </div>
                )}
                {artifact.findYear && (
                  <div className="dossier-fact-row">
                    <dt>Год находки</dt>
                    <dd>{artifact.findYear} г.</dd>
                  </div>
                )}
                {artifact.museum && (
                  <div className="dossier-fact-row">
                    <dt>Место хранения</dt>
                    <dd>{artifact.museum}</dd>
                  </div>
                )}
              </dl>
            </section>

            {artifact.sources?.length > 0 && (
              <section className="dossier-section">
                <h3 className="dossier-section-label">Источники</h3>
                <div className="dossier-sources">
                  {artifact.sources.map((src, idx) => (
                    <a
                      key={`${src.url}-${idx}`}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="dossier-source-link"
                    >
                      <span>{src.label || src.url}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
