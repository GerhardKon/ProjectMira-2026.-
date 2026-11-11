import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, BrainCircuit, CalendarDays, Check, ChevronDown, ChevronUp, ExternalLink, GitFork, GraduationCap, LayoutGrid, Link2, MapPin, Share2, Sparkles, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';
import { categoryById, getEventCategoryIds, getPrimaryCategory } from '../data/historicalTaxonomy';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getEventMedia } from '../data/historicalMediaRegistry';
import EventGraphView from './EventGraphView';
import AiEventVisualizerModal from './AiEventVisualizerModal';
import AiHistoryTutorModal from './AiHistoryTutorModal';

const EventModal = ({ event, events = [], isOpen, onClose, onSelectEvent, onVisualizeEvent, isFavorite = false, onToggleFavorite }) => {
  const [isFullTextOpen, setIsFullTextOpen] = useState(false);
  const [shareState, setShareState] = useState('idle');
  const [modalTab, setModalTab] = useState('article'); // 'article' | 'graph'
  const [mediaImageError, setMediaImageError] = useState(false);
  const [wikiMedia, setWikiMedia] = useState(null);
  const [isAiVisualizerOpen, setIsAiVisualizerOpen] = useState(false);
  const [isAiTutorOpen, setIsAiTutorOpen] = useState(false);

  const relatedEvents = useMemo(() => {
    if (!event?.relatedEvents?.length) return [];
    const relatedIds = new Set(event.relatedEvents);
    return events.filter((candidate) => relatedIds.has(candidate.id)).sort((a, b) => a.year - b.year);
  }, [event, events]);

  const media = useMemo(() => getEventMedia(event), [event]);

  useEffect(() => {
    if (!event) return;
    setMediaImageError(false);
    setWikiMedia(null);

    // If we have a verified media image and no error, skip wiki lookup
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
        headers: { Accept: 'application/json' }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data) return;
          const url = data.thumbnail?.source || data.originalimage?.source;
          if (url) {
            setWikiMedia({
              imageUrl: url,
              imageCaption: data.description || event.title,
              imageAttribution: `Википедия (${lang.toUpperCase()}) / Всемирная историческая энциклопедия`,
            });
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [event, media?.imageUrl, mediaImageError]);

  const activeMedia = (!mediaImageError && media?.imageUrl) ? media : wikiMedia;

  if (!event) return null;

  const sources = (event.sources || event.archiveLinks || []).filter((source) => source?.url && source.url !== '#');
  const hasWikipediaSource = sources.some((source) => /wikipedia\.org/i.test(source.url));
  const hasAdditionalSource = sources.some((source) => !/wikipedia\.org/i.test(source.url));
  const categories = getEventCategoryIds(event).map((id) => categoryById[id]).filter(Boolean);
  const primaryCategory = getPrimaryCategory(event);
  const eventDate = Number.isFinite(event.year) ? formatHistoricalYear(event.year) : (event.date || 'Дата уточняется');
  const hasMapCoordinates = Number.isFinite(Number(event.latitude)) && Number.isFinite(Number(event.longitude));

  const shareEvent = async () => {
    const text = `${event.title} — ${eventDate}${event.locationName ? ` · ${event.locationName}` : ''}`;
    // Глубокая ссылка «событие + год + полития»: ?event=<id>&year=<год>&polity=<ид>.
    // Старый формат «только событие» остаётся частным случаем: year/polity необязательны.
    const shareParams = new URLSearchParams();
    if (event.id !== undefined && event.id !== null) shareParams.set('event', String(event.id));
    if (Number.isFinite(event.year)) shareParams.set('year', String(event.year));
    const primaryPolityId = Array.isArray(event.polityIds) ? event.polityIds.find(Boolean) : null;
    if (primaryPolityId) shareParams.set('polity', String(primaryPolityId));
    const shareUrl = `${window.location.origin}${window.location.pathname}${shareParams.toString() ? `?${shareParams}` : ''}`;
    try {
      if (navigator.share) await navigator.share({ title: event.title, text, url: shareUrl });
      else {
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
      <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
          setIsFullTextOpen(false);
          setShareState('idle');
        }
        onClose(open);
      }}>
      <DialogContent showClose={false} className="event-dialog bg-black/95 border border-white/10 text-white max-w-5xl p-0 overflow-hidden shadow-2xl rounded-2xl gap-0 max-h-[90vh] flex flex-col">
        <div className="event-dialog-scroll">
          <div className="event-hero" style={{ '--event-accent': primaryCategory.color }}>
            <div
              className="event-hero-image"
              style={{
                backgroundImage: activeMedia?.imageUrl
                  ? `url("${activeMedia.imageUrl}")`
                  : (event.image ? `url("${event.image}")` : undefined)
              }}
            />
            <div className="event-hero-shade" />
            <button type="button" aria-label="Закрыть карточку" onClick={() => onClose(false)} className="event-close"><X size={18} /></button>
            <div className="event-hero-copy">
              <div className="event-category-row">
                {categories.slice(0, 3).map((category) => <span className="event-category-chip" key={category.id} style={{ '--category-color': category.color }}>{category.label}</span>)}
                {event.examTags?.map((tag) => <span className="event-category-chip event-exam-chip" key={tag}>{tag}</span>)}
              </div>
              <DialogTitle className="event-title">{event.title}</DialogTitle>
              <DialogDescription className="event-meta-row">
                <span><CalendarDays size={14} /> {eventDate}</span>
                <span><MapPin size={14} /> {event.locationName || 'Регион уточняется'}</span>
              </DialogDescription>
            </div>
          </div>

          <div className="event-modal-tabs">
            <button
              type="button"
              className={`event-tab-btn ${modalTab === 'article' ? 'is-active' : ''}`}
              onClick={() => setModalTab('article')}
            >
              <LayoutGrid size={13} /> Статья и источники
            </button>
            <button
              type="button"
              className={`event-tab-btn ${modalTab === 'graph' ? 'is-active' : ''}`}
              onClick={() => setModalTab('graph')}
            >
              <GitFork size={13} /> Граф исторических связей
            </button>
          </div>

          {modalTab === 'graph' ? (
            <div className="event-graph-wrapper p-4">
              <EventGraphView
                currentEvent={event}
                allEvents={events}
                onSelectEvent={(selected) => {
                  onSelectEvent?.(selected);
                }}
              />
            </div>
          ) : (
            <div className="event-content-grid">
              <main className="event-article-column">
              <p className="event-summary">{event.description}</p>
              {activeMedia?.imageUrl && (
                <div className="event-archival-photo-block">
                  <div className="event-archival-photo-frame">
                    <img
                      src={activeMedia.imageUrl}
                      alt={activeMedia.imageCaption || event.title}
                      className="event-archival-photo-img"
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
                  <div className="event-archival-photo-legend">
                    <span className="event-archival-caption">{activeMedia.imageCaption}</span>
                    {activeMedia.imageAttribution && (
                      <small className="event-archival-attr">{activeMedia.imageAttribution}</small>
                    )}
                  </div>
                </div>
              )}
              {event.datePrecision && (
                <p className="event-date-note"><span className="event-note-marker" /> Датировка: {event.datePrecision}. Для древних периодов это может быть оценка или условная граница.</p>
              )}
              {event.mapAnchorLocationName && (
                <p className="event-map-anchor"><MapPin size={14} /> На земном глобусе маркер обозначает: {event.mapAnchorLocationName}; место события указано отдельно выше.</p>
              )}

              {event.participants?.length > 0 && (
                <div className="event-participants">
                  <p className="event-section-kicker">УЧАСТНИКИ И ОБЩЕСТВА</p>
                  <div className="event-participant-list">{event.participants.map((participant) => <span key={participant}>{participant}</span>)}</div>
                </div>
              )}

              <section className={`event-fulltext ${isFullTextOpen ? 'is-open' : ''}`}>
                <div className="event-fulltext-body">
                  <p className="event-section-kicker">КОНТЕКСТ И ПОСЛЕДСТВИЯ</p>
                  <p>{isFullTextOpen ? (event.fullText || event.description) : `${(event.fullText || event.description).slice(0, 205)}${(event.fullText || event.description).length > 205 ? '…' : ''}`}</p>
                  {event.significanceReason && <p className="event-context-note">{event.significanceReason}</p>}
                </div>
                <button type="button" className="event-expand" onClick={() => setIsFullTextOpen((open) => !open)}>
                  {isFullTextOpen ? 'Свернуть' : 'Читать полностью'} {isFullTextOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </section>

              {relatedEvents.length > 0 && (
                <section className="event-related">
                  <p className="event-section-kicker">СВЯЗИ В ХРОНОЛОГИИ</p>
                  <div className="event-related-list">
                    {relatedEvents.map((related) => (
                      <button type="button" key={related.id} onClick={() => onSelectEvent?.(related)} className="event-related-item">
                        <span>{related.title}</span>
                        <small>{Number.isFinite(related.year) ? formatHistoricalYear(related.year) : (related.date || '')}</small>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </main>

            <aside className="event-source-column">
              <div className="event-context-card">
                <p className="event-section-kicker">КАК ЧИТАТЬ КАРТОЧКУ</p>
                <p>События помещены в контекст, а не ранжированы по «величию». Датировка может быть спорной или условной — смотрите помету рядом с годом.</p>
              </div>
              <div className="event-sources-card">
                <p className="event-section-kicker">ИСТОЧНИКИ ДЛЯ ПРОВЕРКИ</p>
                {sources.length ? (
                  <div className="event-source-list">
                    {sources.map((source, index) => (
                      <a key={`${source.url}-${index}`} href={source.url} target="_blank" rel="noreferrer noopener" className="event-source-link">
                        <span><Link2 size={14} /> {source.label || source.title}</span><ExternalLink size={13} />
                      </a>
                    ))}
                  </div>
                ) : <p className="event-source-missing">Для этой записи ссылка на источник ещё не добавлена. Текст следует считать краткой обзорной заметкой, а не цитатой из первичного документа.</p>}
                <p className="event-source-footnote">
                  {hasWikipediaSource && hasAdditionalSource
                    ? 'Википедия дана как справочная отправная точка; рядом указан дополнительный источник для сверки.'
                    : hasWikipediaSource
                      ? 'Википедия — справочный источник, а не первоисточник; проверяйте ключевые утверждения по другим материалам.'
                      : 'Ссылки ведут к справочным или институциональным материалам; важные тезисы стоит сверять по нескольким источникам.'}
                </p>
              </div>
              <div className="event-actions">
                <div className="event-ai-actions">
                  <button
                    type="button"
                    className="atlas-button event-ai-gen-button"
                    onClick={() => setIsAiVisualizerOpen(true)}
                    title="Сгенерировать визуализацию исторического момента с помощью нейросети"
                  >
                    <Sparkles size={14} /> Сгенерировать (ИИ)
                  </button>
                  <button
                    type="button"
                    className="atlas-button event-ai-tutor-button"
                    onClick={() => setIsAiTutorOpen(true)}
                    title="Разобрать это событие с ИИ-педагогом (причинно-следственные связи, ЕГЭ/ОГЭ)"
                  >
                    <BrainCircuit size={14} /> ИИ-педагог
                  </button>
                </div>
                {hasMapCoordinates ? (
                  <button type="button" className="atlas-button event-visualize-button" onClick={() => onVisualizeEvent?.(event)}>
                    <MapPin size={15} /> Визуализировать на карте
                  </button>
                ) : <p className="event-map-coordinate-missing">У этой записи пока нет координат для карты.</p>}
                <div className="event-actions-secondary">
                  <button type="button" className={`atlas-button event-save-button ${isFavorite ? 'is-saved' : ''}`} onClick={() => onToggleFavorite?.(event.id)} aria-pressed={isFavorite}>
                    {isFavorite ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                    {isFavorite ? 'Сохранено' : 'Сохранить'}
                  </button>
                  <button type="button" className="atlas-button event-share-button" onClick={shareEvent}>
                    {shareState === 'copied' ? <Check size={15} /> : <Share2 size={15} />}
                    {shareState === 'copied' ? 'Скопировано' : shareState === 'unavailable' ? 'Не удалось поделиться' : 'Поделиться'}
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
