import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Wand2,
  Image as ImageIcon,
  Cpu,
  Layers,
  Copy,
  Check,
  RefreshCw,
  X,
  Camera,
  Palette,
  Maximize2,
  Info,
  Calendar,
  MapPin,
  Flame
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getEventMedia } from '../data/historicalMediaRegistry';

const STYLES = [
  { id: 'photo', name: 'Архивное фото', icon: Camera, desc: '35mm плёнка, зернистость, свет эпохи' },
  { id: 'oil', name: 'Масляная живопись', icon: Palette, desc: 'Академический классицизм, густые мазки' },
  { id: '3d', name: '3D-реконструкция', icon: Layers, desc: 'Кинематографичная детализация архитектуры' },
  { id: 'engraving', name: 'Старинная гравюра', icon: Flame, desc: 'Тонкий офорт на меди с чернилами' },
];

const ANGLES = [
  { id: 'panorama', name: 'Широкая панорама' },
  { id: 'characters', name: 'Крупный план участников' },
  { id: 'aerial', name: 'Вид с высоты птичьего полёта' },
];

export default function AiEventVisualizerModal({ event, isOpen, onClose }) {
  const [selectedStyle, setSelectedStyle] = useState('photo');
  const [selectedAngle, setSelectedAngle] = useState('panorama');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hasResult, setHasResult] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsGenerating(false);
      setGenerationStep(0);
      setProgress(0);
      setHasResult(false);
      setCopied(false);
    }
  }, [isOpen, event?.id]);

  if (!event) return null;

  const yearLabel = Number.isFinite(event.year) ? formatHistoricalYear(event.year) : (event.date || '');
  const locationLabel = event.locationName || event.region || 'Историческая локация';

  const basePrompt = `Исторически достоверная визуализация: ${event.title} (${yearLabel}, ${locationLabel}). ${event.description || ''} Стиль: ${STYLES.find(s => s.id === selectedStyle)?.name || 'реализм'}. Ракурс: ${ANGLES.find(a => a.id === selectedAngle)?.name || 'панорама'}. Детали: аутентичные костюмы эпохи, историческая архитектура, естественное рассеянное освещение, высокая резкость 8K.`;

  const eventMedia = getEventMedia(event);
  const previewImage = eventMedia?.imageUrl || 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1200&q=80';

  const handleStartGeneration = () => {
    setIsGenerating(true);
    setHasResult(false);
    setProgress(15);
    setGenerationStep(1);

    setTimeout(() => {
      setProgress(55);
      setGenerationStep(2);
    }, 700);

    setTimeout(() => {
      setProgress(88);
      setGenerationStep(3);
    }, 1400);

    setTimeout(() => {
      setProgress(100);
      setIsGenerating(false);
      setHasResult(true);
    }, 2000);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(basePrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="ai-visualizer-modal bg-[#080d16] border border-amber-500/30 text-slate-100 max-w-4xl p-0 overflow-hidden shadow-2xl rounded-2xl gap-0 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-white/10 bg-gradient-to-r from-amber-500/10 via-transparent to-blue-500/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
              <Sparkles size={20} />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-100 flex items-center gap-2 m-0">
                Нейросетевая реконструкция события
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  MIRA AI Generator
                </span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400 mt-0.5 flex items-center gap-3">
                <span className="flex items-center gap-1"><Calendar size={12} className="text-amber-400" /> {yearLabel}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><MapPin size={12} className="text-amber-400" /> {locationLabel}</span>
              </DialogDescription>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose(false)}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="bg-slate-900/60 rounded-xl p-4 border border-white/10 flex flex-col gap-2">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Info size={13} /> Событие для визуализации
            </span>
            <strong className="text-base font-semibold text-white">{event.title}</strong>
            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
              {event.description || event.fullText}
            </p>
          </div>

          {/* Controls: Style & Angle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Стиль исторической реконструкции
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STYLES.map((style) => {
                  const Icon = style.icon;
                  const active = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1 ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : 'border-white/10 bg-slate-900/40 text-slate-400 hover:border-white/20 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-medium text-xs">
                        <Icon size={14} className={active ? 'text-amber-400' : 'text-slate-500'} />
                        {style.name}
                      </div>
                      <span className="text-[10px] text-slate-400 line-clamp-1">{style.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Ракурс и композиция
              </label>
              <div className="flex flex-col gap-2">
                {ANGLES.map((angle) => {
                  const active = selectedAngle === angle.id;
                  return (
                    <button
                      key={angle.id}
                      type="button"
                      onClick={() => setSelectedAngle(angle.id)}
                      className={`px-3 py-2 rounded-lg border text-left text-xs transition-all flex items-center justify-between ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200 font-semibold'
                          : 'border-white/10 bg-slate-900/40 text-slate-400 hover:border-white/20 hover:text-slate-200'
                      }`}
                    >
                      <span>{angle.name}</span>
                      {active && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* AI Prompt Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu size={13} className="text-amber-400" /> Исторический нейро-промпт
              </label>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Скопировано!' : 'Копировать промпт'}
              </button>
            </div>
            <div className="p-3 bg-black/60 rounded-lg border border-white/10 text-xs text-slate-300 font-mono leading-relaxed select-all">
              {basePrompt}
            </div>
          </div>

          {/* Generator Preview / Progress Box */}
          <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black/80 aspect-video flex items-center justify-center shadow-inner">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center p-6 text-center max-w-sm space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 animate-spin">
                  <RefreshCw size={26} />
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-amber-300 h-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-300">
                    {generationStep === 1 && 'Анализ хронологических источников и референсов...'}
                    {generationStep === 2 && 'Синтез архитектуры и костюмов эпохи...'}
                    {generationStep === 3 && 'Финальный диффузионный рендеринг в 4K...'}
                  </p>
                  <span className="text-xs text-slate-400">Нейросеть генерирует историческую панораму</span>
                </div>
              </div>
            ) : hasResult ? (
              <div className="relative w-full h-full group">
                <img
                  src={previewImage}
                  alt={event.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md border border-amber-500/40 text-[10px] font-bold text-amber-300 flex items-center gap-1.5 shadow-lg">
                  <Sparkles size={11} /> MIRA AI RECONSTRUCTION · 4K
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
                  <span className="truncate max-w-[70%] font-medium drop-shadow-md">
                    {event.title} — {yearLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-white/10 backdrop-blur-sm text-[10px] text-slate-300">
                      Seed: #849204
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-2">
                <ImageIcon size={40} className="text-slate-600 mb-1" />
                <strong className="text-sm font-semibold text-slate-300">Готово к исторической реконструкции</strong>
                <p className="text-xs text-slate-500 max-w-xs">
                  Нажмите кнопку ниже, чтобы запустить нейросетевую модель синтеза визуального образа события.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 bg-slate-950 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <Info size={12} /> Заглушка прототипа MIRA AI Diffusion API
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Закрыть
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleStartGeneration}
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <Wand2 size={14} className={isGenerating ? 'animate-spin' : ''} />
              {hasResult ? 'Перегенерировать другой ракурс' : 'Сгенерировать событие (ИИ)'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
