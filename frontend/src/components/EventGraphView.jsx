import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, GitFork, Link2, ShieldCheck, Sparkles } from 'lucide-react';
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
  if (relation === 'part_of') return outgoing ? 'часть большого процесса' : 'включает это событие';
  if (relation === 'contemporary') return 'проверенный современник';
  return outgoing ? 'проверенное следствие' : 'проверенная причина';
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
    const empty = { explicit: { causes: [], contemporaries: [], consequences: [] }, inferred: [], explicitCount: 0, inferredCount: 0 };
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
      const column = (edge.relation === 'contemporary' || edge.relation === 'part_of')
        ? 'contemporaries'
        : (outgoing ? 'consequences' : 'causes');
      place({ event, label: verifiedLabel(edge.relation, outgoing), verified: true }, yearOf(event) - eventYear, column);
    });

    // 2. Связи, объявленные в самой карточке события (relatedEvents корпуса).
    (currentEvent.relatedEvents || []).forEach((rawId) => {
      const key = String(rawId);
      if (claimed.has(key)) return;
      const event = eventsById.get(key);
      if (!event) return;
      claimed.add(key);
      place({ event, label: 'связь указана в карточке', verified: false }, yearOf(event) - eventYear);
    });

    // 3. Эвристика: совпадение темы/региона и близость дат. Это НЕ причинность,
    //    поэтому узлы вынесены в отдельный блок «Предположительные связи».
    const currentCategory = currentEvent.category || currentEvent.type;
    const inferred = [];
    allEvents.forEach((event) => {
      if (!event || claimed.has(String(event.id))) return;
      const sameCategory = (event.category || event.type) === currentCategory;
      const sameRegion = Boolean(event.region && currentEvent.region && event.region === currentEvent.region);
      if (!sameCategory && !sameRegion) return;
      const offset = yearOf(event) - eventYear;
      if (Math.abs(offset) > 85) return;
      inferred.push({ event, offset });
    });
    inferred.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset));

    const explicitCount = explicit.causes.length + explicit.contemporaries.length + explicit.consequences.length;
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
          <strong>{event.title}</strong>
          <span>{formatHistoricalYear(event.year)} · {event.locationName || event.region}</span>
          <span className={`graph-relation-badge ${verified ? 'is-verified' : ''}`}>
            {verified ? <ShieldCheck size={9} /> : <Link2 size={9} />} {label}
          </span>
        </div>
        <ArrowRight size={13} className="graph-node-arrow" />
      </button>
    );
  };

  const renderColumn = (column) => {
    const nodes = graphData.explicit[column];
    if (!nodes.length) {
      return <div className="graph-empty-slot">Подтверждённых связей этого типа в корпусе нет</div>;
    }
    return nodes.map((node) => renderExplicitNode(node, column));
  };

  return (
    <div className="event-graph-container" role="region" aria-label="Граф исторических связей">
      <div className="event-graph-header">
        <div>
          <span className="panel-eyebrow">
            <GitFork size={12} className="inline mr-1" />
            СЕТЬ ИСТОРИЧЕСКИХ СВЯЗЕЙ · {graphData.explicitCount} ПОДТВЕРЖДЁННЫХ
          </span>
          <p className="event-graph-subtitle">
            В трёх колонках показаны только подтверждённые связи: явно размеченные причинные цепочки
            (со значком проверки) и связи, указанные в карточке события. Совпадения по теме и датам
            вынесены ниже — они не являются причинами и следствиями.
          </p>
        </div>
      </div>

      <div className="event-graph-board">
        <div className="graph-column graph-column-causes">
          <div className="graph-column-header">
            <span className="graph-column-badge badge-causes">ПРЕДПОСЫЛКИ И ПРИЧИНЫ</span>
            <small>{graphData.explicit.causes.length} записей</small>
          </div>
          <div className="graph-nodes-stack">{renderColumn('causes')}</div>
        </div>

        <div className="graph-column graph-column-center">
          <div className="graph-center-hub">
            <div className="graph-center-halo" style={{ borderColor: currentCat.color }} />
            <div className="graph-center-node" style={{ borderLeftColor: currentCat.color }}>
              <span className="graph-center-tag">ТЕКУЩЕЕ СОБЫТИЕ</span>
              <h4>{currentEvent.title}</h4>
              <div className="graph-center-meta">
                <span><Calendar size={11} /> {formatHistoricalYear(currentEvent.year)}</span>
                {currentEvent.locationName && <span>{currentEvent.locationName}</span>}
              </div>
            </div>
          </div>

          {graphData.explicit.contemporaries.length > 0 && (
            <div className="graph-contemporaries-box">
              <span className="graph-column-badge badge-contemporaries">ПАРАЛЛЕЛИ И СОВРЕМЕННИКИ</span>
              <div className="graph-contemporaries-list">
                {graphData.explicit.contemporaries.map((node) => renderExplicitNode(node, 'contemporaries'))}
              </div>
            </div>
          )}
        </div>

        <div className="graph-column graph-column-consequences">
          <div className="graph-column-header">
            <span className="graph-column-badge badge-consequences">ПОСЛЕДСТВИЯ И ВЛИЯНИЕ</span>
            <small>{graphData.explicit.consequences.length} записей</small>
          </div>
          <div className="graph-nodes-stack">{renderColumn('consequences')}</div>
        </div>
      </div>

      {graphData.inferred.length > 0 && (
        <section className="graph-inferred-section" aria-label="Предположительные связи">
          <div className="graph-column-header">
            <span className="graph-column-badge badge-inferred">ПРЕДПОЛОЖИТЕЛЬНЫЕ СВЯЗИ</span>
            <small>{graphData.inferred.length} записей рядом по теме и датам</small>
          </div>
          <p className="graph-inferred-note">
            <Sparkles size={11} /> Подобрано автоматически: совпадают тема или регион, даты близки.
            Это не причина и не следствие — подтверждённые связи показаны выше со значком проверки.
          </p>
          <div className="graph-inferred-list">
            {graphData.inferred.map(({ event, offset }) => {
              const cat = getPrimaryCategory(event);
              const deltaText = offset === 0
                ? 'тот же год'
                : `${offset > 0 ? '+' : '−'}${Math.abs(Math.round(offset))} лет`;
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
                  <span>{event.title} · {formatHistoricalYear(event.year)} · {deltaText}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {hoveredNode && (
        <div className="graph-hover-preview">
          <div className="graph-preview-title">
            <span className="graph-preview-category" style={{ color: getPrimaryCategory(hoveredNode).color }}>
              {getPrimaryCategory(hoveredNode).label}
            </span>
            <strong>{hoveredNode.title}</strong>
          </div>
          <p>{hoveredNode.description || hoveredNode.shortDescription}</p>
          <small>Нажмите, чтобы открыть карточку события</small>
        </div>
      )}
    </div>
  );
};

export default EventGraphView;
