import React, { useState, useEffect } from 'react';
import {
  X,
  Globe,
  Compass,
  Sparkles,
  Copy,
  Check,
  Loader2,
  Square,
  Circle,
  ExternalLink,
  BookOpen,
  Film,
  Camera
} from 'lucide-react';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { getIndigenousTribeById } from '../data/indigenousPeoplesData';
import {
  checkFreefieldStatus,
  generateHistoricalImage
} from '../services/freefieldService';
import './IndigenousTribeModal.css';

export default function IndigenousTribeModal({ tribe, onClose, selectedYear }) {
  const fullTribe = getIndigenousTribeById(tribe?.id) || tribe;
  const [copied, setCopied] = useState(false);
  const [freefieldLoading, setFreefieldLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [mediaTab, setMediaTab] = useState(fullTribe?.videoUrl ? 'video' : 'photo');
  const [freefieldStatusMsg, setFreefieldStatusMsg] = useState('');

  useEffect(() => {
    if (fullTribe?.videoUrl && !generatedImage) {
      setMediaTab('video');
    }
  }, [fullTribe?.id, fullTribe?.videoUrl, generatedImage]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!fullTribe) return null;

  const currentYearText = Number.isFinite(selectedYear)
    ? formatHistoricalYear(selectedYear)
    : '';

  const periodText = fullTribe.startYear != null && fullTribe.endYear != null
    ? `${formatHistoricalYear(fullTribe.startYear)} — ${formatHistoricalYear(fullTribe.endYear)}`
    : '';

  const cliCommand = `pnpm --prefix ~/freefield run app z-image --set prompt="${fullTribe.freefieldPrompt || fullTribe.name}" --set width=1536 --set height=1024 --set steps=16`;

  const handleCopyCli = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleGenerateInFreefield = async () => {
    setFreefieldLoading(true);
    setFreefieldStatusMsg('Проверка подключения к Freefield Studio (порт 3010)...');

    const status = await checkFreefieldStatus();
    if (!status.online) {
      setFreefieldStatusMsg(
        'Студия Freefield не запущена на порту 3010. В карточку уже встроены готовые фото- и HD-видеоматериалы. Для дополнительной генерации запустите Freefield AI Studio или скопируйте команду ниже.'
      );
      setFreefieldLoading(false);
      return;
    }

    try {
      setFreefieldStatusMsg('Генерация реконструкции во Freefield AI...');
      const result = await generateHistoricalImage(fullTribe.freefieldPrompt || fullTribe.name);
      if (result.success && result.imageUrl) {
        setGeneratedImage(result.imageUrl);
        setMediaTab('photo');
        setFreefieldStatusMsg('Изображение успешно сгенерировано студией Freefield!');
      } else {
        setFreefieldStatusMsg('Не удалось получить сгенерированное изображение.');
      }
    } catch (err) {
      setFreefieldStatusMsg(`Ошибка генерации: ${err.message}`);
    } finally {
      setFreefieldLoading(false);
    }
  };

  const isSquare = fullTribe.markerShape === 'square';

  return (
    <div className="indigenous-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="indigenous-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <header className="indigenous-modal__header">
          <div className="indigenous-modal__top-row">
            <div className="indigenous-modal__shape-badge">
              {isSquare ? (
                <>
                  <Square size={13} className="text-amber-400" />
                  <span>Племенной союз / Оседлое сообщество</span>
                </>
              ) : (
                <>
                  <Circle size={13} className="text-emerald-400" />
                  <span>Кочевой народ / Охотники-собиратели</span>
                </>
              )}
            </div>

            <button
              type="button"
              className="indigenous-modal__close-btn"
              onClick={onClose}
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>

          <h2 className="indigenous-modal__title">{fullTribe.name}</h2>
          {fullTribe.originalName && (
            <div className="indigenous-modal__endonym">{fullTribe.originalName}</div>
          )}

          <div className="indigenous-modal__tags-row">
            {fullTribe.continent && (
              <span className="indigenous-modal__tag">
                <Globe size={12} /> {fullTribe.continent}
              </span>
            )}
            {fullTribe.region && (
              <span className="indigenous-modal__tag">
                <Compass size={12} /> {fullTribe.region}
              </span>
            )}
            {periodText && (
              <span className="indigenous-modal__tag indigenous-modal__tag--period">
                {periodText}
              </span>
            )}
          </div>
        </header>

        {/* Content body */}
        <div className="indigenous-modal__content">
          {/* Metadata Grid */}
          <div className="indigenous-modal__meta-grid">
            {fullTribe.lifestyle && (
              <div className="indigenous-modal__meta-item">
                <span className="indigenous-modal__meta-label">Хозяйственный уклад</span>
                <span className="indigenous-modal__meta-val">{fullTribe.lifestyle}</span>
              </div>
            )}
            {fullTribe.languageFamily && (
              <div className="indigenous-modal__meta-item">
                <span className="indigenous-modal__meta-label">Языковая семья</span>
                <span className="indigenous-modal__meta-val">{fullTribe.languageFamily}</span>
              </div>
            )}
            {fullTribe.socialStructure && (
              <div className="indigenous-modal__meta-item">
                <span className="indigenous-modal__meta-label">Общественный строй</span>
                <span className="indigenous-modal__meta-val">{fullTribe.socialStructure}</span>
              </div>
            )}
            {currentYearText && (
              <div className="indigenous-modal__meta-item">
                <span className="indigenous-modal__meta-label">Срез на шкале времени</span>
                <span className="indigenous-modal__meta-val text-amber-300 font-semibold">
                  {currentYearText}
                </span>
              </div>
            )}
          </div>

          {/* Media Showcase: Photo or Cinematic Video */}
          {(generatedImage || fullTribe.imageUrl || fullTribe.videoUrl) && (
            <div className="indigenous-modal__media-container">
              {fullTribe.videoUrl && (
                <div className="indigenous-modal__media-switcher">
                  <button
                    type="button"
                    className={`indigenous-modal__media-tab ${mediaTab === 'video' ? 'is-active' : ''}`}
                    onClick={() => setMediaTab('video')}
                  >
                    <Film size={13} /> Кинематографическая видеохроника
                  </button>
                  <button
                    type="button"
                    className={`indigenous-modal__media-tab ${mediaTab === 'photo' ? 'is-active' : ''}`}
                    onClick={() => setMediaTab('photo')}
                  >
                    <Camera size={13} /> Фотоархив и экспонаты
                  </button>
                </div>
              )}

              <figure className="indigenous-modal__figure">
                {mediaTab === 'video' && fullTribe.videoUrl && !generatedImage ? (
                  <div className="indigenous-modal__video-wrapper">
                    <video
                      src={fullTribe.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      controls
                      className="indigenous-modal__video"
                    />
                    <div className="indigenous-modal__video-badge">
                      <span className="indigenous-modal__video-pulse" />
                      <span>HD Кинореконструкция · 24 fps</span>
                    </div>
                  </div>
                ) : (
                  <img
                    src={generatedImage || fullTribe.imageUrl}
                    alt={fullTribe.name}
                    className="indigenous-modal__image"
                    loading="lazy"
                  />
                )}
                <figcaption className="indigenous-modal__caption">
                  {generatedImage ? (
                    <span className="text-amber-300 font-medium">
                      ✨ Сгенерировано локальной студией Freefield AI
                    </span>
                  ) : (
                    <>
                      <span>{fullTribe.imageCaption || fullTribe.name}</span>
                      {fullTribe.imageAttribution && (
                        <span className="indigenous-modal__attribution">
                          ({fullTribe.imageAttribution})
                        </span>
                      )}
                    </>
                  )}
                </figcaption>
              </figure>
            </div>
          )}

          {/* Description */}
          <section className="indigenous-modal__section">
            <h4 className="indigenous-modal__section-heading">
              <BookOpen size={14} /> Этнографический очерк
            </h4>
            <p className="indigenous-modal__desc">{fullTribe.description}</p>
          </section>

          {/* Cultural Legacy */}
          {fullTribe.culturalLegacy && (
            <section className="indigenous-modal__section">
              <h4 className="indigenous-modal__section-heading">
                Культурное наследие и традиции
              </h4>
              <p className="indigenous-modal__desc">{fullTribe.culturalLegacy}</p>
            </section>
          )}

          {/* Freefield AI Studio Block */}
          <div className="indigenous-modal__freefield-box">
            <div className="indigenous-modal__freefield-header">
              <div className="indigenous-modal__freefield-title">
                <Sparkles size={16} className="text-amber-400" />
                <span>Реконструкция в AI-студии Freefield</span>
              </div>
            </div>

            <p className="indigenous-modal__freefield-note">
              Промпт для фотореалистичной визуализации облика народа в Freefield AI Studio:
            </p>

            <blockquote className="indigenous-modal__prompt-quote">
              {tribe.freefieldPrompt || tribe.name}
            </blockquote>

            <div className="indigenous-modal__freefield-actions">
              <button
                type="button"
                className="indigenous-modal__gen-btn"
                onClick={handleGenerateInFreefield}
                disabled={freefieldLoading}
              >
                {freefieldLoading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Генерация...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    <span>Сгенерировать в Freefield</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="indigenous-modal__cli-btn"
                onClick={handleCopyCli}
                title="Скопировать команду терминала"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span>{copied ? 'Скопировано!' : 'Команда для терминала'}</span>
              </button>
            </div>

            {freefieldStatusMsg && (
              <div className="indigenous-modal__status-note">
                {freefieldStatusMsg}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
