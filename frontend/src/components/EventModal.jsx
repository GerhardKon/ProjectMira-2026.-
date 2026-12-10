import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  GitFork,
  MapPin,
  Share2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';
import { categoryById, getEventCategoryIds, getPrimaryCategory } from '../data/historicalTaxonomy';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getEventMedia } from '../data/historicalMediaRegistry';
import {
  RUSSIA_PERSONS,
  RUSSIA_ARTIFACTS,
  findPersonsForEvent,
  findArtifactsForEvent,
} from '../data/russia';
import EventGraphView from './EventGraphView';
import AiEventVisualizerModal from './AiEventVisualizerModal';
import AiHistoryTutorModal from './AiHistoryTutorModal';

const LONG_TEXT_THRESHOLD = 680;

const EventModal = ({
  event,
  events = [],
  isOpen,
  onClose,
  onSelectEvent,
  onSelectPerson,
  onSelectArtifact,
  onVisualizeEvent,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const [isFullTextExpanded, setIsFullTextExpanded] = useState(false);
  const [shareState, setShareState] = useState('idle');
  const [modalTab, setModalTab] = useState('article'); // 'article' | 'graph'
  const [mediaImageError, setMediaImageError] = useState(false);
  const [wikiMedia, setWikiMedia] = useState(null);
  const [isAiVisualizerOpen, setIsAiVisualizerOpen] = useState(false);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState(false);

  const relatedEvents = useMemo(() => {
    if (!event?.relatedEvents?.length) return [];
    const relatedIds = new Set(event.relatedEvents.map((id) => String(id)));
    return events
      .filter((candidate) => relatedIds.has(String(candidate.id)))
      .sort((a, b) => a.year - b.year);
  }, [event, events]);

  const media = useMemo(() => getEventMedia(event), [event]);
  const linkedPersons = useMemo(() => findPersonsForEvent(event, RUSSIA_PERSONS), [event]);
  const linkedArtifacts = useMemo(() => findArtifactsForEvent(event, RUSSIA_ARTIFACTS, 2), [event]);

  useEffect(() => {
    setIsFullTextExpanded(false);
    setModalTab('article');
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    setMediaImageError(false);
    setWikiMedia(null);

    if (media?.imageUrl && !mediaImageError) return;

    let active = true;
    const sources = event.sources || event.archiveLinks || [];
    const wikiSource = sources.find((s) => s?.url && /wikipedia\.org\/wiki\//i.test(s.url));
    let articleTitle = null;
    let lang = 'ru';

    if (wikiSource?.url) {
      const match = wikiSource.url.match(/https?:\/\/([a-z]{2,3})\.wikipedia\.org\/wiki\/([^#?]+)/i);
      if (match) {
        lang = match[1];
        articleTitle = decodeURIComponent(match[2]);
      }
    }

    if (!articleTitle && event.title) {
      articleTitle = event.title.split('—')[0].split('(')[0].trim().replace(/\s+/g, '_');
    }

    if (articleTitle) {
      fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(articleTitle)}`, {
        headers: { Accept: 'application/json' },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          const url = data.thumbnail?.source || data.originalimage?.source;
          if (url) {
            setWikiMedia({
              imageUrl: url,
              imageCaption: data.description || event.title,
              imageAttribution: `Википедия (${lang.toUpperCase()})`,
            });
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [event, media?.imageUrl, mediaImageError]);

  const activeMedia = !mediaImageError && media?.imageUrl ? media : wikiMedia;

  if (!event) return null;

  const sources = (event.sources || event.archiveLinks || []).filter(
    (source) => source?.url && source.url !== '#'
  );
  const categories = getEventCategoryIds(event)
    .map((id) => categoryById[id])
    .filter(Boolean);
  const primaryCategory = getPrimaryCategory(event);
  const eventDate = Number.isFinite(event.year)
    ? formatHistoricalYear(event.year)
    : event.date || 'Дата уточняется';
  const hasMapCoordinates =
    Number.isFinite(Number(event.latitude)) && Number.isFinite(Number(event.longitude));

  const leadText = (event.description || '').trim();
  const rawFullText = (event.fullText || '').trim();
  const hasDistinctFullText = Boolean(rawFullText && rawFullText !== leadText);
  const bodyNarrative = hasDistinctFullText ? rawFullText : (!leadText ? rawFullText : '');
  const isLongNarrative = bodyNarrative.length > LONG_TEXT_THRESHOLD;
  const displayedNarrative =
    isLongNarrative && !isFullTextExpanded
      ? `${bodyNarrative.slice(0, LONG_TEXT_THRESHOLD).trimEnd()}…`
      : bodyNarrative;

  const imageUrl = activeMedia?.imageUrl || event.image || null;

  const shareEvent = async () => {
    const text = `${event.title} — ${eventDate}${event.locationName ? ` · ${event.locationName}` : ''}`;
    const shareParams = new URLSearchParams();
    if (event.id !== undefined && event.id !== null) shareParams.set('event', String(event.id));
    if (Number.isFinite(event.year)) shareParams.set('year', String(event.year));
    const primaryPolityId = Array.isArray(event.polityIds) ? event.polityIds.find(Boolean) : null;
    if (primaryPolityId) shareParams.set('polity', String(primaryPolityId));
    const shareUrl = `${window.location.origin}${window.location.pathname}${shareParams.toString() ? `?${shareParams}` : ''}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, text, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
        setShareState('copied');
        window.setTimeout(() => setShareState('idle'), 1800);
      }
    } catch (error) {
      if (error?.name !== 'AbortError') setShareState('unavailable');
      window.setTimeout(() => setShareState('idle'), 2200);
    }
  };

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsFullTextExpanded(false);
            setShareState('idle');
          }
          onClose(open);
        }}
      >
        <DialogContent
          showClose={false}
          className="event-dialog"
          style={{ '--event-accent': primaryCategory.color }}
        >
          {/* Minimalist sticky top bar */}
          <div className="event-topbar">
            <div className="event-tabs-segmented" role="tablist" aria-label="Разделы события">
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'article'}
                className={`event-seg-btn ${modalTab === 'article' ? 'is-active' : ''}`}
                onClick={() => setModalTab('article')}
              >
                <FileText size={14} />
                <span>Обзор</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modalTab === 'graph'}
                className={`event-seg-btn ${modalTab === 'graph' ? 'is-active' : ''}`}
                onClick={() => setModalTab('graph')}
              >
                <GitFork size={14} />
                <span>Связи</span>
                {relatedEvents.length > 0 && (
                  <span className="event-seg-count">{relatedEvents.length}</span>
                )}
              </button>
            </div>

            <div className="event-topbar-actions">
              {hasMapCoordinates && (
                <button
                  type="button"
                  className="event-icon-action event-icon-action--map"
                  onClick={() => onVisualizeEvent?.(event)}
                  title="Показать на карте"
                >
                  <Compass size={15} />
                  <span>На карте</span>
                </button>
              )}
              <button
                type="button"
                className={`event-icon-action ${isFavorite ? 'is-saved' : ''}`}
                onClick={() => onToggleFavorite?.(event.id)}
                aria-pressed={isFavorite}
                aria-label={isFavorite ? 'Убрать из сохранённых' : 'Сохранить событие'}
                title={isFavorite ? 'Сохранено в библиотеке' : 'Сохранить в библиотеку'}
              >
                {isFavorite ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              </button>
              <button
                type="button"
                className={`event-icon-action ${shareState === 'copied' ? 'is-copied' : ''}`}
                onClick={shareEvent}
                aria-label="Поделиться ссылкой"
                title={
                  shareState === 'copied'
                    ? 'Ссылка скопирована'
                    : shareState === 'unavailable'
                      ? 'Не удалось скопировать'
                      : 'Поделиться ссылкой'
                }
              >
                {shareState === 'copied' ? <Check size={15} /> : <Share2 size={15} />}
              </button>
              <span className="event-topbar-divider" aria-hidden="true" />
              <button
                type="button"
                aria-label="Закрыть окно события"
                onClick={() => onClose(false)}
                className="event-close-btn"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="event-dialog-scroll">
            {/* Clean Editorial Header */}
            <header className="event-header">
              <div className="event-badges-row">
                {categories.slice(0, 3).map((category) => (
                  <span
                    className="event-tag"
                    key={category.id}
                    style={{ '--tag-color': category.color }}
                  >
                    <span className="event-tag-dot" />
                    {category.label}
                  </span>
                ))}
                {event.examTags?.map((tag) => (
                  <span className="event-tag event-tag--exam" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>

              <DialogTitle className="event-heading">{event.title}</DialogTitle>

              <DialogDescription asChild>
                <div className="event-submeta">
                  <span className="event-submeta-item event-submeta-date">
                    <CalendarDays size={14} />
                    <strong>{eventDate}</strong>
                    {event.datePrecision && event.datePrecision !== 'год' && event.datePrecision !== 'день' && (
                      <em className="event-precision-pill">{event.datePrecision}</em>
                    )}
                  </span>
                  <span className="event-submeta-sep" aria-hidden="true">·</span>
                  <span className="event-submeta-item">
                    <MapPin size={14} />
                    <span>{event.locationName || event.region || 'Локация уточняется'}</span>
                  </span>
                </div>
              </DialogDescription>
            </header>

            {modalTab === 'graph' ? (
              <div className="event-graph-pane">
                <EventGraphView
                  currentEvent={event}
                  allEvents={events}
                  onSelectEvent={(selected) => {
                    onSelectEvent?.(selected);
                  }}
                />
              </div>
            ) : (
              <div className="event-body-grid">
                <main className="event-main-col">
                  {leadText && <p className="event-lead">{leadText}</p>}

                  {imageUrl && (
                    <figure className="event-figure">
                      <div className="event-figure-frame">
                        <img
                          src={imageUrl}
                          alt={activeMedia?.imageCaption || event.title}
                          className="event-figure-img"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => {
                            if (activeMedia === media) {
                              setMediaImageError(true);
                            } else {
                              setWikiMedia(null);
                            }
                          }}
                        />
                      </div>
                      {(activeMedia?.imageCaption || activeMedia?.imageAttribution) && (
                        <figcaption className="event-figcaption">
                          {activeMedia.imageCaption && <span>{activeMedia.imageCaption}</span>}
                          {activeMedia.imageAttribution && (
                            <small>{activeMedia.imageAttribution}</small>
                          )}
                        </figcaption>
                      )}
                    </figure>
                  )}

                  {bodyNarrative && (
                    <section className="event-prose-section">
                      <h3 className="event-section-label">Исторический контекст</h3>
                      <p className="event-prose">{displayedNarrative}</p>
                      {isLongNarrative && (
                        <button
                          type="button"
                          className="event-prose-toggle"
                          onClick={() => setIsFullTextExpanded((prev) => !prev)}
                        >
                          <span>{isFullTextExpanded ? 'Свернуть текст' : 'Читать полностью'}</span>
                          {isFullTextExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </section>
                  )}

                  {event.significanceReason && (
                    <div className="event-significance-callout">
                      <span className="event-section-label">Историческое значение</span>
                      <p>{event.significanceReason}</p>
                    </div>
                  )}

                  {event.mapAnchorLocationName && (
                    <p className="event-anchor-note">
                      <MapPin size={13} />
                      <span>Точка привязки на карте: {event.mapAnchorLocationName}</span>
                    </p>
                  )}

                  {relatedEvents.length > 0 && (
                    <section className="event-related-section">
                      <div className="event-related-head">
                        <h3 className="event-section-label">Связанные события</h3>
                        <button
                          type="button"
                          className="event-graph-jump"
                          onClick={() => setModalTab('graph')}
                        >
                          Открыть граф связей →
                        </button>
                      </div>
                      <div className="event-related-cards">
                        {relatedEvents.map((related) => {
                          const relCat = getPrimaryCategory(related);
                          return (
                            <button
                              type="button"
                              key={related.id}
                              onClick={() => onSelectEvent?.(related)}
                              className="event-related-card"
                            >
                              <span
                                className="event-related-dot"
                                style={{ background: relCat.color }}
                              />
                              <div className="event-related-copy">
                                <strong>{related.title}</strong>
                                <span>
                                  {Number.isFinite(related.year)
                                    ? formatHistoricalYear(related.year)
                                    : related.date || ''}
                                  {related.locationName ? ` · ${related.locationName}` : ''}
                                </span>
                              </div>
                              <ArrowUpRight size={14} className="event-related-arrow" />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </main>

                <aside className="event-side-col">
                  {/* Structured details */}
                  <div className="event-side-card">
                    <h3 className="event-section-label">Справка</h3>
                    <dl className="event-facts-list">
                      <div className="event-fact-row">
                        <dt>Период</dt>
                        <dd>{eventDate}</dd>
                      </div>
                      {event.datePrecision && (
                        <div className="event-fact-row">
                          <dt>Датировка</dt>
                          <dd>{event.datePrecision}</dd>
                        </div>
                      )}
                      {event.region && (
                        <div className="event-fact-row">
                          <dt>Макрорегион</dt>
                          <dd>{event.region}</dd>
                        </div>
                      )}
                      {event.locationName && (
                        <div className="event-fact-row">
                          <dt>Место</dt>
                          <dd>{event.locationName}</dd>
                        </div>
                      )}
                    </dl>

                    {event.participants?.length > 0 && (
                      <div className="event-participants-block">
                        <span className="event-sub-label">
                          <Users size={12} /> Ключевые фигуры и стороны
                        </span>
                        <div className="event-participants-chips">
                          {event.participants.map((participant) => {
                            const matchedPerson = linkedPersons.find((p) => {
                              const pLow = p.name.toLowerCase();
                              const partLow = String(participant).toLowerCase();
                              return pLow.includes(partLow) || partLow.includes(pLow);
                            });
                            if (matchedPerson && onSelectPerson) {
                              return (
                                <button
                                  key={participant}
                                  type="button"
                                  className="event-participant-chip"
                                  style={{ cursor: 'pointer', borderColor: 'rgba(56, 189, 248, 0.35)', color: '#bae6fd' }}
                                  onClick={() => onSelectPerson(matchedPerson)}
                                  title="Открыть досье личности"
                                >
                                  {participant}
                                </button>
                              );
                            }
                            return (
                              <span key={participant} className="event-participant-chip">
                                {participant}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {linkedArtifacts.length > 0 && onSelectArtifact && (
                    <div className="event-side-card">
                      <h3 className="event-section-label">Артефакты эпохи</h3>
                      <div className="event-sources-clean">
                        {linkedArtifacts.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            className="event-source-item"
                            style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                            onClick={() => onSelectArtifact(art)}
                          >
                            <span>{art.title}</span>
                            <ArrowUpRight size={14} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Clean Sources */}
                  <div className="event-side-card">
                    <h3 className="event-section-label">Источники</h3>
                    {sources.length > 0 ? (
                      <div className="event-sources-clean">
                        {sources.map((source, index) => (
                          <a
                            key={`${source.url}-${index}`}
                            href={source.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="event-source-item"
                          >
                            <span>{source.label || source.title || 'Открыть источник'}</span>
                            <ArrowUpRight size={14} />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="event-side-muted">
                        Обзорная справочная запись корпуса MIRA.
                      </p>
                    )}
                  </div>

                  {/* Minimalist AI Tools */}
                  <div className="event-side-card event-ai-card">
                    <h3 className="event-section-label">Анализ и реконструкция</h3>
                    <div className="event-ai-stack">
                      <button
                        type="button"
                        className="event-tool-btn"
                        onClick={() => setIsAiTutorOpen(true)}
                      >
                        <BrainCircuit size={15} className="event-tool-icon event-tool-icon--sky" />
                        <div className="event-tool-copy">
                          <strong>Разобрать с ИИ-педагогом</strong>
                          <span>Причины, итоги и вопросы ЕГЭ/ОГЭ</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="event-tool-btn"
                        onClick={() => setIsAiVisualizerOpen(true)}
                      >
                        <Sparkles size={15} className="event-tool-icon event-tool-icon--amber" />
                        <div className="event-tool-copy">
                          <strong>Визуальная реконструкция</strong>
                          <span>Сгенерировать сцену эпохи</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AiEventVisualizerModal
        event={event}
        isOpen={isAiVisualizerOpen}
        onClose={() => setIsAiVisualizerOpen(false)}
      />

      <AiHistoryTutorModal
        isOpen={isAiTutorOpen}
        onClose={() => setIsAiTutorOpen(false)}
        selectedYear={event?.year}
        activeEvent={event}
      />
    </>
  );
};

export default EventModal;
