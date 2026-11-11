import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, Compass, Landmark, MapPin, Shield } from 'lucide-react';
import { EVENT_POLITY_MAP, POLITY_PROFILE_INDEX, getEventsForPolity } from '../data/eventPolityIndex';
import { getPolityEncyclopediaEntry } from '../data/polityHistoricalEncyclopedia';
import { SUPPLEMENTAL_POLITIES } from '../data/supplementalHistoricalPolities';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getPrimaryCategory } from '../data/historicalTaxonomy';

const EVENT_LIST_LIMIT = 120;
const NO_DATA_HINT = 'Реконструкция приблизительная; данных по этой державе в корпусе нет';

function decodePolityId(rawId) {
  const value = String(rawId || '');
  try {
    return decodeURIComponent(value);
  } catch (error) {
    return value;
  }
}

/**
 * Полный профиль державы из индекса EVENT_POLITY_MAP.
 *
 * Данные берутся из двух независимых источников: описательная часть — из энциклопедии
 * политий (polityHistoricalEncyclopedia) и вручную дорисованных политий
 * (supplementalHistoricalPolities), список событий — из геометрического индекса,
 * построенного скриптом scripts/attachPolityIds.mjs. Если описания нет, страница честно
 * об этом сообщает и не генерирует «водку».
 */
const PolityProfilePage = ({ events = [], onSelectEvent, selectedYear }) => {
  const navigate = useNavigate();
  const { id: rawPolityId } = useParams();
  const id = useMemo(() => decodePolityId(rawPolityId), [rawPolityId]);

  const indexed = POLITY_PROFILE_INDEX[id] || null;
  const label = indexed?.nameRu || id;

  const polityLike = useMemo(() => ({
    name: indexed?.nameEn || id,
    originalName: indexed?.nameEn || id,
    seshatId: indexed?.seshatId || null,
    fromYear: indexed?.fromYear,
    toYear: indexed?.toYear,
  }), [indexed, id]);

  const profile = useMemo(
    () => getPolityEncyclopediaEntry(polityLike, selectedYear, events),
    [polityLike, selectedYear, events],
  );
  // getPolityEncyclopediaEntry достраивает общий региональный текст, когда записи нет:
  // isCustomProfile означает «найден настоящий профиль (полития или современная страна)».
  const hasEncyclopediaRecord = Boolean(profile?.isCustomProfile);

  const supplemental = useMemo(() => {
    const seshat = indexed?.seshatId || '';
    const english = indexed?.nameEn || id;
    return SUPPLEMENTAL_POLITIES.find((polity) => (
      (seshat && polity.key === seshat) || polity.nameEn === english || polity.name === label
    )) || null;
  }, [indexed, id, label]);

  const polityEvents = useMemo(() => getEventsForPolity(id, events)
    .slice()
    .sort((a, b) => {
      const ay = Number.isFinite(a.year) ? a.year : Number.NaN;
      const by = Number.isFinite(b.year) ? b.year : Number.NaN;
      if (!Number.isFinite(ay)) return 1;
      if (!Number.isFinite(by)) return -1;
      return ay - by;
    }), [id, events]);

  const approximateCount = polityEvents.filter((event) => EVENT_POLITY_MAP[event.id]?.polityConfidence !== 'exact').length;

  const formatBound = (year) => (Number.isFinite(year) ? formatHistoricalYear(year) : '');
  const indexedPeriod = indexed
    ? [formatBound(indexed.fromYear), formatBound(indexed.toYear)].filter(Boolean).join(' — ')
    : '';
  const supplementalPeriod = supplemental
    ? [formatBound(supplemental.startYear), formatBound(supplemental.endYear)].filter(Boolean).join(' — ')
    : '';
  const periodText = (hasEncyclopediaRecord ? profile?.period : '') || indexedPeriod || supplementalPeriod;

  const overview = hasEncyclopediaRecord ? profile?.overview : '';
  const descriptionParts = [
    overview,
    hasEncyclopediaRecord ? profile?.historicalRole : '',
    supplemental?.region && !hasEncyclopediaRecord ? `Район: ${supplemental.region}.` : '',
  ].filter(Boolean);
  const hasDescription = descriptionParts.length > 0;

  return (
    <div className="polity-profile-page">
      <div className="polity-profile-inner">
        <button type="button" className="polity-profile-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} /> Назад к атласу
        </button>

        <header className="polity-profile-header">
          <p className="panel-eyebrow">ПРОФИЛЬ ДЕРЖАВЫ · РЕКОНСТРУКЦИЯ ГРАНИЦ</p>
          <h1>{label}</h1>
          {indexed?.nameEn && indexed.nameEn !== label && <p className="polity-profile-orig">{indexed.nameEn}</p>}
          <div className="polity-profile-meta">
            {periodText && (
              <span className="polity-profile-chip"><Calendar size={12} /> {periodText}</span>
            )}
            {hasEncyclopediaRecord && profile?.capital && (
              <span className="polity-profile-chip"><Landmark size={12} /> {profile.capital}</span>
            )}
            {(hasEncyclopediaRecord && profile?.region) || supplemental?.region ? (
              <span className="polity-profile-chip"><MapPin size={12} /> {profile?.region || supplemental?.region}</span>
            ) : null}
            <span className="polity-profile-chip"><Shield size={12} /> {indexed?.source === 'supplemental' ? 'уточнённые границы MIRA' : 'Cliopatria v0.1.3'}</span>
            <span className="polity-profile-chip"><BookOpen size={12} /> событий в корпусе: {polityEvents.length}</span>
          </div>
        </header>

        {!hasDescription && (
          <div className="polity-profile-note">{NO_DATA_HINT}</div>
        )}

        {hasDescription && (
          <section className="polity-profile-section">
            {descriptionParts.map((part) => <p className="polity-narrative" key={part.slice(0, 40)}>{part}</p>)}
            {hasEncyclopediaRecord && profile?.culturalLegacy && (
              <>
                <h2 className="polity-profile-subheading">Наследие</h2>
                <p className="polity-narrative">{profile.culturalLegacy}</p>
              </>
            )}
            {profile?.keyRulers?.length > 0 && (
              <div className="polity-rulers-chips">
                {profile.keyRulers.map((ruler) => <span className="polity-ruler-chip" key={ruler}>{ruler}</span>)}
              </div>
            )}
          </section>
        )}

        <section className="polity-profile-section">
          <h2 className="polity-profile-subheading">События, привязанные к этой державе</h2>
          <p className="polity-profile-legend">
            Событие относится к державе, если его координаты попадают в реконструированный полигон,
            а год — в интервал существования. {approximateCount} из {polityEvents.length}
            {' '}определены приблизительно (перекрывающиеся полигоны или неточность оцифровки границ).
          </p>

          {polityEvents.length > 0 ? (
            <div className="polity-events-list">
              {polityEvents.slice(0, EVENT_LIST_LIMIT).map((event) => {
                const category = getPrimaryCategory(event);
                const approximate = EVENT_POLITY_MAP[event.id]?.polityConfidence !== 'exact';
                return (
                  <button
                    key={String(event.id)}
                    type="button"
                    className="polity-event-item"
                    onClick={() => onSelectEvent?.(event)}
                  >
                    <span className="polity-event-dot" style={{ background: category.color }} />
                    <div className="polity-event-copy">
                      <strong>{event.title}</strong>
                      <span>
                        {Number.isFinite(event.year) ? formatHistoricalYear(event.year) : (event.date || '')}
                        {event.locationName ? ` · ${event.locationName}` : ''}
                        {approximate ? ' · приблизительно' : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
              {polityEvents.length > EVENT_LIST_LIMIT && (
                <div className="catalog-more">
                  Показаны первые {EVENT_LIST_LIMIT} из {polityEvents.length}. Уточните поиск в каталоге, чтобы сузить список.
                </div>
              )}
            </div>
          ) : (
            <div className="polity-profile-note">
              Ни одно событие корпуса пока не привязано к этой державе: её полигон не покрывает
              точки событий в этот период.
            </div>
          )}
        </section>

        <div className="polity-profile-actions">
          <button type="button" className="polity-profile-button" onClick={() => navigate('/')}>
            <Compass size={14} /> Открыть карту
          </button>
        </div>
      </div>
    </div>
  );
};

export default PolityProfilePage;
