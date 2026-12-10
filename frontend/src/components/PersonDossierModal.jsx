import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarDays, Compass, MapPin, Sparkles, User, X } from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';
import './RussiaDossierModals.css';

export default function PersonDossierModal({
  person,
  isOpen,
  onClose,
  onFocusLocation,
  onSelectEvent,
  events = [],
}) {
  const [imgError, setImgError] = useState(false);

  const relatedEvents = useMemo(() => {
    if (!person) return [];
    const idSet = new Set((person.eventIds || []).map(String));
    const pName = String(person.name || '').toLowerCase();
    return (events || [])
      .filter((ev) => {
        if (!ev) return false;
        if (idSet.has(String(ev.id))) return true;
        return (ev.participants || []).some((part) => String(part).toLowerCase().includes(pName));
      })
      .sort((a, b) => (a.year || 0) - (b.year || 0))
      .slice(0, 8);
  }, [person, events]);

  if (!isOpen || !person) return null;

  const lifespan = `${formatHistoricalYear(person.born)} — ${formatHistoricalYear(person.died)}`;

  return (
    <div
      className="dossier-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-dossier-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="dossier-container">
        <header className="dossier-topbar">
          <span className="dossier-topbar-kicker">
            <User size={14} /> Историческая личность
          </span>
          <div className="dossier-topbar-actions">
            {onFocusLocation && Array.isArray(person.coordinates) && (
              <button
                type="button"
                className="dossier-action-btn dossier-action-btn--accent"
                onClick={() => {
                  onFocusLocation({
                    center: person.coordinates,
                    zoom: 6.2,
                    year: person.activeFrom ?? person.born,
                  });
                  onClose?.();
                }}
              >
                <Compass size={14} />
                <span>На карте</span>
              </button>
            )}
            <button
              type="button"
              className="dossier-close-btn"
              onClick={onClose}
              aria-label="Закрыть досье личности"
            >
              <X size={17} />
            </button>
          </div>
        </header>

        <div className="dossier-scroll">
          <div className="dossier-hero dossier-hero--person">
            {person.portrait && !imgError ? (
              <div className="dossier-portrait-wrap">
                <img
                  src={person.portrait}
                  alt={person.name}
                  className="dossier-portrait-img"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                />
                {person.isReconstruction && (
                  <span className="dossier-recon-badge">
                    <Sparkles size={10} /> Реконструкция
                  </span>
                )}
              </div>
            ) : (
              <div className="dossier-portrait-placeholder">
                <User size={28} />
              </div>
            )}

            <div className="dossier-hero-text">
              <div className="dossier-roles-row">
                {(person.roles || []).map((role) => (
                  <span key={role} className="dossier-tag">
                    {role}
                  </span>
                ))}
              </div>
              <h2 id="person-dossier-title" className="dossier-title">
                {person.name}
              </h2>
              {person.nameOriginal && (
                <p className="dossier-orig-name">{person.nameOriginal}</p>
              )}
              <div className="dossier-meta-row">
                <span>
                  <CalendarDays size={13} /> {lifespan}
                </span>
                {person.birthPlace && (
                  <>
                    <span className="dossier-meta-sep">·</span>
                    <span>
                      <MapPin size={13} /> {person.birthPlace}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="dossier-body">
            {person.bio && (
              <section className="dossier-section">
                <h3 className="dossier-section-label">Биография и вклад</h3>
                <p className="dossier-prose">{person.bio}</p>
              </section>
            )}

            {relatedEvents.length > 0 && (
              <section className="dossier-section">
                <h3 className="dossier-section-label">Ключевые события ({relatedEvents.length})</h3>
                <div className="dossier-list">
                  {relatedEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      className="dossier-list-item"
                      onClick={() => {
                        onSelectEvent?.(ev);
                        onClose?.();
                      }}
                    >
                      <div className="dossier-list-copy">
                        <strong>{ev.title}</strong>
                        <span>
                          {formatHistoricalYear(ev.year)}
                          {ev.locationName ? ` · ${ev.locationName}` : ''}
                        </span>
                      </div>
                      <ArrowUpRight size={14} className="dossier-list-arrow" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {person.sources?.length > 0 && (
              <section className="dossier-section">
                <h3 className="dossier-section-label">Источники</h3>
                <div className="dossier-sources">
                  {person.sources.map((src, idx) => (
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
