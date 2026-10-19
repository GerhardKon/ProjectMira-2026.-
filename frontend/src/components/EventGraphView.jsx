import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, GitFork, Link2, Sparkles } from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getPrimaryCategory } from '../data/historicalTaxonomy';

export const EventGraphView = ({
  currentEvent,
  allEvents = [],
  onSelectEvent,
}) => {
  const [hoveredNode, setHoveredNode] = useState(null);

  const graphData = useMemo(() => {
    if (!currentEvent) return { causes: [], contemporaries: [], consequences: [] };

    const explicitIds = new Set(currentEvent.relatedEvents || []);
    const eventYear = Number(currentEvent.year) || 0;

    // Filter candidate events
    const candidates = allEvents.filter((e) => e && e.id !== currentEvent.id);

    // Explicit related events
    const explicitEvents = candidates.filter((e) => explicitIds.has(e.id));

    // Secondary contextual related events (same category or region within 100 years)
    const currentCategory = currentEvent.category || currentEvent.type;
    const contextualEvents = candidates.filter((e) => {
      if (explicitIds.has(e.id)) return false;
      const sameCategory = (e.category || e.type) === currentCategory;
      const sameRegion = e.region && currentEvent.region && e.region === currentEvent.region;
      const timeDiff = Math.abs((Number(e.year) || 0) - eventYear);
      return (sameCategory || sameRegion) && timeDiff <= 85;
    });

    const combined = [...explicitEvents, ...contextualEvents.slice(0, 8)];

    const causes = [];
    const contemporaries = [];
    const consequences = [];

    combined.forEach((e) => {
      const yr = Number(e.year) || 0;
      if (Math.abs(yr - eventYear) <= 25) {
        if (contemporaries.length < 4) contemporaries.push(e);
      } else if (yr < eventYear) {
        if (causes.length < 4) causes.push(e);
      } else {
        if (consequences.length < 4) consequences.push(e);
      }
    });

    return { causes, contemporaries, consequences };
  }, [currentEvent, allEvents]);

  if (!currentEvent) return null;

  const currentCat = getPrimaryCategory(currentEvent);
  const totalConnected =
    graphData.causes.length + graphData.contemporaries.length + graphData.consequences.length;

  return (
    <div className="event-graph-container" role="region" aria-label="Граф исторических связей">
      <div className="event-graph-header">
        <div>
          <span className="panel-eyebrow">
            <GitFork size={12} className="inline mr-1" />
            СЕТЬ ИСТОРИЧЕСКИХ СВЯЗЕЙ · {totalConnected} СОЕДИНЕНИЙ
          </span>
          <p className="event-graph-subtitle">
            Интерактивный граф причин, современников и последствий. Нажмите на любой узел для перехода.
          </p>
        </div>
      </div>

      <div className="event-graph-board">
        {/* Left Column: Causes & Preconditions */}
        <div className="graph-column graph-column-causes">
          <div className="graph-column-header">
            <span className="graph-column-badge badge-causes">ПРЕДПОСЫЛКИ И ПРИЧИНЫ</span>
            <small>{graphData.causes.length} событий ранее</small>
          </div>
          <div className="graph-nodes-stack">
            {graphData.causes.map((event) => {
              const cat = getPrimaryCategory(event);
              return (
                <button
                  key={event.id}
                  type="button"
                  className={`graph-node ${hoveredNode?.id === event.id ? 'is-hovered' : ''}`}
                  onMouseEnter={() => setHoveredNode(event)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onSelectEvent?.(event)}
                >
                  <span className="graph-node-dot" style={{ background: cat.color }} />
                  <div className="graph-node-content">
                    <strong>{event.title}</strong>
                    <span>{formatHistoricalYear(event.year)} · {event.locationName || event.region}</span>
                  </div>
                  <ArrowRight size={13} className="graph-node-arrow" />
                </button>
              );
            })}
            {graphData.causes.length === 0 && (
              <div className="graph-empty-slot">Нет прямых предшествующих записей в выборке</div>
            )}
          </div>
        </div>

        {/* Center: Current Event Hub & Contemporaries */}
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

          {/* Contemporaries list below center */}
          {graphData.contemporaries.length > 0 && (
            <div className="graph-contemporaries-box">
              <span className="graph-column-badge badge-contemporaries">ПАРАЛЛЕЛИ И СОВРЕМЕННИКИ (±25 ЛЕТ)</span>
              <div className="graph-contemporaries-list">
                {graphData.contemporaries.map((event) => {
                  const cat = getPrimaryCategory(event);
                  return (
                    <button
                      key={event.id}
                      type="button"
                      className="graph-contemporary-pill"
                      onClick={() => onSelectEvent?.(event)}
                      onMouseEnter={() => setHoveredNode(event)}
                      onMouseLeave={() => setHoveredNode(null)}
                    >
                      <span className="graph-node-dot" style={{ background: cat.color }} />
                      <span>{event.title} ({formatHistoricalYear(event.year)})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Consequences & Impact */}
        <div className="graph-column graph-column-consequences">
          <div className="graph-column-header">
            <span className="graph-column-badge badge-consequences">ПОСЛЕДСТВИЯ И ВЛИЯНИЕ</span>
            <small>{graphData.consequences.length} событий далее</small>
          </div>
          <div className="graph-nodes-stack">
            {graphData.consequences.map((event) => {
              const cat = getPrimaryCategory(event);
              return (
                <button
                  key={event.id}
                  type="button"
                  className={`graph-node ${hoveredNode?.id === event.id ? 'is-hovered' : ''}`}
                  onMouseEnter={() => setHoveredNode(event)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onSelectEvent?.(event)}
                >
                  <span className="graph-node-dot" style={{ background: cat.color }} />
                  <div className="graph-node-content">
                    <strong>{event.title}</strong>
                    <span>{formatHistoricalYear(event.year)} · {event.locationName || event.region}</span>
                  </div>
                  <ArrowRight size={13} className="graph-node-arrow" />
                </button>
              );
            })}
            {graphData.consequences.length === 0 && (
              <div className="graph-empty-slot">Нет прямых последующих записей в выборке</div>
            )}
          </div>
        </div>
      </div>

      {/* Floating preview tooltip for hovered node */}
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
