import React, { useMemo, useState, useRef, useEffect } from 'react';
import { ChevronUp, ChevronDown, Pause, Play, X } from 'lucide-react';
import { Slider } from './ui/slider';
import { useAtlasStore } from '../store/useAtlasStore';
import { formatHistoricalYear, normalizeHistoricalYear, periodForYear, timelineMaxYear, timelineMinYear, timelinePeriods } from '../data/timelinePeriods';

const DENSITY_BIN_COUNT = 96;
const majorMarks = [timelineMinYear, -1000, 500, 1500, timelineMaxYear];
const PLAY_SPEEDS = [1, 5, 20];
const YEARS_PER_SECOND_AT_1X = 10;

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function eventWord(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return 'событие';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'события';
  return 'событий';
}

function formatTimelineTick(year) {
  return year < 0 ? `${Math.abs(year)} до н. э.` : `${year} н. э.`;
}

function formatRange(interval) {
  return `${formatTimelineTick(interval.start)} — ${formatTimelineTick(interval.end)}`;
}

const TimelineDensity = ({ events, selectedYear }) => {
  const densityData = useMemo(() => {
    const bins = Array.from({ length: DENSITY_BIN_COUNT }, () => 0);
    const totalYears = timelineMaxYear - timelineMinYear + 1;
    let total = 0;

    events.forEach((event) => {
      const year = Number(event?.year);
      if (!Number.isFinite(year) || year === 0 || year < timelineMinYear || year > timelineMaxYear) return;
      const index = Math.min(DENSITY_BIN_COUNT - 1, Math.floor(((year - timelineMinYear) / totalYears) * DENSITY_BIN_COUNT));
      bins[index] += 1;
      total += 1;
    });

    const intervals = bins.map((_, index) => ({
      start: timelineMinYear + Math.floor((index * totalYears) / DENSITY_BIN_COUNT),
      end: Math.min(timelineMaxYear, timelineMinYear + Math.floor(((index + 1) * totalYears) / DENSITY_BIN_COUNT) - 1),
    }));
    const maxCount = Math.max(0, ...bins);
    const peakIndex = maxCount > 0 ? bins.indexOf(maxCount) : -1;
    return {
      bins,
      intervals,
      total,
      maxCount,
      peakIndex,
      peakInterval: peakIndex >= 0 ? intervals[peakIndex] : null,
    };
  }, [events]);

  const totalYears = timelineMaxYear - timelineMinYear + 1;
  const selectedIndex = Math.min(DENSITY_BIN_COUNT - 1, Math.max(0, Math.floor(((Number(selectedYear) - timelineMinYear) / totalYears) * DENSITY_BIN_COUNT)));
  const model = {
    ...densityData,
    selectedIndex,
    selectedCount: densityData.bins[selectedIndex] || 0,
    selectedInterval: densityData.intervals[selectedIndex],
  };

  const selectedPosition = Math.min(100, Math.max(0, ((selectedYear - timelineMinYear) / (timelineMaxYear - timelineMinYear)) * 100));
  const accessibleSummary = model.total
    ? `График ${model.total} исторических событий. В выбранном интервале ${model.selectedCount}. Максимум ${model.maxCount} в интервале ${formatRange(model.peakInterval)}.`
    : 'В выбранной выборке нет датированных событий; график остаётся на нулевой отметке.';

  return (
    <div className="timeline-density" role="img" aria-label={accessibleSummary}>
      <div className="timeline-density-head">
        <span className="timeline-density-total">СОБЫТИЯ · {model.total}</span>
        <span className="timeline-density-summary" title={`Интервал эпохи: ${formatRange(model.selectedInterval)} · ${model.selectedCount} ${eventWord(model.selectedCount)}`}>
          В эпохе ({formatRange(model.selectedInterval)}): {model.selectedCount} · пик: {model.maxCount || 0}
          {model.peakInterval ? ` · ${formatRange(model.peakInterval)}` : ''}
        </span>
      </div>
      <div className="timeline-density-chart" aria-hidden="true">
        <span className="timeline-density-zero">0</span>
        <div className="timeline-density-bars">
          {model.bins.map((count, index) => (
            <span
              key={index}
              className={`timeline-density-bar${count > 0 ? ' has-events' : ''}${index === model.selectedIndex ? ' is-current' : ''}`}
              style={{ height: model.maxCount ? `${(count / model.maxCount) * 100}%` : '0%' }}
              title={`${formatRange(model.intervals[index])}: ${count} ${eventWord(count)}`}
            />
          ))}
        </div>
        <span className="timeline-density-cursor" style={{ left: `${selectedPosition}%` }} />
      </div>
    </div>
  );
};

const Timeline = ({ selectedYear, onYearChange, isOpen = false, onToggle, onClose, events = [] }) => {
  const currentPeriod = useMemo(() => periodForYear(selectedYear), [selectedYear]);
  const drawerRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [dismissedUntilLeave, setDismissedUntilLeave] = useState(false);

  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1);
  const playSpeedRef = useRef(1);
  const yearRef = useRef(selectedYear);
  yearRef.current = selectedYear;
  const playbackRef = useRef({ running: false, rafId: 0, accumulator: 0, lastFrameTs: 0, firstTickTs: 0, lastTickTs: 0, ticks: 0, worstInterval: 0 });

  const commitYear = (year) => {
    // Playback always moves forward, so year 0 is normalized to 1 н. э. like the slider does.
    const clamped = normalizeHistoricalYear(Math.max(timelineMinYear, Math.min(timelineMaxYear, year)), 1);
    yearRef.current = clamped;
    onYearChange(clamped);
    useAtlasStore.getState().setSelectedYear(clamped);
    return clamped;
  };

  const finishPlaybackStats = () => {
    const state = playbackRef.current;
    if (state.ticks > 0) {
      const span = state.lastTickTs - state.firstTickTs;
      const average = state.ticks > 1 ? span / (state.ticks - 1) : 0;
      console.debug(`[Timeline] поток времени: тиков ${state.ticks} · средний интервал ${average.toFixed(1)} мс · худший тик ${state.worstInterval.toFixed(1)} мс`);
    }
    state.ticks = 0;
    state.firstTickTs = 0;
    state.lastTickTs = 0;
    state.worstInterval = 0;
  };

  const stopPlayback = () => {
    const state = playbackRef.current;
    state.running = false;
    if (state.rafId) window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    setIsPlaying(false);
    finishPlaybackStats();
  };

  const startPlayback = () => {
    const state = playbackRef.current;
    state.running = true;
    state.accumulator = 0;
    state.ticks = 0;
    state.firstTickTs = 0;
    state.lastTickTs = 0;
    state.worstInterval = 0;
    if (yearRef.current >= timelineMaxYear) commitYear(timelineMinYear);
    state.lastFrameTs = performance.now();
    setIsPlaying(true);
    const tick = (timestamp) => {
      if (!state.running) return;
      const frameDelta = Math.max(0, timestamp - state.lastFrameTs);
      state.lastFrameTs = timestamp;
      state.accumulator += (frameDelta / 1000) * YEARS_PER_SECOND_AT_1X * playSpeedRef.current;
      if (state.accumulator >= 1) {
        const steps = Math.floor(state.accumulator);
        state.accumulator -= steps;
        const nextYear = commitYear(Math.min(timelineMaxYear, yearRef.current + steps));
        state.ticks += 1;
        if (state.firstTickTs) {
          const interval = timestamp - state.lastTickTs;
          if (interval > state.worstInterval) state.worstInterval = interval;
        } else {
          state.firstTickTs = timestamp;
        }
        state.lastTickTs = timestamp;
        if (nextYear >= timelineMaxYear) {
          stopPlayback();
          return;
        }
      }
      state.rafId = window.requestAnimationFrame(tick);
    };
    state.rafId = window.requestAnimationFrame(tick);
  };

  const togglePlayback = () => {
    if (playbackRef.current.running) stopPlayback();
    else startPlayback();
  };

  const changeSpeed = (speed) => {
    if (reducedMotion && speed !== 1) return;
    playSpeedRef.current = speed;
    setPlaySpeed(speed);
  };

  useEffect(() => () => {
    const state = playbackRef.current;
    state.running = false;
    if (state.rafId) window.cancelAnimationFrame(state.rafId);
    state.rafId = 0;
  }, []);

  useEffect(() => {
    if (isOpen) {
      setDismissedUntilLeave(false);
    }
  }, [isOpen]);

  // Close when tapping outside on mobile/touch screens
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleOutsidePointer = (event) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target)) {
        setIsMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isMobileOpen]);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setDismissedUntilLeave(false);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
      setDismissedUntilLeave(false);
    }, 350);
  };

  const handleTriggerClick = (event) => {
    event.stopPropagation();
    setDismissedUntilLeave(false);
    if (isExpanded) {
      setIsHovered(false);
      setIsMobileOpen(false);
      setDismissedUntilLeave(true);
      if (onClose) onClose();
    } else {
      setIsMobileOpen(true);
      setIsHovered(true);
      if (onToggle) onToggle();
    }
  };

  const handleClose = (event) => {
    event?.stopPropagation();
    setIsHovered(false);
    setIsMobileOpen(false);
    setDismissedUntilLeave(true);
    if (onClose) onClose();
  };

  const handleWheel = (event) => {
    event.stopPropagation();
    if (event.deltaY === 0) return;
    const step = Math.abs(event.deltaY) > 80 ? 25 : 10;
    const direction = event.deltaY > 0 ? 1 : -1;
    onYearChange((year) => normalizeHistoricalYear(Math.max(timelineMinYear, Math.min(timelineMaxYear, year + direction * step)), year < 0 ? 1 : -1));
  };

  const timelineMarkPosition = (year) => `${((year - timelineMinYear) / (timelineMaxYear - timelineMinYear)) * 100}%`;

  const isExpanded = !dismissedUntilLeave && (Boolean(isOpen) || isHovered || isMobileOpen);

  return (
    <div
      ref={drawerRef}
      className={`timeline-drawer-container ${isExpanded ? 'is-expanded' : 'is-collapsed'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        className="timeline-drawer-handle"
        onClick={handleTriggerClick}
        onMouseEnter={handleMouseEnter}
        aria-label={isExpanded ? 'Свернуть временную шкалу' : 'Открыть временную шкалу'}
        aria-expanded={isExpanded}
      >
        <div className="timeline-handle-content">
          <span className="panel-eyebrow">ВРЕМЯ</span>
          <strong>{formatHistoricalYear(selectedYear)}</strong>
          <span className="timeline-handle-sep">·</span>
          <span className="timeline-handle-period">{currentPeriod.name}</span>
        </div>
        <span className="timeline-handle-chevron" aria-hidden="true">
          {isExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </span>
      </button>

      <div className="timeline-drawer-content" onWheel={handleWheel}>
        <div className="timeline-shell pointer-events-auto">
          <div className="timeline-heading">
            <div>
              <span className="panel-eyebrow">ВРЕМЕННОЙ АТЛАС</span>
              <div className="timeline-year">{formatHistoricalYear(selectedYear)}</div>
            </div>
            <div className="timeline-era">
              <span>{currentPeriod.name}</span>
              <small>{currentPeriod.description}</small>
            </div>
            <label className="timeline-year-input">
              <span>Перейти к году</span>
              <input
                type="number"
                aria-label="Выбрать год истории; отрицательное значение означает до нашей эры"
                min={timelineMinYear}
                max={timelineMaxYear}
                value={selectedYear}
                onChange={(event) => {
                  const parsed = Number(event.target.value);
                  if (Number.isFinite(parsed)) onYearChange(normalizeHistoricalYear(Math.max(timelineMinYear, Math.min(timelineMaxYear, parsed)), 1));
                }}
              />
            </label>
            <button
              type="button"
              className="atlas-surface-close timeline-close"
              onClick={handleClose}
              aria-label="Свернуть временную шкалу"
            >
              <X size={14} />
            </button>
          </div>
          <div className="timeline-playback" role="group" aria-label="Анимация течения времени">
            <button
              type="button"
              className={`timeline-play-toggle${isPlaying ? ' is-playing' : ''}`}
              onClick={togglePlayback}
              aria-label={isPlaying ? 'Пауза анимации времени' : 'Запустить анимацию времени'}
              aria-pressed={isPlaying}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? 'Пауза' : 'Пуск'}</span>
            </button>
            <span className="timeline-speed" role="group" aria-label="Скорость анимации">
              <span className="timeline-speed-label">Скорость</span>
              {(reducedMotion ? [1] : PLAY_SPEEDS).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  className={`timeline-speed-button${playSpeed === speed ? ' is-active' : ''}`}
                  onClick={() => changeSpeed(speed)}
                  aria-pressed={playSpeed === speed}
                >
                  {speed}×
                </button>
              ))}
            </span>
          </div>
          <TimelineDensity events={events} selectedYear={selectedYear} />
          <div className="timeline-slider-area">
            <Slider
              value={[selectedYear]}
              onValueChange={(value) => onYearChange(normalizeHistoricalYear(value[0], selectedYear < 0 ? 1 : -1))}
              min={timelineMinYear}
              max={timelineMaxYear}
              step={1}
              aria-label="Историческая временная шкала"
              className="w-full"
            />
            <div className="timeline-ticks" aria-hidden="true">
              {majorMarks.map((year) => <span key={year} style={{ left: timelineMarkPosition(year) }} />)}
            </div>
            <div className="timeline-labels">
              {majorMarks.map((year) => <span key={year} style={{ left: timelineMarkPosition(year) }}>{formatTimelineTick(year)}</span>)}
            </div>
          </div>
          <div className="timeline-coverage">
            <span>События: {formatHistoricalYear(timelineMinYear)} — {formatHistoricalYear(timelineMaxYear)} · границы источника: 3400 год до н. э. — 2024 год н. э.</span>
            <span>{timelinePeriods.length} обзорных периодов · события и границы имеют собственные интервалы данных</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
