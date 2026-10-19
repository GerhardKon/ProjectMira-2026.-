import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { formatHistoricalYear } from '../data/timelinePeriods';

const INDEX_URL = '/data/boundaries/index.json';
const filePromises = new Map();
const jsonCache = new Map();
const MAX_CACHED_SHARDS = 2;
const SHARD_REQUEST_DELAY_MS = 70;
const BOUNDARY_TRANSITION_SPEED = 12;
const GEOMETRY_CACHE_GRACE_MS = 650;

async function fetchJson(url) {
  if (jsonCache.has(url)) {
    const cached = jsonCache.get(url);
    jsonCache.delete(url);
    jsonCache.set(url, cached);
    return cached;
  }
  let request = filePromises.get(url);
  if (!request) {
    request = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Не удалось загрузить картографический файл (${response.status})`);
      if (!url.endsWith('.geojson.gz')) return response.json();
      if (typeof DecompressionStream === 'undefined') throw new Error('Браузер не поддерживает распаковку сжатых геоданных');
      const compressed = await response.arrayBuffer();
      const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
      return JSON.parse(await new Response(stream).text());
    })();
    filePromises.set(url, request);
  }
  try {
    const data = await request;
    jsonCache.delete(url);
    jsonCache.set(url, data);
    const shardKeys = Array.from(jsonCache.keys()).filter((key) => key !== INDEX_URL);
    while (shardKeys.length > MAX_CACHED_SHARDS) jsonCache.delete(shardKeys.shift());
    return data;
  } finally {
    if (filePromises.get(url) === request) filePromises.delete(url);
  }
}

function coordinatesToVector([longitude, latitude], radius) {
  const phi = (90 - latitude) * Math.PI / 180;
  const theta = (longitude + 180) * Math.PI / 180;
  return [-(radius * Math.sin(phi) * Math.cos(theta)), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta)];
}

function ringsForGeometry(geometry) {
  if (!geometry) return [];
  if (geometry.type === 'Polygon') return geometry.coordinates || [];
  if (geometry.type === 'MultiPolygon') return (geometry.coordinates || []).flat();
  if (geometry.type === 'LineString') return [geometry.coordinates || []];
  if (geometry.type === 'MultiLineString') return geometry.coordinates || [];
  if (geometry.type === 'GeometryCollection') return (geometry.geometries || []).flatMap(ringsForGeometry);
  return [];
}

function makeFeatureGeometry(feature, radius = 2.032) {
  const vertices = [];
  for (const ring of ringsForGeometry(feature.geometry)) {
    if (!Array.isArray(ring) || ring.length < 2) continue;
    for (let index = 0; index < ring.length - 1; index += 1) {
      vertices.push(...coordinatesToVector(ring[index], radius), ...coordinatesToVector(ring[index + 1], radius));
    }
  }
  if (!vertices.length) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

function featureAnchor(feature, radius = 2.045) {
  const coordinates = ringsForGeometry(feature.geometry).flat().filter((point) => Array.isArray(point) && point.length >= 2);
  if (!coordinates.length) return [0, radius, 0];
  const [longitude, latitude] = coordinates.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]).map((value) => value / coordinates.length);
  return coordinatesToVector([longitude, latitude], radius);
}

const RUSSIAN_POLITY_NAMES = Object.freeze({
  'russian federation': 'Россия',
  'russian empire': 'Российская империя',
  'soviet union': 'СССР',
  'union of soviet socialist republics': 'СССР',
  ussr: 'СССР',
  'united states of america': 'США',
  'united states': 'США',
  'people\'s republic of china': 'Китай',
  china: 'Китай',
  'republic of china': 'Китайская Республика',
  'united kingdom': 'Великобритания',
  'united kingdom of great britain and northern ireland': 'Великобритания',
  'british empire': 'Британская империя',
  france: 'Франция',
  'french republic': 'Франция',
  germany: 'Германия',
  'federal republic of germany': 'Германия',
  'german empire': 'Германская империя',
  'german democratic republic': 'ГДР',
  japan: 'Япония',
  'empire of japan': 'Японская империя',
  'japanese empire': 'Японская империя',
  india: 'Индия',
  'republic of india': 'Индия',
  'british raj': 'Британская Индия',
  'ottoman empire': 'Османская империя',
  'byzantine empire': 'Византийская империя',
  'eastern roman empire': 'Византийская империя',
  'roman empire': 'Римская империя',
  'achaemenid empire': 'Держава Ахеменидов',
  'sasanian empire': 'Держава Сасанидов',
  'persian empire': 'Персидская держава',
  'mongol empire': 'Монгольская империя',
  'mughal empire': 'Империя Великих Моголов',
  'mali empire': 'Империя Мали',
  'songhai empire': 'Империя Сонгай',
  'kingdom of kush': 'Кушское царство',
  'kingdom of aksum': 'Аксумское царство',
  'aksumite empire': 'Аксумское царство',
  'great zimbabwe': 'Великое Зимбабве',
  'aztec empire': 'Ацтекская империя',
  'mexica empire': 'Ацтекская империя',
  'inca empire': 'Империя инков',
  'ancient egypt': 'Древний Египет',
  egypt: 'Египет',
  spain: 'Испания',
  'kingdom of spain': 'Испания',
  portugal: 'Португалия',
  turkey: 'Турция',
  'republic of türkiye': 'Турция',
  iran: 'Иран',
  iraq: 'Ирак',
  'saudi arabia': 'Саудовская Аравия',
  'south africa': 'ЮАР',
  'republic of south africa': 'ЮАР',
  'democratic republic of the congo': 'ДР Конго',
  brazil: 'Бразилия',
  mexico: 'Мексика',
  canada: 'Канада',
  australia: 'Австралия',
  'new zealand': 'Новая Зеландия',
  italy: 'Италия',
  poland: 'Польша',
  ukraine: 'Украина',
  'south korea': 'Южная Корея',
  'republic of korea': 'Южная Корея',
  'north korea': 'Северная Корея',
  'democratic people\'s republic of korea': 'Северная Корея',
});

function normalizePolityLabel(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[’']/g, '')
    .toLocaleLowerCase('en')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

let countryNameTranslations = null;

function getCountryNameTranslations() {
  if (countryNameTranslations) return countryNameTranslations;
  if (typeof Intl === 'undefined' || typeof Intl.DisplayNames !== 'function') return null;

  const englishNames = new Intl.DisplayNames(['en'], { type: 'region' });
  const russianNames = new Intl.DisplayNames(['ru'], { type: 'region' });
  const translations = new Map();
  for (let first = 65; first <= 90; first += 1) {
    for (let second = 65; second <= 90; second += 1) {
      const code = String.fromCharCode(first, second);
      const englishName = englishNames.of(code);
      const russianName = russianNames.of(code);
      if (englishName && englishName.toUpperCase() !== code && russianName && russianName.toUpperCase() !== code) {
        translations.set(normalizePolityLabel(englishName), russianName);
      }
    }
  }
  countryNameTranslations = translations;
  return translations;
}

function featureName(feature, year = Number(feature.properties?.FromYear)) {
  const rawName = feature.properties?.Name || feature.properties?.Components || feature.properties?.Wikipedia || 'Историческое политическое образование';
  const name = String(rawName).replace(/^\(|\)$/g, '').trim();
  const normalizedName = name.toLocaleLowerCase('en');
  if (normalizedName === 'republic of china' && Number(year) >= 1950) return 'Китайская Республика (Тайвань)';
  if (RUSSIAN_POLITY_NAMES[normalizedName]) return RUSSIAN_POLITY_NAMES[normalizedName];
  if (Number(year) >= 1950) {
    const localizedCountryName = getCountryNameTranslations()?.get(normalizePolityLabel(name));
    if (localizedCountryName) return localizedCountryName;
  }

  const countryCode = String(feature.properties?.SeshatID || '').split('_')[0].toUpperCase();
  if (Number(year) >= 1950 && /^[A-Z]{2}$/.test(countryCode) && typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    try {
      const localizedName = new Intl.DisplayNames(['ru'], { type: 'region' }).of(countryCode);
      if (localizedName && localizedName.toUpperCase() !== countryCode) return localizedName;
    } catch {}
  }
  return name;
}

function featureColor(feature) {
  const name = String(feature.properties?.SeshatID || feature.properties?.Name || featureName(feature)).toLowerCase();
  let hash = 2166136261;
  for (let index = 0; index < name.length; index += 1) {
    hash ^= name.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const value = hash >>> 0;
  const hue = (value % 360) / 360;
  const saturation = 0.74 + ((value >>> 9) % 12) / 100;
  const lightness = 0.52 + ((value >>> 19) % 10) / 100;
  return `#${new THREE.Color().setHSL(hue, saturation, lightness).getHexString()}`;
}

function activeFeaturesFor(collection, year) {
  return (collection?.features || []).filter((feature) => {
    const fromYear = Number(feature.properties?.FromYear);
    const toYear = Number(feature.properties?.ToYear);
    return Number.isFinite(fromYear) && Number.isFinite(toYear) && fromYear <= year && year <= toYear;
  });
}

function intervalOpacity(feature, year) {
  const fromYear = Number(feature.properties?.FromYear);
  const toYear = Number(feature.properties?.ToYear);
  const span = toYear - fromYear + 1;
  if (!Number.isFinite(span) || span <= 1) return 1;
  const fadeLength = Math.min(3, Math.max(1, Math.round(span * 0.05)));
  const fadeIn = Math.min(1, (year - fromYear + 1) / fadeLength);
  const fadeOut = Math.min(1, (toYear - year + 1) / fadeLength);
  return Math.max(0.18, Math.min(fadeIn, fadeOut));
}

function coverageMessage({ indexData, selectedWindow, loaded, activeCount, loadError, year }) {
  if (loadError) return 'Исторический слой границ не загрузился; неподтверждённая или современная карта вместо него не показана.';
  if (!indexData) return 'Загружаются датированные исторические границы; при отсутствии покрытия карта не подставляет современные контуры.';
  if (!selectedWindow) return `Нет данных Cliopatria для ${formatHistoricalYear(year)}. Исходное покрытие: 3400 год до н. э. — 2024 год н. э.; современные границы не подставляются.`;
  if (!loaded) return `Загружается исторический временной слой для ${formatHistoricalYear(year)}; предыдущие датированные контуры временно остаются видимыми.`;
  if (activeCount === 0) return `В исходном наборе нет полигона, действующего на ${formatHistoricalYear(year)}; карту не дополняем догадками.`;
  return `${activeCount} политических геометрий по данным Cliopatria ${indexData.source?.version || ''} для ${formatHistoricalYear(year)}. Исторические контуры приблизительны; неопределённость и споры о границах в исходном наборе отдельно не кодируются.`;
}

const AnimatedBoundary = ({ feature, index, geometry, color, selectedWindow, year, hoveredFeature, setHoveredFeature, initialOpacity = 0, targetOpacity, isFadingOut, onFadeOutComplete }) => {
  const materialRef = useRef();
  const initialOpacityRef = useRef(initialOpacity);
  const opacityRef = useRef(initialOpacity);
  const completedRef = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const isHovered = !isFadingOut && hoveredFeature?.feature === feature;
  const anchor = isHovered ? (hoveredFeature.point || featureAnchor(feature)) : null;
  const name = featureName(feature, year);
  const displayOpacity = isHovered ? Math.min(1, targetOpacity + 0.18) : targetOpacity;

  useLayoutEffect(() => {
    opacityRef.current = initialOpacityRef.current;
    if (materialRef.current) materialRef.current.opacity = initialOpacityRef.current;
    invalidate();
  }, [invalidate]);

  useEffect(() => {
    completedRef.current = false;
  }, [targetOpacity, isFadingOut]);

  useFrame((_, delta) => {
    const material = materialRef.current;
    if (!material) return;
    const nextOpacity = THREE.MathUtils.damp(opacityRef.current, displayOpacity, BOUNDARY_TRANSITION_SPEED, delta);
    opacityRef.current = nextOpacity;
    material.opacity = nextOpacity;
    if (Math.abs(displayOpacity - nextOpacity) > 0.008) {
      invalidate();
      return;
    }
    material.opacity = displayOpacity;
    opacityRef.current = displayOpacity;
    if (isFadingOut && !completedRef.current) {
      completedRef.current = true;
      onFadeOutComplete(feature);
    }
  });

  return (
    <group>
      <lineSegments
        geometry={geometry}
        frustumCulled={false}
        renderOrder={4}
        onPointerOver={isFadingOut ? undefined : (event) => { event.stopPropagation(); setHoveredFeature({ feature, point: event.point.clone().multiplyScalar(1.025).toArray() }); document.body.style.cursor = 'help'; }}
        onPointerOut={isFadingOut ? undefined : () => { setHoveredFeature((current) => current?.feature === feature ? null : current); document.body.style.cursor = ''; }}
      >
        <lineBasicMaterial ref={materialRef} color={isHovered ? '#fff1c8' : color} transparent opacity={0} depthTest depthWrite={false} toneMapped={false} />
      </lineSegments>
      {isHovered && (
        <Html position={anchor} center occlude zIndexRange={[22, 0]} style={{ pointerEvents: 'none' }}>
          <span className="boundary-hover-label">
            <span className="boundary-hover-title"><i style={{ backgroundColor: color }} /><strong>{name}</strong></span>
            <small>Страна / историческое образование · {formatHistoricalYear(year)}</small>
          </span>
        </Html>
      )}
    </group>
  );
};

const HistoricalBoundaryLayer = ({ selectedYear, onCoverageChange }) => {
  const [indexData, setIndexData] = useState(null);
  const [loadedShard, setLoadedShard] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [fadingOutFeatures, setFadingOutFeatures] = useState([]);
  const previousActiveFeatures = useRef([]);
  const previousCollection = useRef(null);
  const previousWindow = useRef(null);
  const year = Math.trunc(Number(selectedYear));

  useEffect(() => () => { document.body.style.cursor = ''; }, []);

  useEffect(() => {
    let alive = true;
    fetchJson(INDEX_URL).then((data) => alive && setIndexData(data)).catch(() => alive && setLoadError(true));
    return () => { alive = false; };
  }, []);

  const selectedWindow = useMemo(() => indexData?.windows?.find((window) => year >= window.validFrom && year <= window.validTo) || null, [indexData, year]);

  useEffect(() => {
    let alive = true;
    if (!selectedWindow?.file) {
      setLoadedShard(null);
      setLoadError(false);
      return () => { alive = false; };
    }
    setLoadError(false);
    const file = `/data/boundaries/${selectedWindow.file}`;
    const requestTimer = window.setTimeout(() => {
      fetchJson(file).then((data) => alive && setLoadedShard({ file, data, year, window: selectedWindow })).catch(() => {
        if (alive) { setLoadedShard(null); setLoadError(true); }
      });
    }, SHARD_REQUEST_DELAY_MS);
    return () => {
      alive = false;
      window.clearTimeout(requestTimer);
    };
  }, [selectedWindow?.file]);

  const loadedFile = selectedWindow?.file ? `/data/boundaries/${selectedWindow.file}` : null;
  const collection = loadedShard?.data || null;
  const isLoadedForSelectedYear = loadedShard?.file === loadedFile;
  const renderYear = isLoadedForSelectedYear ? year : (loadedShard?.year ?? year);
  const renderWindow = isLoadedForSelectedYear ? selectedWindow : (loadedShard?.window || selectedWindow);
  const confidenceOpacity = renderWindow?.confidence === 'approximate' ? 0.7 : 0.82;
  const activeFeatures = useMemo(() => activeFeaturesFor(collection, renderYear), [collection, renderYear]);
  const geometryCache = useMemo(() => new Map(), [collection]);
  const renderFeatures = useMemo(() => activeFeatures.map((feature, index) => {
    if (!geometryCache.has(feature)) {
      const geometry = makeFeatureGeometry(feature);
      geometryCache.set(feature, geometry ? { geometry, color: featureColor(feature) } : null);
    }
    const prepared = geometryCache.get(feature);
    return prepared ? { feature, index, ...prepared, year: renderYear, targetOpacity: confidenceOpacity * intervalOpacity(feature, renderYear) } : null;
  }).filter(Boolean), [activeFeatures, confidenceOpacity, geometryCache, renderYear]);
  const message = coverageMessage({ indexData, selectedWindow, loaded: isLoadedForSelectedYear, activeCount: isLoadedForSelectedYear ? activeFeatures.length : 0, loadError, year });

  const onFadeOutComplete = useCallback((feature) => {
    setFadingOutFeatures((current) => current.filter((entry) => entry.feature !== feature));
  }, []);

  useEffect(() => {
    const currentFeatures = new Set(renderFeatures.map((entry) => entry.feature));
    const collectionChanged = previousCollection.current !== collection;
    const outgoing = collectionChanged && previousCollection.current
      ? previousActiveFeatures.current
      : previousActiveFeatures.current.filter((entry) => !currentFeatures.has(entry.feature));
    const outgoingWithWindow = outgoing.map((entry) => ({ ...entry, window: previousWindow.current || renderWindow }));
    previousCollection.current = collection;
    previousActiveFeatures.current = renderFeatures;
    previousWindow.current = renderWindow;

    setFadingOutFeatures((existing) => {
      const nextByFeature = new Map();
      existing.forEach((entry) => { if (!currentFeatures.has(entry.feature)) nextByFeature.set(entry.feature, entry); });
      outgoingWithWindow.forEach((entry) => nextByFeature.set(entry.feature, entry));
      const next = Array.from(nextByFeature.values());
      if (next.length === existing.length && next.every((entry, index) => entry.feature === existing[index].feature)) return existing;
      return next;
    });
  }, [collection, renderFeatures, renderWindow]);

  useEffect(() => {
    if (onCoverageChange) onCoverageChange(message);
  }, [message, onCoverageChange]);

  useEffect(() => () => {
    const retiredCache = geometryCache;
    window.setTimeout(() => {
      retiredCache.forEach((prepared) => prepared?.geometry.dispose());
      retiredCache.clear();
    }, GEOMETRY_CACHE_GRACE_MS);
  }, [geometryCache]);

  if (!selectedWindow) return null;

  const activeFeatureSet = new Set(renderFeatures.map((entry) => entry.feature));

  return (
    <group name="historical-boundaries">
      {renderFeatures.map(({ feature, index, geometry, color, year: featureYear, targetOpacity }) => (
        <AnimatedBoundary
          key={`${renderWindow?.id || 'current'}-${feature.properties?.SeshatID || featureName(feature)}-${index}`}
          feature={feature}
          index={index}
          geometry={geometry}
          color={color}
          selectedWindow={renderWindow}
          year={featureYear}
          hoveredFeature={hoveredFeature}
          setHoveredFeature={setHoveredFeature}
          targetOpacity={targetOpacity}
          isFadingOut={false}
          onFadeOutComplete={onFadeOutComplete}
        />
      ))}
      {fadingOutFeatures.filter((entry) => !activeFeatureSet.has(entry.feature)).map(({ feature, index, geometry, color, year: featureYear, targetOpacity: initialOpacity, window: featureWindow }) => (
        <AnimatedBoundary
          key={`out-${featureWindow?.id || 'previous'}-${index}`}
          feature={feature}
          index={index}
          geometry={geometry}
          color={color}
          selectedWindow={featureWindow || renderWindow}
          year={featureYear}
          hoveredFeature={hoveredFeature}
          setHoveredFeature={setHoveredFeature}
          initialOpacity={initialOpacity}
          targetOpacity={0}
          isFadingOut
          onFadeOutComplete={onFadeOutComplete}
        />
      ))}
    </group>
  );
};

export default HistoricalBoundaryLayer;
