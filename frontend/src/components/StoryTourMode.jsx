import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Compass,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Flag,
  RotateCcw,
  ListFilter
} from "lucide-react";
import { storyTours as defaultStoryTours } from "../data/storyToursData";
import { formatHistoricalYear } from "../data/timelinePeriods";

/**
 * StoryTourMode
 * Плавающая интерактивная карточка активного исторического путешествия (Story Tour).
 * 
 * Props:
 * - tour: объект тура (по умолчанию первый из storyTours)
 * - allTours: массив доступных туров для переключения
 * - activeStepIndex: управляемый индекс шага (опционально)
 * - onStepChange: колбэк при смене шага (index, step)
 * - onNavigateStep: ({ coordinates, zoom, year, title, stepNumber }) => void
 * - onClose: () => void - закрытие режима тура
 * - autoPlayInterval: интервал авто-воспроизведения в мс (по умолчанию 7500)
 */
export const StoryTourMode = ({
  tour: initialTour,
  allTours = defaultStoryTours,
  activeStepIndex: controlledStepIndex,
  onStepChange,
  onNavigateStep,
  onClose,
  autoPlayInterval = 7500,
}) => {
  const [selectedTourId, setSelectedTourId] = useState(
    initialTour?.id || allTours[0]?.id || "alexander-campaigns"
  );
  const currentTour = allTours.find((t) => t.id === selectedTourId) || initialTour || allTours[0];
  const steps = currentTour?.steps || [];

  const [internalStepIndex, setInternalStepIndex] = useState(0);
  const isControlled = typeof controlledStepIndex === "number";
  const currentStepIndex = isControlled ? controlledStepIndex : internalStepIndex;

  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0); // 0 to 100%
  const [isStepsListOpen, setIsStepsListOpen] = useState(false);

  const currentStep = steps[currentStepIndex] || steps[0];
  const totalSteps = steps.length;

  const onNavigateStepRef = useRef(onNavigateStep);
  onNavigateStepRef.current = onNavigateStep;
  const onStepChangeRef = useRef(onStepChange);
  onStepChangeRef.current = onStepChange;

  // Безопасный переход к шагу
  const goToStep = useCallback(
    (index) => {
      const targetIndex = Math.max(0, Math.min(totalSteps - 1, index));
      if (!isControlled) {
        setInternalStepIndex(targetIndex);
      }
      setPlayProgress(0);

      const targetStep = steps[targetIndex];
      if (targetStep && onNavigateStepRef.current) {
        onNavigateStepRef.current({
          coordinates: targetStep.coordinates,
          zoom: targetStep.zoom,
          year: targetStep.year,
          title: targetStep.title,
          stepNumber: targetStep.stepNumber,
        });
      }
      if (targetStep && onStepChangeRef.current) {
        onStepChangeRef.current(targetIndex, targetStep);
      }
    },
    [steps, totalSteps, isControlled]
  );

  // Навигация при смене тура или первой загрузке
  useEffect(() => {
    goToStep(0);
  }, [selectedTourId, goToStep]);

  // Управление авто-воспроизведением
  useEffect(() => {
    if (!isPlaying) {
      setPlayProgress(0);
      return undefined;
    }

    const intervalStepMs = 50;
    const progressIncrement = (intervalStepMs / autoPlayInterval) * 100;

    const timer = setInterval(() => {
      setPlayProgress((prev) => {
        if (prev + progressIncrement >= 100) {
          if (currentStepIndex < totalSteps - 1) {
            goToStep(currentStepIndex + 1);
            return 0;
          } else {
            // Конец тура - остановить авто-воспроизведение
            setIsPlaying(false);
            return 100;
          }
        }
        return prev + progressIncrement;
      });
    }, intervalStepMs);

    return () => clearInterval(timer);
  }, [isPlaying, autoPlayInterval, currentStepIndex, totalSteps, goToStep]);

  // Горячие клавиши для быстрой навигации
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentStepIndex < totalSteps - 1) goToStep(currentStepIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentStepIndex > 0) goToStep(currentStepIndex - 1);
      } else if (e.key === " " && e.target === document.body) {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentStepIndex, totalSteps, goToStep, onClose]);

  if (!currentTour || !currentStep) return null;

  const yearLabel = Number.isFinite(currentStep.year)
    ? formatHistoricalYear(currentStep.year)
    : currentStep.year;

  return (
    <div
      className="fixed bottom-6 right-6 z-40 w-full max-w-xl text-slate-100 font-sans pointer-events-auto"
      style={{
        filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.85))",
      }}
      role="region"
      aria-label="Интерактивный исторический тур"
    >
      <div
        className="rounded-2xl overflow-hidden border border-amber-500/30 backdrop-blur-xl transition-all duration-300"
        style={{
          background: "linear-gradient(175deg, rgba(14, 23, 35, 0.96) 0%, rgba(9, 16, 24, 0.98) 100%)",
          boxShadow: "0 0 35px rgba(226, 162, 59, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        }}
      >
        {/* Верхняя панель: Название тура, переключение туров, кнопка закрытия */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
              <Compass size={18} className="animate-spin-slow" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] tracking-wider uppercase font-semibold text-amber-400/90">
                  {currentTour.era || "ИСТОРИЧЕСКИЙ МАРШРУТ"}
                </span>
                <span className="text-white/20 text-xs">·</span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {currentTour.totalSteps || totalSteps} остановок
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
                {currentTour.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            {allTours.length > 1 && (
              <button
                type="button"
                onClick={() => setIsStepsListOpen((v) => !v)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors"
                title="Все шаги маршрута"
                aria-label="Показать все шаги"
              >
                <ListFilter size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-red-500/20 transition-colors"
              title="Завершить тур (Esc)"
              aria-label="Закрыть тур"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Индикатор прогресса шагов (интерактивные сегменты/точки) */}
        <div className="px-5 pt-3 pb-1">
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-1.5 font-medium text-amber-300 truncate mr-2">
              <Flag size={13} className="text-amber-400 shrink-0" />
              <span className="truncate">
                Шаг {currentStep.stepNumber || currentStepIndex + 1} из {totalSteps}:{" "}
                <strong className="text-white font-semibold">{currentStep.title}</strong>
              </span>
            </div>
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold border border-amber-500/40 text-amber-300 shrink-0"
              style={{
                background: "rgba(226, 162, 59, 0.12)",
                boxShadow: "0 0 10px rgba(226, 162, 59, 0.15)",
              }}
            >
              {yearLabel}
            </span>
          </div>

          {/* Дорожка шагов */}
          <div className="flex items-center gap-1.5 w-full py-1">
            {steps.map((st, idx) => {
              const isActive = idx === currentStepIndex;
              const isPast = idx < currentStepIndex;
              return (
                <button
                  key={st.stepNumber || idx}
                  type="button"
                  onClick={() => goToStep(idx)}
                  className="group relative flex-1 h-1.5 rounded-full transition-all duration-300 focus:outline-none"
                  style={{
                    backgroundColor: isActive
                      ? "#ffd27a"
                      : isPast
                      ? "rgba(226, 162, 59, 0.6)"
                      : "rgba(255, 255, 255, 0.12)",
                    boxShadow: isActive ? "0 0 10px #ffd27a" : "none",
                  }}
                  title={`Шаг ${idx + 1}: ${st.title} (${st.year})`}
                  aria-label={`Перейти к шагу ${idx + 1}: ${st.title}`}
                />
              );
            })}
          </div>
        </div>

        {/* Выпадающий список всех шагов (по запросу) */}
        {isStepsListOpen && (
          <div className="max-h-56 overflow-y-auto px-5 py-2 border-y border-white/10 bg-black/40 text-xs">
            <p className="text-[10px] uppercase font-semibold text-amber-400/80 mb-2">
              Содержание путешествия:
            </p>
            <div className="space-y-1">
              {steps.map((st, idx) => (
                <button
                  key={st.stepNumber || idx}
                  type="button"
                  onClick={() => {
                    goToStep(idx);
                    setIsStepsListOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between transition-colors ${
                    idx === currentStepIndex
                      ? "bg-amber-500/20 text-amber-200 border border-amber-500/40"
                      : "hover:bg-white/5 text-slate-300"
                  }`}
                >
                  <span className="truncate pr-2">
                    {idx + 1}. {st.title}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {formatHistoricalYear(st.year)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Основное описание шага */}
        <div className="px-5 py-3 space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
          <p className="text-xs sm:text-[13px] leading-relaxed text-slate-200">
            {currentStep.description}
          </p>

          {/* Историческое значение */}
          {(currentStep.historicalImportance || currentStep.importance) && (
            <div
              className="p-2.5 rounded-xl border border-amber-500/25 text-xs"
              style={{
                background: "linear-gradient(90deg, rgba(226, 162, 59, 0.08) 0%, rgba(9, 16, 24, 0.4) 100%)",
              }}
            >
              <div className="text-[10px] tracking-wider uppercase font-bold text-amber-400 flex items-center gap-1.5 mb-1">
                <span>Историческое значение</span>
              </div>
              <p className="text-slate-300 leading-normal">
                {currentStep.historicalImportance || currentStep.importance}
              </p>
            </div>
          )}

          {/* Источники и свидетельства */}
          {currentStep.sources && currentStep.sources.length > 0 && (
            <div className="pt-1">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                Источники:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentStep.sources.map((src, i) => {
                  const label = typeof src === "string" ? src : src.name || src.title;
                  const url = typeof src === "object" ? src.url : null;
                  return (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-white/5 text-slate-300 border border-white/5"
                    >
                      <span>{label}</span>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-amber-400 hover:text-amber-300 ml-0.5"
                          title="Открыть источник"
                        >
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Нижняя панель элементов управления */}
        <div className="relative px-5 py-3 border-t border-white/10 bg-black/30 flex items-center justify-between gap-2">
          {/* Прогресс-бар авто-воспроизведения (тонкая линия) */}
          {isPlaying && (
            <div
              className="absolute top-0 left-0 h-[2px] bg-gradient-to-r from-amber-400 to-amber-200 transition-all duration-75"
              style={{ width: `${playProgress}%` }}
            />
          )}

          {/* Кнопка "Назад" */}
          <button
            type="button"
            disabled={currentStepIndex === 0}
            onClick={() => goToStep(currentStepIndex - 1)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:enabled:bg-white/10 hover:enabled:border-white/20 text-slate-200"
            aria-label="Предыдущий шаг"
          >
            <ChevronLeft size={15} />
            <span>Назад</span>
          </button>

          {/* Кнопка "Авто-воспроизведение" */}
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              isPlaying
                ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(226,162,59,0.25)]"
                : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-200"
            }`}
            title="Авто-переход по шагам каждые 7 секунд (Пробел)"
            aria-label={isPlaying ? "Приостановить авто-тур" : "Запустить авто-тур"}
          >
            {isPlaying ? (
              <>
                <Pause size={13} className="text-amber-400" />
                <span>Пауза</span>
              </>
            ) : (
              <>
                <Play size={13} className="text-amber-400" />
                <span>Авто-тур</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            {/* Кнопка сброса в начало при завершении */}
            {currentStepIndex === totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => goToStep(0)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-amber-500/40 text-amber-300 hover:bg-amber-500/20 transition-all"
                title="Начать сначала"
              >
                <RotateCcw size={13} />
                <span>В начало</span>
              </button>
            ) : (
              /* Кнопка "Вперёд" */
              <button
                type="button"
                disabled={currentStepIndex >= totalSteps - 1}
                onClick={() => goToStep(currentStepIndex + 1)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_12px_rgba(226,162,59,0.15)]"
                aria-label="Следующий шаг"
              >
                <span>Вперёд</span>
                <ChevronRight size={15} />
              </button>
            )}

            {/* Кнопка "Выход" */}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              title="Завершить тур"
              aria-label="Выход из тура"
            >
              <X size={14} />
              <span className="hidden sm:inline">Выход</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryTourMode;
