import React from 'react';
import { Award, Camera, Cloud, Flag, Landmark, Layers3, Map, Route, ScrollText, Share2, Sparkles, User, Users, X } from 'lucide-react';

const layers = [
  { id: 'events', label: 'События', icon: Flag },
  { id: 'cities', label: 'Исторические города', icon: Landmark },
  { id: 'russiaTerritories', label: 'Культуры и границы РФ', icon: Map },
  { id: 'russiaPersons', label: 'Исторические личности', icon: User },
  { id: 'russiaArtifacts', label: 'Артефакты и предметы', icon: Award },
  { id: 'indigenousTribes', label: 'Народы и племена континентов', icon: Users },
  { id: 'tradeRoutes', label: 'Исторические пути Евразии', icon: Route },
  { id: 'eurasiaArchive', label: 'Архивная карта Евразии', icon: ScrollText },
  { id: 'connections', label: 'Связи событий', icon: Share2 },
  { id: 'photos', label: 'Фотографии и артефакты', icon: Camera },
  { id: 'boundaries', label: 'Границы', icon: Map },
  { id: 'atmosphere', label: 'Атмосфера', icon: Cloud },
  { id: 'stars', label: 'Звёздное поле', icon: Sparkles },
];

const MapLayerDock = ({ values, onChange, isOpen = false, onToggle, onClose }) => {
  const activeCount = Object.values(values).filter(Boolean).length;
  if (!isOpen) return <button type="button" className="map-layer-compact-trigger" onClick={onToggle} aria-label="Открыть слои карты" aria-expanded="false"><Layers3 size={16} /><b>{activeCount}</b></button>;
  return (
  <section className="map-layer-dock" aria-label="Слои исторической карты">
    <div className="map-layer-dock-head">
      <span className="map-layer-dock-icon"><Layers3 size={13} /></span>
      <div><p className="panel-eyebrow">СЛОИ КАРТЫ</p><strong>Исторический обзор</strong></div>
      <button type="button" className="atlas-surface-close" onClick={onClose} aria-label="Свернуть слои"><X size={14} /></button>
    </div>
    <div className="map-layer-list">
      {layers.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" className={`map-layer-button ${values[id] ? 'is-active' : ''}`} aria-pressed={values[id]} onClick={() => onChange(id)}>
          <Icon size={13} />
          <span>{label}</span>
          <i className="map-layer-switch" aria-hidden="true" />
        </button>
      ))}
    </div>
    <p className="map-layer-foot">Данные синхронизированы с выбранным годом</p>
  </section>
  );
};

export default MapLayerDock;
