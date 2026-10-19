/**
 * Camera animation and style preservation hook for MapLibre GL JS
 */

export function animateCamera(map, options = {}) {
  if (!map) return;
  map.stop();
  const { duration = 1100, curve = 1.42, speed = 1.08, ...camera } = options;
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
