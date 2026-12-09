import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CalendarDays, Link2, MapPin, ShieldCheck } from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getPrimaryCategory } from '../data/historicalTaxonomy';
import { VERIFIED_EVENT_RELATIONS, getVerifiedRelationsForEvent } from '../data/verifiedEventRelations';

const EXPLICIT_LIMIT = 6;
const INFERRED_LIMIT = 8;

function yearOf(event) {
  return Number(event?.year) || 0;
}

/** Подпись проверенной связи относительно текущего события. */
function verifiedLabel(relation, outgoing) {
  if (relation === 'part_of') return outgoing ? 'Часть процесса' : 'Включает событие';
  if (relation === 'contemporary') return 'Современник';
  return outgoing ? 'Прямое следствие' : 'Прямая причина';
}

export const EventGraphView = ({
  currentEvent,
  allEvents = [],
  onSelectEvent,
}) => {
  const [hoveredNode, setHoveredNode] = useState(null);

  const eventsById = useMemo(() => {
    const map = new Map();
    allEvents.forEach((event) => {
      if (event?.id !== undefined && event?.id !== null) map.set(String(event.id), event);
    });
    return map;
  }, [allEvents]);

  const graphData = useMemo(() => {
    const empty = {
      explicit: { causes: [], contemporaries: [], consequences: [] },
      inferred: [],
      explicitCount: 0,
      inferredCount: 0,
    };
    if (!currentEvent) return empty;

    const currentKey = String(currentEvent.id);
    const eventYear = yearOf(currentEvent);
    const claimed = new Set([currentKey]);
    const explicit = { causes: [], contemporaries: [], consequences: [] };

    const push = (bucket, column) => {
      if (bucket.length >= EXPLICIT_LIMIT) return;
      bucket.push(column);
    };
    const place = (node, offsetYears, forceColumn) => {
      if (forceColumn) return push(explicit[forceColumn], node);
      if (Math.abs(offsetYears) <= 25) return push(explicit.contemporaries, node);
      return push(offsetYears < 0 ? explicit.causes : explicit.consequences, node);
    };

    // 1. Проверенные связи: вручную размеченные цепочки из verifiedEventRelations.js.
    getVerifiedRelationsForEvent(currentKey, VERIFIED_EVENT_RELATIONS).forEach((edge) => {
      const outgoing = String(edge.from) === currentKey;
      const otherKey = String(outgoing ? edge.to : edge.from);
      if (claimed.has(otherKey)) return;
      const event = eventsById.get(otherKey);
      if (!event) return;
      claimed.add(otherKey);
      const column =
        edge.relation === 'contemporary' || edge.relation === 'part_of'
          ? 'contemporaries'
          : outgoing
            ? 'consequences'
            : 'causes';
      place(
        { event, label: verifiedLabel(edge.relation, outgoing), verified: true },
        yearOf(event) - eventYear,
        column
      );
    });

    // 2. Связи, объявленные в самой карточке события (relatedEvents корпуса).
    (currentEvent.relatedEvents || []).forEach((rawId) => {
      const key = String(rawId);
      if (claimed.has(key)) return;
      const event = eventsById.get(key);
      if (!event) return;
      claimed.add(key);
      place({ event, label: 'Из карточки', verified: false }, yearOf(event) - eventYear);
    });

    // 3. Эвристика: совпадение темы/региона и близость дат.
    const currentCategory = currentEvent.category || currentEvent.type;
    const inferred = [];
    allEvents.forEach((event) => {
      if (!event || claimed.has(String(event.id))) return;
      const sameCategory = (event.category || event.type) === currentCategory;
      const sameRegion = Boolean(
        event.region && currentEvent.region && event.region === currentEvent.region
      );
      if (!sameCategory && !sameRegion) return;
      const offset = yearOf(event) - eventYear;
      if (Math.abs(offset) > 85) return;
      inferred.push({ event, offset });
    });
    inferred.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset));

    const explicitCount =
      explicit.causes.length + explicit.contemporaries.length + explicit.consequences.length;
    return {
      explicit,
      inferred: inferred.slice(0, INFERRED_LIMIT),
      explicitCount,
      inferredCount: inferred.length,
    };
  }, [currentEvent, allEvents, eventsById]);

  if (!currentEvent) return null;

  const currentCat = getPrimaryCategory(currentEvent);

  const renderExplicitNode = (node, column) => {
    const { event, label, verified } = node;
    const cat = getPrimaryCategory(event);
    return (
      <button
        key={`${column}-${String(event.id)}`}
        type="button"
        className={`graph-node ${verified ? 'is-verified' : ''} ${hoveredNode?.id === event.id ? 'is-hovered' : ''}`}
        onMouseEnter={() => setHoveredNode(event)}
        onMouseLeave={() => setHoveredNode(null)}
        onClick={() => onSelectEvent?.(event)}
      >
        <span className="graph-node-dot" style={{ background: cat.color }} />
        <div className="graph-node-content">
          <div className="graph-node-top">
            <span className="graph-node-year">{formatHistoricalYear(event.year)}</span>
            <span className={`graph-relation-badge ${verified ? 'is-verified' : ''}`}>
              {verified ? <ShieldCheck size={10} /> : <Link2 size={10} />}
              {label}
            </span>
          </div>
          <strong>{event.title}</strong>
          {(event.locationName || event.region) && (
            <span className="graph-node-loc">{event.locationName || event.region}</span>
          )}
        </div>
        <ArrowUpRight size={14} className="graph-node-arrow" />
      </button>
    );
  };

  const renderColumn = (column, emptyText) => {
    const nodes = graphData.explicit[column];
    if (!nodes.length) {
      return <div className="graph-empty-slot">{emptyText}</div>;
    }
    return nodes.map((node) => renderExplicitNode(node, column));
  };

  return (
    <div className="event-graph-container" role="region" aria-label="Граф исторических связей">
      <div className="event-graph-intro">
        <span className="event-graph-count">
          Подтверждённых связей: <strong>{graphData.explicitCount}</strong>
        </span>
        <p className="event-graph-subtitle">
          Причинно-следственные цепочки и синхронные процессы, подтверждённые в корпусе.
        </p>
      </div>

      <div className="event-graph-board">
        <div className="graph-column">
          <div className="graph-column-header">
            <span className="graph-column-title">Предпосылки</span>
            <span className="graph-column-num">{graphData.explicit.causes.length}</span>
          </div>
          <div className="graph-nodes-stack">
            {renderColumn('causes', 'Предпосылки не размечены')}
          </div>
        </div>

        <div className="graph-column graph-column-center">
          <div
            className="graph-center-node"
            style={{ '--center-accent': currentCat.color }}
          >
            <span className="graph-center-tag">Текущее событие</span>
            <h4>{currentEvent.title}</h4>
            <div className="graph-center-meta">
              <span>
                <CalendarDays size={12} /> {formatHistoricalYear(currentEvent.year)}
              </span>
              {currentEvent.locationName && (
                <span>
                  <MapPin size={12} /> {currentEvent.locationName}
                </span>
              )}
            </div>
          </div>

          {graphData.explicit.contemporaries.length > 0 && (
            <div className="graph-contemporaries-box">
              <div className="graph-column-header">
                <span className="graph-column-title">Современники и контекст</span>
                <span className="graph-column-num">{graphData.explicit.contemporaries.length}</span>
              </div>
              <div className="graph-contemporaries-list">
                {graphData.explicit.contemporaries.map((node) =>
                  renderExplicitNode(node, 'contemporaries')
                )}
              </div>
            </div>
          )}
        </div>

        <div className="graph-column">
          <div className="graph-column-header">
            <span className="graph-column-title">Последствия</span>
            <span className="graph-column-num">{graphData.explicit.consequences.length}</span>
          </div>
          <div className="graph-nodes-stack">
            {renderColumn('consequences', 'Последствия не размечены')}
          </div>
        </div>
      </div>

      {hoveredNode && (
        <div className="graph-hover-preview">
          <div className="graph-preview-title">
            <span
              className="graph-preview-category"
              style={{ color: getPrimaryCategory(hoveredNode).color }}
            >
              {getPrimaryCategory(hoveredNode).label}
            </span>
            <strong>{hoveredNode.title}</strong>
            <span className="graph-preview-year">{formatHistoricalYear(hoveredNode.year)}</span>
          </div>
          <p>{hoveredNode.description || hoveredNode.shortDescription}</p>
        </div>
      )}

      {graphData.inferred.length > 0 && (
        <section className="graph-inferred-section" aria-label="События той же эпохи и региона">
          <div className="graph-inferred-head">
            <span className="graph-column-title">Близкие по эпохе и региону</span>
            <small>Автоматическая подборка (не является прямой причиной или следствием)</small>
          </div>
          <div className="graph-inferred-list">
            {graphData.inferred.map(({ event, offset }) => {
              const cat = getPrimaryCategory(event);
              const deltaText =
                offset === 0
                  ? 'тот же год'
                  : `${offset > 0 ? '+' : '−'}${Math.abs(Math.round(offset))} л.`;
              return (
                <button
                  key={`inferred-${String(event.id)}`}
                  type="button"
                  className={`graph-contemporary-pill ${hoveredNode?.id === event.id ? 'is-hovered' : ''}`}
                  onMouseEnter={() => setHoveredNode(event)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onSelectEvent?.(event)}
                >
                  <span className="graph-node-dot" style={{ background: cat.color }} />
                  <span className="graph-pill-title">{event.title}</span>
                  <span className="graph-pill-meta">
                    {formatHistoricalYear(event.year)} · {deltaText}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default EventGraphView;
