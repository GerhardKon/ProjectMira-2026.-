import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, ChevronRight, Compass, Globe2, Landmark, Languages, MapPin, Sparkles, X } from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getPrimaryCategory } from '../data/historicalTaxonomy';
import { getPolityEncyclopediaEntry } from '../data/polityHistoricalEncyclopedia';
import { POLITY_PROFILE_INDEX } from '../data/eventPolityIndex';

// Ключ geometric-индекса — каноническое имя клиопатрийского полигона (без скобок «claimed»).
const toPolityProfileId = (polity) => {
  const raw = String(polity?.originalName || polity?.Name || polity?.name || '').replace(/^\(|\)$/g, '').trim();
  if (raw && POLITY_PROFILE_INDEX[raw]) return raw;
  const alt = String(polity?.name || '').replace(/^\(|\)$/g, '').trim();
  return alt && POLITY_PROFILE_INDEX[alt] ? alt : '';
};

export const PolityDetailsSheet = ({
  polity,
  onClose,
  events = [],
  onSelectEvent,
  selectedYear,
}) => {
  const [imageError, setImageError] = useState(false);
  const navigate = useNavigate();

  const polityProfileId = useMemo(() => toPolityProfileId(polity), [polity]);

  const profile = useMemo(() => {
    return getPolityEncyclopediaEntry(polity, selectedYear, events);
  }, [polity, selectedYear, events]);

  useEffect(() => {
    setImageError(false);
  }, [profile?.imageUrl]);

  if (!polity) return null;

  const {
    name = 'Территория',
    originalName,
    seshatId,
    fromYear,
    toYear,
    color,
    interval,
  } = polity;

  const displayTitle = profile?.name || name;
  const displayOrigName = profile?.originalName || originalName;
  const relatedEvents = profile?.matchedEvents || [];

  return (
    <aside
      className="polity-details-sheet"
      role="dialog"
      aria-label={`Сведения о государстве: ${displayTitle}`}
    >
      <div className="polity-sheet-header">
        <div className="polity-sheet-titles">
          <span className="panel-eyebrow">
            <span className="polity-color-dot" style={{ background: color || '#38bdf8' }} />
            ИСТОРИЧЕСКАЯ ЦИВИЛИЗАЦИЯ · ГОСУДАРСТВО
          </span>
          <h3>{displayTitle}</h3>
          {displayOrigName && displayOrigName !== displayTitle && (
            <small className="polity-orig-name">{displayOrigName}</small>
          )}
        </div>
        <button
          type="button"
          className="atlas-surface-close"
          onClick={onClose}
          aria-label="Закрыть сведения о территории"
        >
          <X size={15} />
        </button>
      </div>

      <div className="polity-sheet-body">
        {profile?.imageUrl && !imageError ? (
          <div className="polity-hero-card">
            <div className="polity-hero-img-wrap">
              <img
                src={profile.imageUrl}
                alt={profile.imageCaption || displayTitle}
                className="polity-hero-img"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
              />
            </div>
            <div className="polity-hero-meta">
              <span className="polity-hero-caption">{profile.imageCaption}</span>
              {profile.imageAttribution && (
                <small className="polity-hero-attr">{profile.imageAttribution}</small>
              )}
            </div>
          </div>
        ) : profile?.imageCaption ? (
          <div className="polity-hero-card polity-hero-card--fallback">
            <div className="polity-hero-fallback-icon">
              <Landmark size={22} />
            </div>
            <div className="polity-hero-meta">
              <span className="polity-hero-caption">{profile.imageCaption}</span>
              {profile.imageAttribution && (
                <small className="polity-hero-attr">{profile.imageAttribution}</small>
              )}
            </div>
          </div>
        ) : null}

        <div className="polity-meta-grid">
          <div className="polity-meta-card">
            <span className="polity-meta-label">
              <Calendar size={12} /> ВРЕМЕННОЙ ИНТЕРВАЛ
            </span>
            <strong>{interval || profile?.period || `${formatHistoricalYear(fromYear)} — ${formatHistoricalYear(toYear)}`}</strong>
            {Number.isFinite(fromYear) && Number.isFinite(toYear) && (
              <small>{Math.abs(toYear - fromYear)} лет существования</small>
            )}
          </div>

          {profile?.capital && (
            <div className="polity-meta-card">
              <span className="polity-meta-label">
                <Landmark size={12} /> СТОЛИЦА / ЦЕНТР
              </span>
              <strong>{profile.capital}</strong>
              <small>{profile.region || 'Исторический ареал'}</small>
            </div>
          )}

          {profile?.language && (
            <div className="polity-meta-card">
              <span className="polity-meta-label">
                <Languages size={12} /> ЯЗЫК И ПИСЬМО
              </span>
              <strong>{profile.language}</strong>
            </div>
          )}

          {profile?.religion && (
            <div className="polity-meta-card">
              <span className="polity-meta-label">
                <Sparkles size={12} /> РЕЛИГИЯ / ВЕРОВАНИЯ
              </span>
              <strong>{profile.religion}</strong>
            </div>
          )}
        </div>

        {profile?.overview && (
          <div className="polity-section">
            <div className="polity-section-heading">
              <span className="panel-eyebrow">ОБЗОР ЦИВИЛИЗАЦИИ</span>
            </div>
            <p className="polity-narrative">{profile.overview}</p>
          </div>
        )}

        {profile?.historicalRole && (
          <div className="polity-section">
            <div className="polity-section-heading">
              <span className="panel-eyebrow">ЧТО ПРОИСХОДИЛО В ЭТУ ЭПОХУ</span>
            </div>
            <p className="polity-narrative">{profile.historicalRole}</p>
          </div>
        )}

        {profile?.culturalLegacy && (
          <div className="polity-section">
            <div className="polity-section-heading">
              <span className="panel-eyebrow">АРХЕОЛОГИЧЕСКОЕ И КУЛЬТУРНОЕ НАСЛЕДИЕ</span>
            </div>
            <p className="polity-narrative">{profile.culturalLegacy}</p>
            {profile.keyArchaeology && (
              <div className="polity-chips-row">
                <small className="polity-chips-label">Главные центры:</small>
                <span className="polity-archaeology-text">{profile.keyArchaeology}</span>
              </div>
            )}
            {profile.keyRulers?.length > 0 && (
              <div className="polity-chips-row">
                <small className="polity-chips-label">Известные правители:</small>
                <div className="polity-rulers-chips">
                  {profile.keyRulers.map((r) => (
                    <span key={r} className="polity-ruler-chip">{r}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {seshatId && (
          <div className="polity-id-badge">
            <span>Каталожный индекс (Seshat):</span>
            <code>{seshatId}</code>
          </div>
        )}

        {polityProfileId && (
          <button
            type="button"
            className="polity-profile-link"
            onClick={() => navigate(`/polity/${encodeURIComponent(polityProfileId)}`)}
          >
            <Compass size={13} /> Открыть полный профиль
          </button>
        )}

        <div className="polity-events-section">
          <div className="polity-events-heading">
            <span className="panel-eyebrow">СОБЫТИЯ И ВЕХИ РЕГИОНА ({relatedEvents.length})</span>
            <small>Синхронизировано по времени</small>
          </div>

          {relatedEvents.length > 0 ? (
            <div className="polity-events-list">
              {relatedEvents.map((event) => {
                const category = getPrimaryCategory(event);
                return (
                  <button
                    key={event.id}
                    type="button"
                    className="polity-event-item"
                    onClick={() => onSelectEvent?.(event)}
                  >
                    <span className="polity-event-dot" style={{ background: category.color }} />
                    <div className="polity-event-copy">
                      <strong>{event.title}</strong>
                      <span>{formatHistoricalYear(event.year)} · {event.locationName || event.region}</span>
                    </div>
                    <ChevronRight size={14} className="polity-event-arrow" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="polity-events-empty-box">
              <p className="polity-events-empty">
                В этой территориальной политии не зафиксировано прямых датированных текстов строго в {formatHistoricalYear(selectedYear)}. Вы можете исследовать соседние синхронные центры на глобусе или переключить шкалу времени на период расцвета.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default PolityDetailsSheet;
