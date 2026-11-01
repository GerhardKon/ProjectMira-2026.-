import { getEventMedia } from './historicalMediaRegistry';

/**
 * Transforms an array of historical events into a MapLibre GeoJSON FeatureCollection.
 * Handles coordinate micro-displacement for co-located events (e.g. events in the same city)
 * so that both markers are clearly visible and independently hoverable on the 3D globe.
 */
export function eventFeatureCollection(events) {
  const eventLookup = new Map();
  const coordCounts = new Map();
  const features = (events || []).flatMap((event) => {
    let longitude = Number(event.longitude);
    let latitude = Number(event.latitude);
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || !Number.isFinite(event.year)) return [];
    const id = String(event.id);
    eventLookup.set(id, event);
    const media = getEventMedia(event);
    const imageUrl = event.imageUrl || event.image || media?.imageUrl || '';
    const imageCaption = event.imageCaption || media?.imageCaption || event.title || '';
    const hasImage = Boolean(imageUrl);

    // If multiple events share identical coordinates (e.g., same city center),
    // displace slightly so all circular markers are distinct, visible, and independently hoverable!
    const key = `${longitude.toFixed(2)},${latitude.toFixed(2)}`;
    const count = coordCounts.get(key) || 0;
    coordCounts.set(key, count + 1);
    if (count > 0) {
      const angle = count * 2.39996; // Golden angle spiral
      const radius = 0.08 * Math.sqrt(count); // ~8-10 km offset
      longitude += radius * Math.cos(angle);
      latitude += radius * Math.sin(angle);
    }

    return [{
      type: 'Feature',
      id,
      properties: {
        eventId: id,
        title: String(event.title || 'Историческое событие'),
        year: Number(event.year),
        hasImage,
        imageUrl,
        imageCaption,
        locationName: String(event.mapAnchorLocationName || event.locationName || ''),
      },
      geometry: { type: 'Point', coordinates: [longitude, latitude] },
    }];
  });
  return { data: { type: 'FeatureCollection', features }, eventLookup };
}

/**
 * Creates high-contrast circular canvas icons for MapLibre 3D Globe symbol rendering.
 * Symbol layers render reliably on the 3D globe across all zooms, whereas circle layers
 * are clipped in MapLibre globe projection.
 */
export function createMarkerIcon(primaryColor, glowColor, strokeColor = '#071018') {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const size = 64; // 64x64 at pixelRatio: 2 = 32x32 CSS pixels
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) {
    return {
      width: 1,
      height: 1,
      data: new Uint8Array([255, 255, 255, 255]),
    };
  }

  const center = size / 2;

  // 1. Soft radiant aura / glow
  const glow = ctx.createRadialGradient(center, center, 4, center, center, 28);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(0.5, glowColor.replace(/[\d.]+\)$/, '0.25)'));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(center, center, 28, 0, Math.PI * 2);
  ctx.fill();

  // 2. High-contrast dark outer rim (ensures visibility over oceans, desert, ice caps)
  ctx.beginPath();
  ctx.arc(center, center, 14, 0, Math.PI * 2);
  ctx.fillStyle = strokeColor;
  ctx.fill();

  // 3. Colored body circle (amber or cyan)
  ctx.beginPath();
  ctx.arc(center, center, 11, 0, Math.PI * 2);
  ctx.fillStyle = primaryColor;
  ctx.fill();

  // 4. White core pinpoint
  ctx.beginPath();
  ctx.arc(center, center, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  const imgData = ctx.getImageData(0, 0, size, size);
  return {
    width: size,
    height: size,
    data: imgData.data,
  };
}

/**
 * Creates a glowing circular badge icon for clustered events on the 3D globe.
 * Includes radiant cyan aura, dark contrasting outer border, and sleek glassmorphic circle.
 */
export function createClusterBadgeIcon() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const size = 64; // 64x64 at pixelRatio: 2 = 32x32 CSS pixels
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) {
    return {
      width: 1,
      height: 1,
      data: new Uint8Array([255, 255, 255, 255]),
    };
  }

  const center = size / 2;

  // 1. Radiant outer glow
  const glow = ctx.createRadialGradient(center, center, 6, center, center, 31);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
  glow.addColorStop(0.5, 'rgba(14, 165, 233, 0.35)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(center, center, 31, 0, Math.PI * 2);
  ctx.fill();

  // 2. High-contrast dark outer rim
  ctx.beginPath();
  ctx.arc(center, center, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#071018';
  ctx.fill();

  // 3. Deep cyan/blue glassmorphism core body
  const bodyGrad = ctx.createRadialGradient(center - 3, center - 3, 2, center, center, 15);
  bodyGrad.addColorStop(0, '#0284c7');
  bodyGrad.addColorStop(0.7, '#0369a1');
  bodyGrad.addColorStop(1, '#075985');
  ctx.beginPath();
  ctx.arc(center, center, 14.5, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // 4. Sleek highlight ring (glassmorphism edge)
  ctx.beginPath();
  ctx.arc(center, center, 14.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const imgData = ctx.getImageData(0, 0, size, size);
  return {
    width: size,
    height: size,
    data: imgData.data,
  };
}

/**
 * Creates an elegant golden diamond beacon icon for historical cities / ancient capitals.
 * Visually distinct from round event markers so cities and events are recognized immediately.
 */
export function createCityBeaconIcon() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const size = 64; // 64x64 at pixelRatio: 2 = 32x32 CSS pixels
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) {
    return {
      width: 1,
      height: 1,
      data: new Uint8Array([255, 255, 255, 255]),
    };
  }

  const center = size / 2;

  // 1. Radiant golden aura
  const glow = ctx.createRadialGradient(center, center, 4, center, center, 28);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.7)');
  glow.addColorStop(0.5, 'rgba(217, 119, 6, 0.3)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(center, center, 28, 0, Math.PI * 2);
  ctx.fill();

  // 2. High-contrast dark outline diamond
  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(Math.PI / 4); // 45-degree rotation for diamond shape
  const diamondHalf = 13;
  ctx.fillStyle = '#071018';
  ctx.beginPath();
  ctx.rect(-diamondHalf - 2, -diamondHalf - 2, (diamondHalf + 2) * 2, (diamondHalf + 2) * 2);
  ctx.fill();

  // 3. Golden body diamond
  const grad = ctx.createLinearGradient(-diamondHalf, -diamondHalf, diamondHalf, diamondHalf);
  grad.addColorStop(0, '#fef08a'); // Bright gold
  grad.addColorStop(0.5, '#f59e0b'); // Amber
  grad.addColorStop(1, '#b45309'); // Deep bronze gold
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.rect(-diamondHalf, -diamondHalf, diamondHalf * 2, diamondHalf * 2);
  ctx.fill();

  // 4. White central pinpoint
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, size, size);
  return {
    width: size,
    height: size,
    data: imgData.data,
  };
}

/**
 * Creates an exquisite glowing portal / linked node icon for historical connection endpoints.
 * Distinctive dual-ring design with golden radiant halo, dark contrasting rim,
 * and high-contrast glowing core representing inter-epoch connectivity across the globe.
 */
export function createLinkedEndpointIcon() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const size = 64; // 64x64 at pixelRatio: 2 = 32x32 CSS pixels
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) {
    return {
      width: 1,
      height: 1,
      data: new Uint8Array([255, 255, 255, 255]),
    };
  }

  const center = size / 2;

  // 1. Soft radiant cosmic glow
  const glow = ctx.createRadialGradient(center, center, 4, center, center, 30);
  glow.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
  glow.addColorStop(0.45, 'rgba(217, 119, 6, 0.40)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(center, center, 30, 0, Math.PI * 2);
  ctx.fill();

  // 2. High-contrast dark outer rim
  ctx.beginPath();
  ctx.arc(center, center, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#071018';
  ctx.fill();

  // 3. Glowing amber orbital ring
  ctx.beginPath();
  ctx.arc(center, center, 13, 0, Math.PI * 2);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // 4. Deep contrast inner disc
  ctx.beginPath();
  ctx.arc(center, center, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // 5. White-hot pinpoint core
  const coreGrad = ctx.createRadialGradient(center, center, 1, center, center, 5.5);
  coreGrad.addColorStop(0, '#ffffff');
  coreGrad.addColorStop(0.6, '#fef08a');
  coreGrad.addColorStop(1, '#f59e0b');
  ctx.beginPath();
  ctx.arc(center, center, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = coreGrad;
  ctx.fill();

  const imgData = ctx.getImageData(0, 0, size, size);
  return {
    width: size,
    height: size,
    data: imgData.data,
  };
}

/**
 * Registers custom high-res glowing circle markers on the MapLibre map instance.
 */
export function ensureEventMarkerImages(map) {
  if (!map || typeof map.addImage !== 'function' || typeof map.hasImage !== 'function') return;
  try {
    if (!map.hasImage('mira-marker-amber')) {
      const amberIcon = createMarkerIcon('#f59e0b', 'rgba(245, 158, 11, 0.55)');
      if (amberIcon) map.addImage('mira-marker-amber', amberIcon, { pixelRatio: 2 });
    }
    if (!map.hasImage('mira-marker-cyan')) {
      const cyanIcon = createMarkerIcon('#06b6d4', 'rgba(6, 182, 212, 0.50)');
      if (cyanIcon) map.addImage('mira-marker-cyan', cyanIcon, { pixelRatio: 2 });
    }
    if (!map.hasImage('mira-marker-linked')) {
      const linkedIcon = createLinkedEndpointIcon();
      if (linkedIcon) map.addImage('mira-marker-linked', linkedIcon, { pixelRatio: 2 });
    }
    if (!map.hasImage('mira-cluster-badge')) {
      const clusterBadgeIcon = createClusterBadgeIcon();
      if (clusterBadgeIcon) map.addImage('mira-cluster-badge', clusterBadgeIcon, { pixelRatio: 2 });
    }
    if (!map.hasImage('mira-city-beacon')) {
      const cityBeaconIcon = createCityBeaconIcon();
      if (cityBeaconIcon) map.addImage('mira-city-beacon', cityBeaconIcon, { pixelRatio: 2 });
    }
  } catch (error) {
    // Graceful handling of image registration in test or edge environments
  }
}


