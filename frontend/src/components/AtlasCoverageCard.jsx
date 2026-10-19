import React, { useMemo } from 'react';
import { Layers3, MapPinned, Sparkles } from 'lucide-react';
import { historicalCategories } from '../data/historicalTaxonomy';

const regionOrder = ['Европа', 'Азия', 'Африка', 'Северная Америка', 'Южная Америка', 'Океания'];

function classifyRegion(event) {
  if (event.region) return event.region;
  const { latitude: lat, longitude: lon } = event;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return 'Другой регион';
  if (lon >= -18 && lon <= 52 && lat >= -35 && lat <= 37) return 'Африка';
  if (lon >= 110 && lat <= 0) return 'Океания';
  if (lon >= -82 && lon <= -34 && lat < 15) return 'Южная Америка';
  if (lon >= -170 && lon <= -45 && lat >= 15) return 'Северная Америка';
  if (lon >= -12 && lon < 45 && lat >= 35) return 'Европа';
  if (lon >= 40 || lon < -170) return 'Азия';
  return 'Другой регион';
}

const AtlasCoverageCard = ({ events = [], mapEvents = [] }) => {
  const regionCounts = useMemo(() => {
    const counts = Object.fromEntries(regionOrder.map((region) => [region, 0]));
    events.forEach((event) => {
      const region = classifyRegion(event);
      if (counts[region] !== undefined) counts[region] += 1;
    });
    return counts;
  }, [events]);

  const maxCount = Math.max(...Object.values(regionCounts), 1);
  const topicCount = new Set(events.flatMap((event) => event.categories || event.category || event.type || [])).size || historicalCategories.length - 1;

  return (
    <aside className="atlas-coverage-card" aria-label="Покрытие исторического атласа">
      <div className="coverage-card-head">
        <div>
          <p className="panel-eyebrow">СНИМОК КАТАЛОГА</p>
          <h2>Покрытие атласа</h2>
        </div>
        <span className="coverage-card-live"><span /> {mapEvents.length} на карте</span>
      </div>
      <div className="coverage-card-stats">
        <div><strong>{events.length}</strong><span>событий</span></div>
        <div><strong>{topicCount}</strong><span>тем</span></div>
        <div><strong>8</strong><span>периодов</span></div>
      </div>
      <div className="coverage-map-label"><MapPinned size={13} /> Распределение записей по регионам</div>
      <div className="coverage-region-list">
        {regionOrder.slice(0, 5).map((region, index) => (
          <div className="coverage-region" key={region}>
            <span>{region}</span>
            <div className="coverage-region-track"><i style={{ width: `${Math.max(8, (regionCounts[region] / maxCount) * 100)}%`, opacity: 0.52 + index * 0.08 }} /></div>
            <b>{regionCounts[region]}</b>
          </div>
        ))}
      </div>
      <div className="coverage-card-foot"><Layers3 size={12} /> География · источники · хронология</div>
      <div className="coverage-card-mark"><Sparkles size={13} /></div>
    </aside>
  );
};

export default AtlasCoverageCard;
