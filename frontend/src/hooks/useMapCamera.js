/**
 * Camera animation and style preservation hook for MapLibre GL JS
 */

function isValidLngLat(coords) {
  if (!coords) return false;
  if (Array.isArray(coords)) {
    return coords.length >= 2 && Number.isFinite(Number(coords[0])) && Number.isFinite(Number(coords[1]));
  }
  if (typeof coords === 'object') {
    const lng = Number(coords.lng ?? coords.longitude);
    const lat = Number(coords.lat ?? coords.latitude);
    return Number.isFinite(lng) && Number.isFinite(lat);
  }
  return false;
}

export function animateCamera(map, options = {}) {
  if (!map) return;
  const { duration = 1100, curve = 1.42, speed = 1.08, ...camera } = options || {};
  if (camera.center !== undefined && !isValidLngLat(camera.center)) {
    console.warn('[useMapCamera] animateCamera ignored call with invalid center coordinates:', camera.center);
    return;
  }
  if (camera.zoom !== undefined && !Number.isFinite(Number(camera.zoom))) {
    delete camera.zoom;
  }
  map.stop();
  const reduceMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) {
    map.jumpTo(camera);
    return;
  }
  map.flyTo({ ...camera, duration, curve, speed, essential: false });
}

export function setMapStylePreservingView(map, style, afterStyleLoad) {
  if (!map) return;
  map.stop();
  const center = map.getCenter();
  const camera = {
    center: [center.lng, center.lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  };

  map.once('style.load', () => {
    if (afterStyleLoad) afterStyleLoad();
    else map.jumpTo(camera);
  });
  map.setStyle(style, { diff: false });
}
