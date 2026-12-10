import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, ScaleControl, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowLeft, BookOpen, BrainCircuit, CalendarClock, Clock3, Compass, GraduationCap, Info, Layers3, MapPinned, RotateCcw, Route, ScrollText, Sparkles, X } from 'lucide-react';
import Timeline from './Timeline';
import PolityDetailsSheet from './PolityDetailsSheet';
import { useAtlasStore } from '../store/useAtlasStore';
import { formatHistoricalYear } from '../data/timelinePeriods';
import { createOHMYearFilter, isFeatureActiveInHistoricalYear } from '../data/temporalDateMath';
import { getRegionalHistoryHint, isGreenlandCoordinate } from '../data/regionalHistoryHints';
import { continentLabelsFeatureCollection } from '../data/continentalGeographyData';
import { getEventMedia } from '../data/historicalMediaRegistry';
import { buildEventConnectionsGeoJson, buildConnectionEndpointsGeoJson } from '../data/eventGeodesicArcs';
import { getHistoricalConnectionNarrative } from '../data/eventConnectionNarratives';
import { eventFeatureCollection, ensureEventMarkerImages } from '../data/eventMarkers';
import { getCitiesFeatureCollection, getCityById } from '../data/historicalCitiesData';
import { getHistoricalTerritoriesFeatureCollection } from '../data/historicalTerritoriesData';
import { resolveCountryFromCoordinates, isImperialColonialHolding } from '../data/spatialCountryClassifier';
import { getEpochCartographyConfig, classifyMapLayer, getLayerVisibilityForYear } from '../data/epochCartographyStyles';
import { buildRussianTextFieldExpression, isRussianLabelExpression, localizeMapName, supportsCyrillicFontStack } from '../data/mapLabelLocalization';
import { buildHistoricalRoutesGeoJson, getClosestArchivalMapForYear } from '../data/eurasiaHistoricalCartography';
import { getSupplementalPolitiesForYear } from '../data/supplementalHistoricalPolities';
import { buildIndigenousPeoplesGeoJson, getIndigenousTribeById } from '../data/indigenousPeoplesData';
import {
  RUSSIA_ALL_TERRITORIES,
  RUSSIA_PERSONS,
  RUSSIA_ARTIFACTS,
  buildTerritoriesGeoJson,
  buildPersonsGeoJson,
  buildArtifactsGeoJson,
} from '../data/russia';
import { BOUNDARY_INDEX_URL, boundaryChunkUrl, boundaryColdStartPlan, boundaryColdStartProgress } from '../lib/boundaryColdStart';
import RegionalHintCard from './RegionalHintCard';
import AiEventVisualizerModal from './AiEventVisualizerModal';
import AiHistoryTutorModal from './AiHistoryTutorModal';
import IndigenousTribeModal from './IndigenousTribeModal';
import './MapLibreAtlasPrototype.css';

const OPENFREEMAP_DARK_STYLE = 'https://tiles.openfreemap.org/styles/dark';
const publicBasePath = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
setWorkerUrl(`${publicBasePath}/maplibre/maplibre-gl-worker.mjs`);
const OPENHISTORICALMAP_STYLE = 'https://www.openhistoricalmap.org/map-styles/main/main.json';
const EMPTY_FEATURE_COLLECTION = { type: 'FeatureCollection', features: [] };
const ROME_CENTER = [12.4964, 41.9028];
const CITY_ARCHIVE_URL = 'https://www.digitalaugustanrome.org/';
const boundaryDataCache = new Map();
const boundaryRequests = new Map();
const MAX_BOUNDARY_SHARDS_IN_CACHE = 2;

// Base polity opacity expressions; the time-slice crossfade multiplies them by a transient factor.
const POLITY_FILL_BASE_OPACITY = ['case',
  ['boolean', ['feature-state', 'selected'], false], 0.38,
  ['boolean', ['feature-state', 'hover'], false], 0.28,
  0.18,
];
const POLITY_OUTLINE_BASE_OPACITY = ['case', ['boolean', ['feature-state', 'hover'], false], 0.95, 0.9];
const POLITY_CROSSFADE_LOW_FACTOR = 0.18;
const POLITY_CROSSFADE_DIP_MS = 190;
const POLITY_CROSSFADE_RISE_MS = 230;

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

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

function animateCamera(map, options) {
  if (!map) return;
  const { duration = 1100, curve = 1.42, speed = 1.08, ...camera } = options || {};
  if (camera.center !== undefined && !isValidLngLat(camera.center)) {
    console.warn('[MapLibreAtlasPrototype] animateCamera ignored call with invalid center coordinates:', camera.center);
    return;
  }
  if (camera.zoom !== undefined && !Number.isFinite(Number(camera.zoom))) {
    delete camera.zoom;
  }
  map.stop();
  if (prefersReducedMotion()) {
    map.jumpTo(camera);
    return;
  }
  map.flyTo({ ...camera, duration, curve, speed, essential: false });
}

function setMapStylePreservingView(map, style, afterStyleLoad) {
  if (!map) return;
  map.stop();
  const center = map.getCenter();
  const camera = { center: [center.lng, center.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
  map.once('style.load', () => {
    if (afterStyleLoad) afterStyleLoad();
    else map.jumpTo(camera);
  });
  map.setStyle(style, { diff: false });
}

function hashText(value) {
  let hash = 2166136261;
  const text = String(value || 'unknown');
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hslToHex(hue, saturation, lightness) {
  const chroma = (1 - Math.abs((2 * lightness) - 1)) * saturation;
  const section = hue / 60;
  const secondary = chroma * (1 - Math.abs((section % 2) - 1));
  const offset = lightness - (chroma / 2);
  const [red, green, blue] = section < 1 ? [chroma, secondary, 0]
    : section < 2 ? [secondary, chroma, 0]
      : section < 3 ? [0, chroma, secondary]
        : section < 4 ? [0, secondary, chroma]
          : section < 5 ? [secondary, 0, chroma]
            : [chroma, 0, secondary];
  const channel = (value) => Math.round((value + offset) * 255).toString(16).padStart(2, '0');
  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

function colorForPolity(feature) {
  const properties = feature?.properties || {};
  const identity = properties.SeshatID || properties.Name || properties.Type || 'unknown';
  const hue = (hashText(identity) * 137.507764) % 360;
  return hslToHex(hue, 0.58, 0.59);
}

function cleanPolityName(value) {
  return String(value || 'Территория без названия').replace(/^\(|\)$/g, '').trim();
}

async function loadBoundaryJson(url) {
  if (boundaryDataCache.has(url)) {
    const value = boundaryDataCache.get(url);
    boundaryDataCache.delete(url);
    boundaryDataCache.set(url, value);
    return value;
  }

  let request = boundaryRequests.get(url);
  if (!request) {
    request = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Картографический пакет не загрузился (${response.status})`);
      if (!url.endsWith('.geojson.gz')) return response.json();
      if (typeof DecompressionStream === 'undefined') throw new Error('Этот браузер не умеет распаковывать локальный архив GeoJSON');
      const bytes = await response.arrayBuffer();
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return JSON.parse(await new Response(stream).text());
    })();
    boundaryRequests.set(url, request);
  }

  try {
    const value = await request;
    boundaryDataCache.delete(url);
    boundaryDataCache.set(url, value);
    const shardKeys = Array.from(boundaryDataCache.keys()).filter((key) => key !== BOUNDARY_INDEX_URL);
    while (shardKeys.length > MAX_BOUNDARY_SHARDS_IN_CACHE) boundaryDataCache.delete(shardKeys.shift());
    return value;
  } finally {
    if (boundaryRequests.get(url) === request) boundaryRequests.delete(url);
  }
}

function preparePoliticalFeatures(collection, year) {
  const features = [];
  const featureIdsByPolity = new Map();
  const lowerPolityKeys = new Set();

  (collection?.features || []).forEach((feature) => {
    if (!feature?.geometry || !isFeatureActiveInHistoricalYear(feature.properties, year)) return;
    const sourceProperties = feature.properties || {};
    const identity = String(sourceProperties.SeshatID || sourceProperties.Name || `unknown-${features.length}`);
    const id = features.length + 1;
    const properties = {
      ...sourceProperties,
      __miraPolityKey: identity,
      __miraColor: colorForPolity(feature),
    };
    features.push({ ...feature, id, properties });
    lowerPolityKeys.add(identity.toLowerCase());
    if (sourceProperties.SeshatID) lowerPolityKeys.add(String(sourceProperties.SeshatID).toLowerCase());
    if (sourceProperties.Name) lowerPolityKeys.add(String(sourceProperties.Name).toLowerCase());
    if (!featureIdsByPolity.has(identity)) featureIdsByPolity.set(identity, []);
    featureIdsByPolity.get(identity).push(id);
  });

  // Merge supplemental African, American, and Asian polities where Cliopatria has gaps
  const supplemental = getSupplementalPolitiesForYear(year);
  supplemental.forEach((suppFeature) => {
    const key = String(suppFeature.properties?.SeshatID || '').toLowerCase();
    const name = String(suppFeature.properties?.Name || '').toLowerCase();
    if (!lowerPolityKeys.has(key) && !lowerPolityKeys.has(name)) {
      const id = features.length + 1;
      const identity = suppFeature.properties?.SeshatID || suppFeature.properties?.Name;
      features.push({
        ...suppFeature,
        id,
        properties: {
          ...suppFeature.properties,
          __miraPolityKey: identity,
        },
      });
      if (!featureIdsByPolity.has(identity)) featureIdsByPolity.set(identity, []);
      featureIdsByPolity.get(identity).push(id);
    }
  });

  return {
    data: { type: 'FeatureCollection', features },
    featureIdsByPolity,
  };
}

function clearFeatureStates(map, ids, stateName) {
  if (!map || !ids?.length || !map.getSource('mira-political-units')) return;
  ids.forEach((id) => {
    try {
      map.removeFeatureState({ source: 'mira-political-units', id }, stateName);
    } catch (error) {
      // A style change or a new time slice may already have retired this feature id.
    }
  });
}

function setPolityOpacityFactor(map, factor) {
  try {
    if (map.getLayer('mira-political-fill')) {
      map.setPaintProperty('mira-political-fill', 'fill-opacity', factor >= 1 ? POLITY_FILL_BASE_OPACITY : ['*', factor, POLITY_FILL_BASE_OPACITY]);
    }
    if (map.getLayer('mira-political-outline')) {
      map.setPaintProperty('mira-political-outline', 'line-opacity', factor >= 1 ? POLITY_OUTLINE_BASE_OPACITY : ['*', factor, POLITY_OUTLINE_BASE_OPACITY]);
    }
  } catch (error) {
    // The layers may be mid-recreation after a style change; the next tick will reapply paint state.
  }
}

function findPoliticalFillInsertionPoint(map) {
  const layers = map.getStyle()?.layers;
  if (!layers || layers.length === 0) return undefined;

  for (const layer of layers) {
    if (layer.id.startsWith('mira-')) continue;
    const id = layer.id.toLowerCase();
    const sourceLayer = (layer['source-layer'] || '').toLowerCase();

    // Position historical territory fill UNDER waterways, buildings, roads, railways, and all labels:
    if (
      id === 'waterway' ||
      id === 'water_name' ||
      id === 'building' ||
      id.startsWith('road') ||
      id.startsWith('highway') ||
      id.startsWith('railway') ||
      id.startsWith('aeroway') ||
      sourceLayer === 'transportation' ||
      sourceLayer === 'building' ||
      sourceLayer === 'waterway' ||
      layer.type === 'symbol'
    ) {
      return layer.id;
    }
  }

  const firstSymbol = layers.find((l) => !l.id.startsWith('mira-') && l.type === 'symbol');
  return firstSymbol?.id;
}

function findPoliticalOutlineInsertionPoint(map) {
  const layers = map.getStyle()?.layers;
  if (!layers || layers.length === 0) return undefined;

  for (const layer of layers) {
    if (layer.id.startsWith('mira-')) continue;
    if (layer.type === 'symbol' && /(place|label|poi|town|city|country)/i.test(layer.id)) {
      return layer.id;
    }
  }

  const firstSymbol = layers.find((l) => !l.id.startsWith('mira-') && l.type === 'symbol');
  return firstSymbol?.id;
}

function installPrototypeLayers(map) {
  const beforeFillId = findPoliticalFillInsertionPoint(map);
  const beforeOutlineId = findPoliticalOutlineInsertionPoint(map);

  if (!map.getSource('mira-political-units')) {
    map.addSource('mira-political-units', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
      maxzoom: 12,
      tolerance: 0.2,
      buffer: 64,
    });
  }
  if (!map.getLayer('mira-political-fill')) {
    map.addLayer({
      id: 'mira-political-fill',
      type: 'fill',
      source: 'mira-political-units',
      paint: {
        'fill-color': ['get', '__miraColor'],
        'fill-opacity': POLITY_FILL_BASE_OPACITY,
        'fill-outline-color': 'rgba(255,255,255,0.18)',
        'fill-color-transition': { duration: 180, delay: 0 },
        'fill-opacity-transition': { duration: 180, delay: 0 },
      },
    }, beforeFillId);
  } else if (beforeFillId && map.getLayer(beforeFillId)) {
    try {
      map.moveLayer('mira-political-fill', beforeFillId);
    } catch (e) {
      // ignore
    }
  }

  if (!map.getLayer('mira-political-outline')) {
    map.addLayer({
      id: 'mira-political-outline',
      type: 'line',
      source: 'mira-political-units',
      paint: {
        'line-color': ['case',
          ['boolean', ['feature-state', 'selected'], false], '#38bdf8',
          ['boolean', ['feature-state', 'hover'], false], '#ffffff',
          ['get', '__miraColor'],
        ],
        'line-width': ['case',
          ['boolean', ['feature-state', 'selected'], false], 2.2,
          ['boolean', ['feature-state', 'hover'], false], 1.8,
          ['interpolate', ['linear'], ['zoom'], 1, 0.65, 5, 0.9, 10, 1.5, 14, 2.2],
        ],
        'line-opacity': POLITY_OUTLINE_BASE_OPACITY,
        'line-color-transition': { duration: 180, delay: 0 },
        'line-width-transition': { duration: 180, delay: 0 },
        'line-opacity-transition': { duration: 180, delay: 0 },
      },
    }, beforeOutlineId);
  } else if (beforeOutlineId && map.getLayer(beforeOutlineId)) {
    try {
      map.moveLayer('mira-political-outline', beforeOutlineId);
    } catch (e) {
      // ignore
    }
  }

  if (!map.getSource('mira-continent-labels')) {
    map.addSource('mira-continent-labels', {
      type: 'geojson',
      data: continentLabelsFeatureCollection,
    });
  }
  if (!map.getLayer('mira-continent-labels-l1')) {
    map.addLayer({
      id: 'mira-continent-labels-l1',
      type: 'symbol',
      source: 'mira-continent-labels',
      filter: ['<=', ['get', 'minzoom'], 1.5],
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Bold'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 1, 11, 2.5, 14, 4.5, 18],
        'text-letter-spacing': 0.22,
        'text-allow-overlap': true,
        'text-ignore-placement': true,
      },
      paint: {
        'text-color': ['get', 'color'],
        'text-halo-color': ['get', 'haloColor'],
        'text-halo-width': 1.8,
        'text-opacity': ['interpolate', ['linear'], ['zoom'], 0.5, 0.75, 2, 0.95, 4.2, 0.9, 4.8, 0],
      },
    });
  }
  if (!map.getLayer('mira-continent-labels-l2')) {
    map.addLayer({
      id: 'mira-continent-labels-l2',
      type: 'symbol',
      source: 'mira-continent-labels',
      filter: ['>', ['get', 'minzoom'], 1.5],
      minzoom: 2.5,
      maxzoom: 7.2,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Medium'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 10, 5, 12, 7, 14],
        'text-letter-spacing': 0.16,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': ['get', 'color'],
        'text-halo-color': ['get', 'haloColor'],
        'text-halo-width': 1.5,
        'text-opacity': ['interpolate', ['linear'], ['zoom'], 2.5, 0, 3.2, 0.9, 6.5, 0.9, 7.2, 0],
      },
    });
  }

  if (!map.getSource('mira-historical-trade-routes')) {
    map.addSource('mira-historical-trade-routes', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }
  if (!map.getLayer('mira-trade-routes-glow')) {
    map.addLayer({
      id: 'mira-trade-routes-glow',
      type: 'line',
      source: 'mira-historical-trade-routes',
      paint: {
        'line-color': ['coalesce', ['get', 'glowColor'], '#f59e0b'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, 3.2, 5, 5.2, 10, 7.5],
        'line-opacity': 0.65,
        'line-blur': 2.4,
      },
    });
  }
  if (!map.getLayer('mira-trade-routes-core')) {
    map.addLayer({
      id: 'mira-trade-routes-core',
      type: 'line',
      source: 'mira-historical-trade-routes',
      paint: {
        'line-color': ['coalesce', ['get', 'color'], '#fef08a'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 5, 2.2, 10, 3.2],
        'line-dasharray': [3, 2],
        'line-opacity': 0.95,
      },
    });
  }
  if (!map.getLayer('mira-trade-routes-label')) {
    map.addLayer({
      id: 'mira-trade-routes-label',
      type: 'symbol',
      source: 'mira-historical-trade-routes',
      minzoom: 3.2,
      layout: {
        'symbol-placement': 'line',
        'text-field': ['get', 'labelText'],
        'text-font': ['Noto Sans Bold'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 3.2, 10, 6, 12, 10, 13.5],
        'text-letter-spacing': 0.12,
        'text-max-angle': 38,
        'text-allow-overlap': false,
        'text-ignore-placement': false,
      },
      paint: {
        'text-color': '#fef08a',
        'text-halo-color': 'rgba(10, 16, 22, 0.95)',
        'text-halo-width': 2.0,
      },
    });
  }

  if (!map.getSource('mira-event-connections')) {
    map.addSource('mira-event-connections', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }
  if (!map.getLayer('mira-event-connections-glow')) {
    map.addLayer({
      id: 'mira-event-connections-glow',
      type: 'line',
      source: 'mira-event-connections',
      paint: {
        'line-color': [
          'case',
          ['boolean', ['get', 'active'], false],
          '#f59e0b',
          '#06b6d4',
        ],
        'line-width': [
          'case',
          ['boolean', ['get', 'active'], false],
          5.5,
          3.2,
        ],
        'line-opacity': [
          'case',
          ['boolean', ['get', 'active'], false],
          0.85,
          0.4,
        ],
        'line-blur': 2.5,
      },
    });
  }
  if (!map.getLayer('mira-event-connections-core')) {
    map.addLayer({
      id: 'mira-event-connections-core',
      type: 'line',
      source: 'mira-event-connections',
      paint: {
        'line-color': [
          'case',
          ['boolean', ['get', 'active'], false],
          '#ffffff',
          '#a5f3fc',
        ],
        'line-width': [
          'case',
          ['boolean', ['get', 'active'], false],
          2.6,
          1.5,
        ],
        'line-opacity': [
          'case',
          ['boolean', ['get', 'active'], false],
          0.95,
          0.7,
        ],
        'line-dasharray': [3, 2],
      },
    });
  }
  if (!map.getLayer('mira-event-connections-hit')) {
    map.addLayer({
      id: 'mira-event-connections-hit',
      type: 'line',
      source: 'mira-event-connections',
      paint: {
        'line-width': 18,
        'line-opacity': 0.001,
      },
    });
  }

  if (!map.getSource('mira-event-connection-endpoints')) {
    map.addSource('mira-event-connection-endpoints', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }
  if (!map.getLayer('mira-event-connection-endpoints-point')) {
    map.addLayer({
      id: 'mira-event-connection-endpoints-point',
      type: 'symbol',
      source: 'mira-event-connection-endpoints',
      layout: {
        'icon-image': 'mira-marker-linked',
        'icon-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 0.78,
          5, 0.96,
          10, 1.25,
        ],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-padding': 2,
      },
    });
  }
  if (!map.getLayer('mira-event-connection-endpoints-label')) {
    map.addLayer({
      id: 'mira-event-connection-endpoints-label',
      type: 'symbol',
      source: 'mira-event-connection-endpoints',
      layout: {
        'text-field': ['get', 'labelText'],
        'text-font': ['Noto Sans Bold'],
        'text-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 10,
          5, 11.5,
          10, 13,
        ],
        'text-offset': [0, 1.35],
        'text-anchor': 'top',
        'text-max-width': 14,
        'text-allow-overlap': true,
        'text-ignore-placement': true,
      },
      paint: {
        'text-color': '#fef08a',
        'text-halo-color': 'rgba(7, 12, 17, 0.96)',
        'text-halo-width': 2.0,
      },
    });
  }

  ensureEventMarkerImages(map);

  if (map.getSource('mira-events') && !map.getSource('mira-events').cluster) {
    ['mira-event-labels', 'mira-event-points', 'mira-event-photo-beacons', 'mira-event-cluster-count', 'mira-event-clusters'].forEach((id) => {
      if (map.getLayer(id)) map.removeLayer(id);
    });
    map.removeSource('mira-events');
  }

  if (!map.getSource('mira-events')) {
    map.addSource('mira-events', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
      cluster: true,
      clusterMaxZoom: 7,
      clusterRadius: 36,
    });
  }

  if (!map.getLayer('mira-event-clusters')) {
    map.addLayer({
      id: 'mira-event-clusters',
      type: 'symbol',
      source: 'mira-events',
      filter: ['has', 'point_count'],
      layout: {
        'icon-image': 'mira-cluster-badge',
        'icon-size': [
          'interpolate',
          ['linear'],
          ['get', 'point_count'],
          2, 0.82,
          8, 0.95,
          25, 1.15,
        ],
        'icon-allow-overlap': true,
        'icon-ignore-placement': false,
        'icon-padding': 2,
      },
    });
  }

  if (!map.getLayer('mira-event-cluster-count')) {
    map.addLayer({
      id: 'mira-event-cluster-count',
      type: 'symbol',
      source: 'mira-events',
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Noto Sans Bold'],
        'text-size': 12,
        'text-allow-overlap': true,
        'text-ignore-placement': false,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': '#071018',
        'text-halo-width': 1.6,
      },
    });
  }

  if (map.getLayer('mira-event-points')) {
    const existingLayer = map.getLayer('mira-event-points');
    if (existingLayer.type !== 'symbol') {
      map.removeLayer('mira-event-points');
    }
  }

  if (!map.getLayer('mira-event-points')) {
    map.addLayer({
      id: 'mira-event-points',
      type: 'symbol',
      source: 'mira-events',
      filter: ['!', ['has', 'point_count']],
      layout: {
        'icon-image': [
          'case',
          ['boolean', ['get', 'hasImage'], false],
          'mira-marker-amber',
          'mira-marker-cyan',
        ],
        'icon-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 0.65,
          5, 0.85,
          10, 1.1,
        ],
        'icon-allow-overlap': true,
        'icon-ignore-placement': false,
        'icon-padding': 4,
      },
    });
  }

  if (!map.getLayer('mira-event-labels')) {
    map.addLayer({
      id: 'mira-event-labels',
      type: 'symbol',
      source: 'mira-events',
      filter: ['!', ['has', 'point_count']],
      minzoom: 4.8,
      layout: {
        'text-field': ['get', 'title'],
        'text-font': ['Noto Sans Medium'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 5, 10, 10, 13],
        'text-offset': [0, 1.25],
        'text-anchor': 'top',
        'text-max-width': 13,
        'text-optional': true,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': '#fff2d6',
        'text-halo-color': 'rgba(7,12,17,0.92)',
        'text-halo-width': 1.6,
      },
    });
  }

  if (!map.getSource('mira-historical-territories')) {
    map.addSource('mira-historical-territories', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }

  if (!map.getLayer('mira-historical-territory-labels')) {
    map.addLayer({
      id: 'mira-historical-territory-labels',
      type: 'symbol',
      source: 'mira-historical-territories',
      minzoom: 2.0,
      maxzoom: 8.5,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Bold', 'Noto Sans Regular'],
        'text-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          2, 10.5,
          4, 13.5,
          6, 16.5,
          8, 19,
        ],
        'text-letter-spacing': 0.16,
        'text-max-width': 14,
        'text-transform': 'uppercase',
        'text-allow-overlap': false,
        'text-ignore-placement': false,
        'text-padding': 12,
      },
      paint: {
        'text-color': ['coalesce', ['get', 'color'], '#fef08a'],
        'text-halo-color': ['coalesce', ['get', 'haloColor'], 'rgba(10, 15, 26, 0.95)'],
        'text-halo-width': 2.2,
        'text-opacity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          2, 0.85,
          4, 0.95,
          7, 0.75,
          8, 0.2,
          8.5, 0,
        ],
      },
    });
  }

  if (!map.getSource('mira-cities')) {
    map.addSource('mira-cities', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }

  if (!map.getLayer('mira-city-points')) {
    map.addLayer({
      id: 'mira-city-points',
      type: 'symbol',
      source: 'mira-cities',
      filter: ['==', ['get', 'isFounded'], true],
      layout: {
        'icon-image': 'mira-city-beacon',
        'icon-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 0.7,
          4, 0.85,
          8, 1.05,
          12, 1.25,
        ],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-padding': 4,
      },
    });
  }

  if (!map.getLayer('mira-city-labels')) {
    map.addLayer({
      id: 'mira-city-labels',
      type: 'symbol',
      source: 'mira-cities',
      filter: ['==', ['get', 'isFounded'], true],
      minzoom: 3.0,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Medium'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 10, 6, 12, 10, 14],
        'text-offset': [0, 1.35],
        'text-anchor': 'top',
        'text-max-width': 12,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': '#fef08a',
        'text-halo-color': 'rgba(13, 9, 20, 0.95)',
        'text-halo-width': 1.8,
      },
    });
  }

  if (!map.getSource('mira-indigenous-tribes')) {
    map.addSource('mira-indigenous-tribes', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }

  // Russia & Eurasia branch layers (-3000 to 2026)
  if (!map.getSource('mira-russia-territories')) {
    map.addSource('mira-russia-territories', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }
  if (!map.getLayer('mira-russia-territories-fill')) {
    map.addLayer({
      id: 'mira-russia-territories-fill',
      type: 'fill',
      source: 'mira-russia-territories',
      paint: {
        'fill-color': ['coalesce', ['get', 'color'], '#38bdf8'],
        'fill-opacity': ['case', ['==', ['get', 'precision'], 'diffuse'], 0.14, 0.2],
      },
    });
  }
  if (!map.getLayer('mira-russia-territories-outline')) {
    map.addLayer({
      id: 'mira-russia-territories-outline',
      type: 'line',
      source: 'mira-russia-territories',
      paint: {
        'line-color': ['coalesce', ['get', 'color'], '#38bdf8'],
        'line-width': ['case', ['==', ['get', 'precision'], 'diffuse'], 1.2, 1.8],
        'line-opacity': 0.65,
        'line-dasharray': [2, 2],
      },
    });
  }

  if (!map.getSource('mira-russia-persons')) {
    map.addSource('mira-russia-persons', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }
  if (!map.getLayer('mira-russia-persons-points')) {
    map.addLayer({
      id: 'mira-russia-persons-points',
      type: 'circle',
      source: 'mira-russia-persons',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 5, 6, 8],
        'circle-color': '#38bdf8',
        'circle-stroke-width': 2,
        'circle-stroke-color': '#0a0e14',
      },
    });
  }
  if (!map.getLayer('mira-russia-persons-labels')) {
    map.addLayer({
      id: 'mira-russia-persons-labels',
      type: 'symbol',
      source: 'mira-russia-persons',
      minzoom: 2.5,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
        'text-offset': [0, 1.3],
        'text-anchor': 'top',
      },
      paint: {
        'text-color': '#e0f2fe',
        'text-halo-color': '#0a0e14',
        'text-halo-width': 1.4,
      },
    });
  }

  if (!map.getSource('mira-russia-artifacts')) {
    map.addSource('mira-russia-artifacts', {
      type: 'geojson',
      data: EMPTY_FEATURE_COLLECTION,
    });
  }
  if (!map.getLayer('mira-russia-artifacts-points')) {
    map.addLayer({
      id: 'mira-russia-artifacts-points',
      type: 'circle',
      source: 'mira-russia-artifacts',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 4.5, 6, 7.5],
        'circle-color': '#f59e0b',
        'circle-stroke-width': 1.8,
        'circle-stroke-color': '#0a0e14',
      },
    });
  }
  if (!map.getLayer('mira-russia-artifacts-labels')) {
    map.addLayer({
      id: 'mira-russia-artifacts-labels',
      type: 'symbol',
      source: 'mira-russia-artifacts',
      minzoom: 3.0,
      layout: {
        'text-field': ['get', 'title'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 10.5,
        'text-offset': [0, 1.25],
        'text-anchor': 'top',
        'text-max-width': 14,
      },
      paint: {
        'text-color': '#fef3c7',
        'text-halo-color': '#0a0e14',
        'text-halo-width': 1.4,
      },
    });
  }

  if (!map.getLayer('mira-tribes-aura')) {
    map.addLayer({
      id: 'mira-tribes-aura',
      type: 'circle',
      source: 'mira-indigenous-tribes',
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 10,
          3, 16,
          6, 24,
        ],
        'circle-color': ['coalesce', ['get', 'color'], '#f59e0b'],
        'circle-opacity': 0.28,
        'circle-blur': 0.75,
      },
    });
  }

  if (!map.getLayer('mira-tribes-circles')) {
    map.addLayer({
      id: 'mira-tribes-circles',
      type: 'circle',
      source: 'mira-indigenous-tribes',
      filter: ['==', ['get', 'markerShape'], 'circle'],
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 4.5,
          3, 6.5,
          6, 9.5,
        ],
        'circle-color': ['coalesce', ['get', 'color'], '#10b981'],
        'circle-stroke-width': 1.8,
        'circle-stroke-color': '#ffffff',
        'circle-opacity': 0.95,
      },
    });
  }

  if (!map.getLayer('mira-tribes-squares')) {
    map.addLayer({
      id: 'mira-tribes-squares',
      type: 'symbol',
      source: 'mira-indigenous-tribes',
      filter: ['==', ['get', 'markerShape'], 'square'],
      layout: {
        'text-field': '■',
        'text-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          1, 11,
          3, 15,
          6, 22,
        ],
        'text-allow-overlap': true,
        'text-ignore-placement': true,
      },
      paint: {
        'text-color': ['coalesce', ['get', 'color'], '#f59e0b'],
        'text-halo-color': '#ffffff',
        'text-halo-width': 1.6,
      },
    });
  }

  if (!map.getLayer('mira-tribes-labels')) {
    map.addLayer({
      id: 'mira-tribes-labels',
      type: 'symbol',
      source: 'mira-indigenous-tribes',
      minzoom: 2.2,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Bold', 'Noto Sans Regular'],
        'text-size': [
          'interpolate',
          ['linear'],
          ['zoom'],
          2, 10,
          4, 12,
          7, 14,
        ],
        'text-offset': [0, 1.4],
        'text-anchor': 'top',
        'text-max-width': 12,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': '#fde68a',
        'text-halo-color': 'rgba(10, 15, 26, 0.95)',
        'text-halo-width': 2.0,
      },
    });
  }
}

function addHistoricalBasemapDateFilter(map, year, filterCache) {
  const dateFilter = createOHMYearFilter(year);
  (map.getStyle()?.layers || []).forEach((layer) => {
    if (layer.source !== 'ohm') return;
    const cacheKey = `${layer.id}`;
    if (!filterCache.has(cacheKey)) filterCache.set(cacheKey, layer.filter || ['all']);
    map.setFilter(layer.id, ['all', filterCache.get(cacheKey), dateFilter]);
  });
}

function setModernContextVisibility(map, year, stylePropertyCache) {
  if (!map.getStyle()) return;
  const numYear = Number(year);
  const layers = map.getStyle().layers || [];

  layers.forEach((layer) => {
    if (layer.source !== 'openmaptiles') return;
    const classification = classifyMapLayer(layer);

    // Only manage modern infrastructure, modern boundaries, and modern place labels
    if (!classification.isModernAnthropogenic && !classification.isModernBoundary && !classification.isModernPlaceSymbol) {
      return;
    }

    const key = `${layer.id}`;

    // Cache original layout visibility
    if (!stylePropertyCache.has(`${key}:visibility`)) {
      stylePropertyCache.set(`${key}:visibility`, map.getLayoutProperty(layer.id, 'visibility') || 'visible');
    }
    const origVis = stylePropertyCache.get(`${key}:visibility`);

    // Cache original paint opacity
    const opacityProp = layer.type === 'line' ? 'line-opacity' : (layer.type === 'fill' ? 'fill-opacity' : null);
    if (opacityProp) {
      if (!stylePropertyCache.has(`${key}:${opacityProp}`)) {
        stylePropertyCache.set(`${key}:${opacityProp}`, map.getPaintProperty(layer.id, opacityProp) ?? 1);
      }
    }
    const origOpacity = opacityProp ? stylePropertyCache.get(`${key}:${opacityProp}`) : null;

    const target = getLayerVisibilityForYear(layer, numYear);

    // Set layout visibility
    map.setLayoutProperty(layer.id, 'visibility', target.visibility === 'none' ? 'none' : origVis);

    // Set paint opacity
    if (opacityProp) {
      const finalOpacity = target.opacity !== null ? target.opacity : (target.visibility === 'none' ? 0 : origOpacity);
      map.setPaintProperty(layer.id, opacityProp, finalOpacity);
    }
  });
}

function applyEpochAdaptivePalette(map, year = 2024) {
  const layers = map.getStyle()?.layers || [];
  const epochTheme = getEpochCartographyConfig(year);

  if (typeof map.setFog === 'function') {
    try {
      map.setFog(epochTheme.fog);
    } catch (e) {
      // ignore
    }
  }

  layers.forEach((layer) => {
    const id = layer.id.toLowerCase();
    const sourceLayer = (layer['source-layer'] || '').toLowerCase();
    const descriptor = `${id} ${sourceLayer}`;

    if (layer.id === 'background' && layer.type === 'background') {
      map.setPaintProperty(layer.id, 'background-color', epochTheme.background);
    }
    if (layer.type === 'fill' && layer.source === 'openmaptiles' && sourceLayer === 'water') {
      map.setPaintProperty(layer.id, 'fill-color', epochTheme.water);
    }
    if (layer.type === 'fill' && (id === 'landcover_glacier' || id === 'landcover_ice_shelf' || /glacier|ice/i.test(id))) {
      map.setPaintProperty(layer.id, 'fill-color', epochTheme.glacier || '#f8fafc');
      map.setPaintProperty(layer.id, 'fill-opacity', 0.98);
      if (typeof map.setLayerZoomRange === 'function') {
        try { map.setLayerZoomRange(layer.id, 0, 24); } catch (e) { /* keep visible across zoom */ }
      }
    }
    if (layer.type === 'fill' && (id === 'landcover_wood' || (sourceLayer === 'landcover' && id.includes('wood')))) {
      map.setPaintProperty(layer.id, 'fill-color', epochTheme.wood || '#1c3426');
      map.setPaintProperty(layer.id, 'fill-opacity', epochTheme.woodOpacity || 0.88);
    }
    if (layer.type === 'fill' && (id === 'landuse_park' || (sourceLayer === 'landuse' && id.includes('park')))) {
      map.setPaintProperty(layer.id, 'fill-color', epochTheme.park || '#233f2e');
    }
    if (layer.type === 'fill' && id === 'building') {
      map.setPaintProperty(layer.id, 'fill-color', 'rgba(30, 41, 59, 0.65)');
      map.setPaintProperty(layer.id, 'fill-outline-color', 'rgba(148, 163, 184, 0.3)');
    }
    if (layer.type === 'line' && (sourceLayer === 'waterway' || id.includes('waterway'))) {
      map.setPaintProperty(layer.id, 'line-color', epochTheme.waterway || '#38bdf8');
      map.setPaintProperty(layer.id, 'line-opacity', epochTheme.waterwayOpacity || 0.85);
    }
    if (layer.type === 'symbol') {
      if (id.includes('water') || sourceLayer.includes('water')) {
        map.setPaintProperty(layer.id, 'text-color', '#7dd3fc');
        map.setPaintProperty(layer.id, 'text-halo-color', 'rgba(6, 20, 36, 0.95)');
        map.setPaintProperty(layer.id, 'text-halo-width', 1.8);
      } else if (id.includes('road') || id.includes('highway') || sourceLayer.includes('transportation_name')) {
        map.setPaintProperty(layer.id, 'text-color', '#cbd5e1');
        map.setPaintProperty(layer.id, 'text-halo-color', 'rgba(10, 15, 26, 0.95)');
        map.setPaintProperty(layer.id, 'text-halo-width', 1.6);
      } else {
        map.setPaintProperty(layer.id, 'text-color', '#f8fafc');
        map.setPaintProperty(layer.id, 'text-halo-color', 'rgba(10, 15, 26, 0.95)');
        map.setPaintProperty(layer.id, 'text-halo-width', 2.0);
      }
    }
    if (layer.type === 'line' && (sourceLayer === 'transportation' || /highway|railway|road|aeroway/.test(descriptor))) {
      if (id.includes('casing')) {
        map.setPaintProperty(layer.id, 'line-color', 'rgba(15, 23, 42, 0.95)');
      } else if (id.includes('motorway') || id.includes('trunk')) {
        map.setPaintProperty(layer.id, 'line-color', '#f1f5f9');
        map.setPaintProperty(layer.id, 'line-opacity', 0.95);
      } else if (id.includes('major')) {
        map.setPaintProperty(layer.id, 'line-color', '#cbd5e1');
        map.setPaintProperty(layer.id, 'line-opacity', 0.9);
      } else if (id.includes('minor') || id.includes('path') || id.includes('road_pier')) {
        map.setPaintProperty(layer.id, 'line-color', '#94a3b8');
        map.setPaintProperty(layer.id, 'line-opacity', 0.85);
      } else if (id.includes('railway')) {
        if (id.includes('dashline')) {
          map.setPaintProperty(layer.id, 'line-color', '#0f172a');
        } else {
          map.setPaintProperty(layer.id, 'line-color', '#cbd5e1');
        }
      } else if (id.includes('aeroway')) {
        map.setPaintProperty(layer.id, 'line-color', '#94a3b8');
        map.setPaintProperty(layer.id, 'line-opacity', 0.8);
      }
    }
  });
}

function applyHistoricalMapPalette(map) {
  const layers = map.getStyle()?.layers || [];
  const colorByLayer = {
    background: ['background-color', '#061a2a'],
    land: ['fill-color', '#263a40'],
    landuse_areas_earth: ['fill-color', '#314449'],
    water_areas: ['fill-color', '#08263d'],
    water_areas_ne: ['fill-color', '#08263d'],
  };
  layers.forEach((layer) => {
    const explicitColor = colorByLayer[layer.id];
    if (explicitColor) map.setPaintProperty(layer.id, explicitColor[0], explicitColor[1]);
    const id = layer.id.toLowerCase();
    const sourceLayer = (layer['source-layer'] || '').toLowerCase();
    const descriptor = `${id} ${sourceLayer}`;

    if (layer.type === 'symbol') {
      if (id.includes('water') || sourceLayer.includes('water')) {
        map.setPaintProperty(layer.id, 'text-color', '#7dd3fc');
        map.setPaintProperty(layer.id, 'text-halo-color', 'rgba(6, 20, 36, 0.95)');
        map.setPaintProperty(layer.id, 'text-halo-width', 1.8);
      } else if (id.includes('road') || id.includes('highway') || sourceLayer.includes('transportation_name')) {
        map.setPaintProperty(layer.id, 'text-color', '#cbd5e1');
        map.setPaintProperty(layer.id, 'text-halo-color', 'rgba(7, 20, 29, 0.95)');
        map.setPaintProperty(layer.id, 'text-halo-width', 1.6);
      } else {
        map.setPaintProperty(layer.id, 'text-color', '#f8fafc');
        map.setPaintProperty(layer.id, 'text-halo-color', 'rgba(7, 20, 29, 0.95)');
        map.setPaintProperty(layer.id, 'text-halo-width', 2.0);
      }
    }
    if (layer.type === 'fill' && /glacier|ice/.test(descriptor)) {
      map.setPaintProperty(layer.id, 'fill-color', '#f8fafc');
      map.setPaintProperty(layer.id, 'fill-opacity', 0.98);
      if (typeof map.setLayerZoomRange === 'function') {
        try { map.setLayerZoomRange(layer.id, 0, 24); } catch (e) { /* keep visible across zoom */ }
      }
    }
    if (layer.type === 'line' && /waterway|waterway_lines/.test(descriptor)) {
      map.setPaintProperty(layer.id, 'line-color', '#38bdf8');
      map.setPaintProperty(layer.id, 'line-opacity', 0.75);
    }
    if (layer.type === 'line' && (sourceLayer === 'transportation' || /(transportation|highway|railway)/.test(descriptor))) {
      if (id.includes('casing')) {
        map.setPaintProperty(layer.id, 'line-color', 'rgba(7, 20, 29, 0.95)');
      } else if (id.includes('motorway') || id.includes('trunk')) {
        map.setPaintProperty(layer.id, 'line-color', '#f1f5f9');
        map.setPaintProperty(layer.id, 'line-opacity', 0.95);
      } else if (id.includes('major')) {
        map.setPaintProperty(layer.id, 'line-color', '#cbd5e1');
        map.setPaintProperty(layer.id, 'line-opacity', 0.9);
      } else {
        map.setPaintProperty(layer.id, 'line-color', '#94a3b8');
        map.setPaintProperty(layer.id, 'line-opacity', 0.85);
      }
    }
  });
}

const russianLabelledStyles = new WeakMap();

/**
 * Rewrite the loaded style's own `symbol` label layers so they prefer a Russian name:
 * the native `name:ru` tag first, then the shared dictionary in data/mapLabelLocalization.js,
 * and finally the layer's original text-field so a missed lookup can never blank a label.
 *
 * Runs from every style.load — for the OpenFreeMap basemap, for OpenHistoricalMap and for a
 * manual basemap switch. It only touches layout text-fields (never paint, so the epoch-adaptive
 * palettes keep working) and never calls setStyle, and the per-map style signature guard plus the
 * `isRussianLabelExpression` check keep repeat passes idempotent.
 */
function applyRussianLabelLayer(map) {
  if (!map || typeof map.getStyle !== 'function' || typeof map.setLayoutProperty !== 'function') return 0;
  const style = map.getStyle();
  const layers = style?.layers;
  if (!Array.isArray(layers)) return 0;

  // Both hosted styles declare a glyph server; without glyphs MapLibre cannot draw Cyrillic at all,
  // so the style is left untouched rather than replaced by unreadable (or missing) text.
  // No same-origin public/fonts/{fontstack}/{range}.pbf fallback was added on purpose: both
  // OpenFreeMap (Noto Sans Regular) and OHM (OpenHistorical / Italic / Bold) already publish the
  // Cyrillic range 1024-1279, which was verified against their glyph endpoints.
  if (typeof style.glyphs !== 'string' || !style.glyphs.includes('{fontstack}')) return 0;

  // Styles are only identified by content, since MapLibre keeps the requested URL private.
  const styleSignature = `${style.glyphs}|${style.sprite || ''}|${layers.length}`;
  const applied = russianLabelledStyles.get(map);
  if (applied && applied.has(styleSignature)) return 0;

  let localizedLayers = 0;
  layers.forEach((layer) => {
    if (layer.type !== 'symbol' || layer.id.startsWith('mira-')) return;
    const layout = layer.layout || {};
    const textField = layout['text-field'];
    if (textField === undefined || textField === null) return;
    if (isRussianLabelExpression(textField)) return;
    // A font without Cyrillic glyphs would render tofu, so such layers keep their labels.
    if (!supportsCyrillicFontStack(layout['text-font'])) return;
    const localized = buildRussianTextFieldExpression(textField);
    if (!localized) return;
    try {
      map.setLayoutProperty(layer.id, 'text-field', localized);
      localizedLayers += 1;
    } catch (error) {
      // An expression this MapLibre build rejects leaves the original label in place.
    }
  });

  const guard = applied || new Set();
  guard.add(styleSignature);
  russianLabelledStyles.set(map, guard);
  return localizedLayers;
}

function historicalName(name, coordinates = null) {
  const clean = cleanPolityName(name);
  if (coordinates && Array.isArray(coordinates)) {
    const spatial = resolveCountryFromCoordinates(coordinates[0], coordinates[1]);
    if (spatial && isImperialColonialHolding(clean)) {
      if (spatial.key === 'egypt') {
        return 'Египет (Британское управление)';
      }
      if (spatial.key === 'india') {
        return 'Индия (Британский Радж)';
      }
      return `${spatial.nameRu} (${clean})`;
    }
  }
  // The polity dictionary lives in data/mapLabelLocalization.js so basemap labels and
  // polity labels always agree; unknown names keep their original spelling.
  return localizeMapName(clean);
}

function dateRangeLabel(properties) {
  const start = Number(properties?.FromYear);
  const end = Number(properties?.ToYear);
  const startText = Number.isFinite(start) ? formatHistoricalYear(start) : 'начало не указано';
  const endText = Number.isFinite(end) ? formatHistoricalYear(end) : 'конец не указан';
  return `${startText} — ${endText}`;
}

const MapLibreAtlasPrototype = ({
  selectedYear,
  onYearChange,
  events = [],
  allEvents = [],
  onReturn,
  onSelectEvent,
  onSelectCity,
  onSelectPerson,
  onSelectArtifact,
  onBoundaryCoverage,
  mapLayers = null,
  onToggleLayer = null,
  embedded = false,
  romeFocusRequest = 0,
  worldFocusRequest = 0,
  selectedPolity: controlledSelectedPolity,
  onSelectPolity,
  selectedRegionalHint: controlledRegionalHint,
  onSelectRegionalHint,
  selectedTribe: controlledSelectedTribe,
  onSelectTribe,
}) => {
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const onToggleLayerRef = useRef(onToggleLayer);
  onToggleLayerRef.current = onToggleLayer;
  const selectedYearRef = useRef(selectedYear);
  const baseStyleRef = useRef('dark');
  const activeFeatureIdsRef = useRef(new Map());
  const hoveredIdsRef = useRef([]);
  const selectedIdsRef = useRef([]);
  const hoveredGroupRef = useRef(null);
  const baseOHMFiltersRef = useRef(new Map());
  const modernStylePropertiesRef = useRef(new Map());
  const modernVisibilityRef = useRef(null);
  const eventLookupRef = useRef(new Map());
  const layerEventCleanupRef = useRef(null);
  const onYearChangeRef = useRef(onYearChange);
  const onSelectEventRef = useRef(onSelectEvent);
  const onSelectCityRef = useRef(onSelectCity);
  onSelectCityRef.current = onSelectCity;
  const onSelectPersonRef = useRef(onSelectPerson);
  onSelectPersonRef.current = onSelectPerson;
  const onSelectArtifactRef = useRef(onSelectArtifact);
  onSelectArtifactRef.current = onSelectArtifact;
  const archiveStyleAutoAppliedRef = useRef(false);
  const manualBasemapOverrideRef = useRef(false);
  const lastRomeFocusRequestRef = useRef(romeFocusRequest);
  const lastWorldFocusRequestRef = useRef(worldFocusRequest);
  const pendingCameraActionRef = useRef(null);
  const cameraCommandIdRef = useRef(0);
  const [mapReady, setMapReady] = useState(false);
  const [styleRevision, setStyleRevision] = useState(0);
  const [baseStyle, setBaseStyle] = useState('dark');
  const [mapError, setMapError] = useState('');
  const [indexData, setIndexData] = useState(null);
  const [loadedShard, setLoadedShard] = useState(null);
  const [boundaryLoading, setBoundaryLoading] = useState(true);
  const [boundaryError, setBoundaryError] = useState('');
  // Холодный старт: год первой отрисовки и список boundary-ресурсов, которые уже пришли.
  // Нужны только для текста «Готовим данные эпохи… N/M» на первом экране.
  const initialYearRef = useRef(selectedYear);
  const coldStartLoggedRef = useRef(false);
  const [resolvedBoundaryUrls, setResolvedBoundaryUrls] = useState([]);
  const markBoundaryResolved = useCallback((url) => {
    setResolvedBoundaryUrls((current) => (current.includes(url) ? current : [...current, url]));
  }, []);
  const [boundariesVisible, setBoundariesVisible] = useState(true);
  const [eventsVisible, setEventsVisible] = useState(true);
  const [citiesVisible, setCitiesVisible] = useState(true);
  const onSelectPolityRef = useRef(onSelectPolity);
  onSelectPolityRef.current = onSelectPolity;
  const [internalSelectedPolity, setInternalSelectedPolity] = useState(null);
  const selectedPolity = controlledSelectedPolity !== undefined ? controlledSelectedPolity : internalSelectedPolity;
  const setSelectedPolity = useCallback((val) => {
    setInternalSelectedPolity(val);
    onSelectPolityRef.current?.(val);
  }, []);
  const onSelectTribeRef = useRef(onSelectTribe);
  onSelectTribeRef.current = onSelectTribe;
  const [internalSelectedTribe, setInternalSelectedTribe] = useState(null);
  const selectedTribe = controlledSelectedTribe !== undefined ? controlledSelectedTribe : internalSelectedTribe;
  const setSelectedTribe = useCallback((val) => {
    setInternalSelectedTribe(val);
    onSelectTribeRef.current?.(val);
  }, []);
  const hoveredTribeRef = useRef(null);
  const [hoveredTribe, setHoveredTribeState] = useState(null);
  const setHoveredTribe = useCallback((val) => {
    hoveredTribeRef.current = val;
    setHoveredTribeState(val);
  }, []);
  const onSelectRegionalHintRef = useRef(onSelectRegionalHint);
  onSelectRegionalHintRef.current = onSelectRegionalHint;
  const [internalRegionalHint, setInternalRegionalHint] = useState(null);
  const [regionalHintCoords, setRegionalHintCoords] = useState(null);
  const activeRegionalHint = controlledRegionalHint !== undefined ? controlledRegionalHint : internalRegionalHint;
  const setRegionalHint = useCallback((val) => {
    setInternalRegionalHint(val);
    onSelectRegionalHintRef.current?.(val);
  }, []);
  const hoveredPolityRef = useRef(null);
  const [hoveredPolity, setHoveredPolityState] = useState(null);
  const setHoveredPolity = useCallback((val) => {
    hoveredPolityRef.current = val;
    setHoveredPolityState(val);
  }, []);

  const hoveredEventRef = useRef(null);
  const [hoveredEvent, setHoveredEventState] = useState(null);
  const setHoveredEvent = useCallback((val) => {
    hoveredEventRef.current = val;
    setHoveredEventState(val);
  }, []);

  const hoveredClusterRef = useRef(null);
  const [hoveredCluster, setHoveredClusterState] = useState(null);
  const setHoveredCluster = useCallback((val) => {
    hoveredClusterRef.current = val;
    setHoveredClusterState(val);
  }, []);

  const hoveredCityRef = useRef(null);
  const [hoveredCity, setHoveredCityState] = useState(null);
  const setHoveredCity = useCallback((val) => {
    hoveredCityRef.current = val;
    setHoveredCityState(val);
  }, []);

  const hoveredConnectionRef = useRef(null);
  const [hoveredConnection, setHoveredConnectionState] = useState(null);
  const setHoveredConnection = useCallback((val) => {
    hoveredConnectionRef.current = val;
    setHoveredConnectionState(val);
  }, []);

  const hoveredTradeRouteRef = useRef(null);
  const [hoveredTradeRoute, setHoveredTradeRouteState] = useState(null);
  const setHoveredTradeRoute = useCallback((val) => {
    hoveredTradeRouteRef.current = val;
    setHoveredTradeRouteState(val);
  }, []);

  const isOverHoverCardRef = useRef(false);

  const clearAllTransientHovers = useCallback(() => {
    if (hoveredCityRef.current) setHoveredCity(null);
    if (hoveredEventRef.current) setHoveredEvent(null);
    if (hoveredClusterRef.current) setHoveredCluster(null);
    if (hoveredConnectionRef.current) setHoveredConnection(null);
    if (hoveredTradeRouteRef.current) setHoveredTradeRoute(null);
    if (hoveredTribeRef.current) setHoveredTribe(null);
    if (hoveredPolityRef.current) setHoveredPolity(null);
  }, [setHoveredCity, setHoveredEvent, setHoveredCluster, setHoveredConnection, setHoveredTradeRoute, setHoveredTribe, setHoveredPolity]);

  const [selectedConnection, setSelectedConnection] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState({ longitude: 21, latitude: 34, zoom: 1.7 });
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [selectedMapEvent, setSelectedMapEvent] = useState(null);
  const [brokenHoverImages, setBrokenHoverImages] = useState(() => new Set());
  const [aiVisualizerEvent, setAiVisualizerEvent] = useState(null);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [tutorEvent, setTutorEvent] = useState(null);
  const [timelineOpen, setTimelineOpen] = useState(true);
  const [showSourceNote, setShowSourceNote] = useState(true);

  selectedYearRef.current = selectedYear;
  onYearChangeRef.current = onYearChange;
  onSelectEventRef.current = onSelectEvent;

  const navigateToHistoricalEvent = useCallback((eventRecord) => {
    if (!eventRecord) return;
    const map = mapRef.current;
    const targetYear = Number(eventRecord.year);
    if (Number.isFinite(targetYear) && onYearChangeRef.current && targetYear !== selectedYearRef.current) {
      onYearChangeRef.current(targetYear);
    }
    const lng = Number(eventRecord.longitude ?? eventRecord.coordinates?.[0]);
    const lat = Number(eventRecord.latitude ?? eventRecord.coordinates?.[1]);
    if (Number.isFinite(lng) && Number.isFinite(lat) && map) {
      animateCamera(map, {
        center: [lng, lat],
        zoom: Math.max(map.getZoom(), 6.5),
        duration: 1100,
        curve: 1.35,
      });
    }
    setSelectedMapEvent(eventRecord);
    setSelectedConnection(null);
  }, []);

  useEffect(() => {
    if (regionalHintCoords) {
      const nextHint = getRegionalHistoryHint(regionalHintCoords.lng, regionalHintCoords.lat, selectedYear);
      setRegionalHint(nextHint);
    }
  }, [regionalHintCoords, selectedYear, setRegionalHint]);

  useEffect(() => {
    baseStyleRef.current = baseStyle;
  }, [baseStyle]);

  useEffect(() => {
    if (!mapLayers) return;
    setBoundariesVisible(mapLayers.boundaries !== false);
    setEventsVisible(mapLayers.events !== false);
    setCitiesVisible(mapLayers.cities !== false);
  }, [mapLayers?.boundaries, mapLayers?.cities, mapLayers?.events]);

  const selectedWindow = useMemo(
    () => indexData?.windows?.find((window) => Number(selectedYear) >= window.validFrom && Number(selectedYear) <= window.validTo) || null,
    [indexData, selectedYear],
  );
  // План первого экрана: индекс + чанк(и) начального года. null, если индекс не читается —
  // тогда индикатор не показывается, а прежнее состояние загрузки остаётся как было.
  const coldStartPlan = useMemo(() => boundaryColdStartPlan(indexData, initialYearRef.current), [indexData]);
  const coldStart = useMemo(
    () => boundaryColdStartProgress(coldStartPlan, resolvedBoundaryUrls),
    [coldStartPlan, resolvedBoundaryUrls],
  );
  const preparedPolities = useMemo(
    () => preparePoliticalFeatures(loadedShard?.data, selectedYear),
    [loadedShard, selectedYear],
  );
  const isArchiveCityFocus = viewport.zoom >= 9.7
    && Math.abs(viewport.longitude - ROME_CENTER[0]) < 1.7
    && Math.abs(viewport.latitude - ROME_CENTER[1]) < 1.15;
  const archiveDateMatches = Number(selectedYear) >= -33 && Number(selectedYear) <= 14;

  const clearHoverState = useCallback((map = mapRef.current) => {
    clearFeatureStates(map, hoveredIdsRef.current, 'hover');
    hoveredIdsRef.current = [];
    hoveredGroupRef.current = null;
    clearAllTransientHovers();
  }, [clearAllTransientHovers]);

  const clearSelectedState = useCallback((map = mapRef.current) => {
    clearFeatureStates(map, selectedIdsRef.current, 'selected');
    selectedIdsRef.current = [];
    setSelectedPolity(null);
    setSelectedConnection(null);
    setHoveredConnection(null);
    setSelectedTribe(null);
  }, [setSelectedPolity, setHoveredConnection, setSelectedTribe]);

  // Clear any open transient hover cards when selected year changes
  useEffect(() => {
    clearAllTransientHovers();
  }, [selectedYear, clearAllTransientHovers]);

  // Global Escape key dismisses any stuck hover cards, tooltips or overlays
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        clearAllTransientHovers();
        setSelectedMapEvent(null);
        setSelectedConnection(null);
        clearSelectedState();
        setRegionalHint(null);
        setRegionalHintCoords(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearAllTransientHovers, clearSelectedState, setRegionalHint]);

  useEffect(() => {
    if (!selectedPolity && selectedIdsRef.current.length) {
      clearFeatureStates(mapRef.current, selectedIdsRef.current, 'selected');
      selectedIdsRef.current = [];
    }
  }, [selectedPolity]);

  useEffect(() => {
    let active = true;
    loadBoundaryJson(BOUNDARY_INDEX_URL)
      .then((data) => { if (active) { setIndexData(data); markBoundaryResolved(BOUNDARY_INDEX_URL); } })
      .catch((error) => { if (active) setBoundaryError(error.message || 'Не удалось прочитать индекс границ'); });
    return () => { active = false; };
  }, [markBoundaryResolved]);

  useEffect(() => {
    if (!selectedWindow?.file) {
      setLoadedShard(null);
      setBoundaryLoading(false);
      return undefined;
    }
    let active = true;
    const file = boundaryChunkUrl(selectedWindow.file);
    setBoundaryLoading(true);
    setBoundaryError('');
    setLoadedShard(null);
    const requestTimer = window.setTimeout(() => {
      loadBoundaryJson(file)
        .then((data) => {
          if (!active) return;
          setLoadedShard({ file, data });
          setBoundaryLoading(false);
          markBoundaryResolved(file);
        })
        .catch((error) => { if (active) { setBoundaryError(error.message || 'Исторические границы не загрузились'); setBoundaryLoading(false); } });
    }, 55);
    return () => {
      active = false;
      window.clearTimeout(requestTimer);
    };
  }, [markBoundaryResolved, selectedWindow?.file]);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return undefined;
    let disposed = false;
    const map = new MapLibreMap({
      container: mapElementRef.current,
      style: OPENFREEMAP_DARK_STYLE,
      center: [21, 34],
      zoom: 1.7,
      minZoom: 1.1,
      maxZoom: 18,
      maxPitch: 55,
      pitch: 0,
      attributionControl: { compact: true },
      cooperativeGestures: false,
      dragPan: true,
      touchZoomRotate: true,
      touchPitch: true,
      dragRotate: true,
      pitchWithRotate: true,
      fadeDuration: 150,
      preserveDrawingBuffer: false,
    });
    mapRef.current = map;
    map.addControl(new ScaleControl({ maxWidth: 110, unit: 'metric' }), 'bottom-left');

    const updateViewport = () => {
      const center = map.getCenter();
      setViewport({ longitude: center.lng, latitude: center.lat, zoom: map.getZoom() });
    };

    const attachLayerHandlers = () => {
      if (layerEventCleanupRef.current) layerEventCleanupRef.current();
      const clearPreviousHover = () => {
        clearFeatureStates(map, hoveredIdsRef.current, 'hover');
        hoveredIdsRef.current = [];
        hoveredGroupRef.current = null;
      };

      const handleCityClick = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const cityId = feature.properties?.cityId || feature.id;
        const city = getCityById(cityId);
        if (city) {
          clearHoverState(map);
          clearAllTransientHovers();
          onSelectCityRef.current?.(city);
        }
      };

      const handleEventClick = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const record = eventLookupRef.current.get(String(feature.properties?.eventId));
        if (!record) return;
        clearHoverState(map);
        clearAllTransientHovers();
        clearSelectedState(map);
        setRegionalHint(null);
        setRegionalHintCoords(null);
        setSelectedMapEvent(record);
        onSelectEventRef.current?.(record);
        const eventLng = Number(record.longitude ?? record.coordinates?.[0]);
        const eventLat = Number(record.latitude ?? record.coordinates?.[1]);
        if (Number.isFinite(eventLng) && Number.isFinite(eventLat)) {
          const isRomeCityEvent = Math.abs(eventLng - ROME_CENTER[0]) < 1.7 && Math.abs(eventLat - ROME_CENTER[1]) < 1.15;
          const zoom = isRomeCityEvent ? Math.max(map.getZoom(), 11.2) : Math.max(4.7, Math.min(map.getZoom(), 7.2));
          animateCamera(map, { center: [eventLng, eventLat], zoom, duration: isRomeCityEvent ? 1250 : 1050, curve: 1.38, offset: [0, -70] });
        }
      };

      const handleClusterClick = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        setRegionalHint(null);
        setRegionalHintCoords(null);
        clearAllTransientHovers();
        const clusterId = feature.properties?.cluster_id;
        const source = map.getSource('mira-events');
        if (!source || typeof source.getClusterExpansionZoom !== 'function') return;
        source.getClusterExpansionZoom(clusterId, (error, zoom) => {
          if (!error && Number.isFinite(zoom) && isValidLngLat(feature.geometry?.coordinates)) {
            animateCamera(map, { center: feature.geometry.coordinates, zoom: Math.min(zoom + 0.35, 11), duration: 720, curve: 1.25 });
          }
        });
      };

      const handleConnectionClick = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const props = feature.properties || {};
        setSelectedConnection({
          connectionId: props.connectionId,
          sourceId: props.sourceId,
          targetId: props.targetId,
          sourceTitle: props.sourceTitle,
          targetTitle: props.targetTitle,
          sourceYear: props.sourceYear,
          targetYear: props.targetYear,
          narrative: props.narrative,
          relationType: props.relationType,
          yearsSpan: props.yearsSpan,
        });
      };

      const handleConnectionEndpointClick = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const props = feature.properties || {};
        event.preventDefault();
        clearHoverState(map);
        clearAllTransientHovers();

        setSelectedConnection({
          connectionId: `${props.originId}:::${props.eventId}`,
          sourceId: props.originId,
          targetId: props.eventId,
          sourceTitle: props.originTitle,
          targetTitle: props.title,
          sourceYear: Number(props.originYear),
          targetYear: Number(props.year),
          narrative: props.narrative,
          relationType: props.relationType,
          yearsSpan: Number(props.yearsSpan),
        });
      };

      const handleTribeClick = (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        event.preventDefault();
        const props = feature.properties || {};
        const fullTribe = getIndigenousTribeById(props.id) || props;
        clearHoverState(map);
        clearAllTransientHovers();
        clearSelectedState(map);
        setRegionalHint(null);
        setRegionalHintCoords(null);
        setSelectedTribe({ ...fullTribe, ...props });
      };

      const handlePolityClick = (event) => {
        const anyMarkerHits = map.queryRenderedFeatures(
          [[event.point.x - 14, event.point.y - 14], [event.point.x + 14, event.point.y + 14]],
          { layers: ['mira-city-points', 'mira-city-labels', 'mira-event-points', 'mira-event-labels', 'mira-event-clusters', 'mira-event-cluster-count', 'mira-tribes-circles', 'mira-tribes-squares', 'mira-tribes-labels'].filter((id) => map.getLayer(id)) }
        );
        if (anyMarkerHits.length > 0) return;

        const chosenFeature = (event.features || []).find((f) => {
          const n = String(f.properties?.Name || '');
          return !n.startsWith('(') && !n.endsWith(')');
        }) || event.features?.[0];
        if (!chosenFeature) return;
        event.preventDefault();
        setRegionalHint(null);
        setRegionalHintCoords(null);
        clearHoverState(map);
        clearAllTransientHovers();
        clearFeatureStates(map, selectedIdsRef.current, 'selected');
        const properties = chosenFeature.properties || {};
        const group = String(properties.__miraPolityKey || properties.SeshatID || properties.Name || 'unknown');
        const ids = activeFeatureIdsRef.current.get(group) || [chosenFeature.id];
        ids.forEach((id) => {
          try { map.setFeatureState({ source: 'mira-political-units', id }, { selected: true }); } catch (error) { /* style may be reloading */ }
        });
        selectedIdsRef.current = ids;
        const clickCoords = event.lngLat ? [event.lngLat.lng, event.lngLat.lat] : null;
        setSelectedPolity({
          name: historicalName(properties.Name, clickCoords),
          originalName: properties.Name,
          seshatId: properties.SeshatID,
          type: properties.Type,
          fromYear: Number(properties.FromYear),
          toYear: Number(properties.ToYear),
          color: properties.__miraColor,
          interval: dateRangeLabel(properties),
          coordinates: clickCoords,
        });
      };

      const handleBackgroundClick = (event) => {
        clearAllTransientHovers();
        const hits = map.queryRenderedFeatures(event.point, { layers: ['mira-political-fill'] });
        if (hits.length > 0) return;
        const anyMarkerHits = map.queryRenderedFeatures(
          [[event.point.x - 14, event.point.y - 14], [event.point.x + 14, event.point.y + 14]],
          { layers: ['mira-city-points', 'mira-city-labels', 'mira-event-points', 'mira-event-labels', 'mira-event-clusters', 'mira-event-cluster-count', 'mira-tribes-circles', 'mira-tribes-squares', 'mira-tribes-labels'].filter((id) => map.getLayer(id)) }
        );
        if (anyMarkerHits.length > 0) return;
        const connLayers = [
          'mira-event-connections-hit',
          'mira-event-connections-glow',
          'mira-event-connection-endpoints-point',
          'mira-event-connection-endpoints-label',
        ].filter((id) => map.getLayer(id));
        if (connLayers.length > 0) {
          const connHits = map.queryRenderedFeatures(event.point, { layers: connLayers });
          if (connHits.length > 0) return;
        }

        clearSelectedState(map);
        setSelectedMapEvent(null);
        setSelectedConnection(null);

        const { lng, lat } = event.lngLat;
        const isGreenland = isGreenlandCoordinate(lng, lat);
        const isAntarctica = Number.isFinite(lat) && lat <= -60;

        if (!isGreenland && !isAntarctica) {
          const styleLayers = map.getStyle()?.layers || [];
          const waterLayerIds = styleLayers
            .filter((l) => l['source-layer'] === 'water' || l.id === 'water' || l.id === 'water_areas' || l.id === 'water_areas_ne')
            .map((l) => l.id);
          const waterHits = waterLayerIds.length > 0
            ? map.queryRenderedFeatures(event.point, { layers: waterLayerIds })
            : [];
          const landLayerIds = styleLayers
            .filter((l) => l['source-layer'] === 'landcover' || l['source-layer'] === 'landuse' || l.id === 'land' || l.id === 'landuse_areas_earth')
            .map((l) => l.id);
          const landHits = landLayerIds.length > 0
            ? map.queryRenderedFeatures(event.point, { layers: landLayerIds })
            : [];

          if (waterHits.length > 0 && landHits.length === 0) {
            setRegionalHint(null);
            setRegionalHintCoords(null);
            return;
          }
        }

        const hint = getRegionalHistoryHint(lng, lat, selectedYearRef.current);
        setRegionalHint(hint);
        setRegionalHintCoords({ lng, lat });
      };

      const handleGlobalMouseMove = (event) => {
        if (!map || !map.isStyleLoaded()) return;
        const point = event.point;
        const bbox = [[point.x - 14, point.y - 14], [point.x + 14, point.y + 14]];

        // 1. Check Historical Cities
        const cityLayers = ['mira-city-points', 'mira-city-labels'].filter((id) => map.getLayer(id));
        if (cityLayers.length > 0) {
          const cityFeatures = map.queryRenderedFeatures(bbox, { layers: cityLayers });
          if (cityFeatures.length > 0) {
            const cityId = cityFeatures[0].properties?.cityId || cityFeatures[0].id;
            const city = getCityById(cityId);
            if (city) {
              clearHoverState(map);
              setHoveredEvent(null);
              setHoveredCluster(null);
              setHoveredConnection(null);
              setHoveredCity({
                ...city,
                screenX: point.x,
                screenY: point.y,
              });
              map.getCanvas().style.cursor = 'pointer';
              return;
            }
          }
        }

        // 2. Check Event Clusters
        const clusterLayers = ['mira-event-clusters', 'mira-event-cluster-count'].filter((id) => map.getLayer(id));
        if (clusterLayers.length > 0) {
          const clusterFeatures = map.queryRenderedFeatures(bbox, { layers: clusterLayers });
          if (clusterFeatures.length > 0) {
            const clusterFeat = clusterFeatures[0];
            const clusterId = clusterFeat.properties?.cluster_id;
            const pointCount = clusterFeat.properties?.point_count || 2;
            const source = map.getSource('mira-events');
            if (source && typeof source.getClusterLeaves === 'function' && clusterId != null) {
              source.getClusterLeaves(clusterId, 8, 0, (err, leaves) => {
                if (err || !leaves) return;
                const clusterEvents = leaves.map((leaf) => {
                  const evId = String(leaf.properties?.eventId || leaf.id || '');
                  return eventLookupRef.current.get(evId) || leaf.properties;
                }).filter(Boolean);
                clearHoverState(map);
                setHoveredCity(null);
                setHoveredEvent(null);
                setHoveredConnection(null);
                setHoveredCluster({
                  clusterId,
                  count: pointCount,
                  screenX: point.x,
                  screenY: point.y,
                  events: clusterEvents,
                });
              });
              map.getCanvas().style.cursor = 'pointer';
              return;
            }
          }
        }

        // 3. Check Single Event Markers
        const eventLayers = ['mira-event-points', 'mira-event-labels'].filter((id) => map.getLayer(id));
        if (eventLayers.length > 0) {
          const eventFeatures = map.queryRenderedFeatures(bbox, { layers: eventLayers });
          if (eventFeatures.length > 0) {
            const feat = eventFeatures[0];
            const eventId = String(feat.properties?.eventId || feat.id || '');
            const record = eventLookupRef.current.get(eventId) ||
              (events || []).find((e) => String(e.id) === eventId) ||
              (allEvents || []).find((e) => String(e.id) === eventId);
            if (record) {
              clearHoverState(map);
              setHoveredCity(null);
              setHoveredCluster(null);
              setHoveredConnection(null);
              const media = getEventMedia(record);
              const relatedIds = record.relatedEvents || [];
              const relatedDetails = relatedIds.map((relId) => {
                const relEv = eventLookupRef.current.get(String(relId)) || (allEvents || []).find((e) => String(e.id) === String(relId));
                if (!relEv) return null;
                const narrative = getHistoricalConnectionNarrative(record, relEv);
                return {
                  id: relEv.id,
                  title: relEv.title,
                  year: relEv.year,
                  relationType: narrative.relationType,
                  narrative: narrative.narrative,
                };
              }).filter(Boolean);

              const imageUrl = record.imageUrl || record.image || media?.imageUrl || feat.properties?.imageUrl || null;
              const imageCaption = record.imageCaption || media?.imageCaption || feat.properties?.imageCaption || record.title || '';

              setHoveredEvent({
                ...record,
                screenX: point.x,
                screenY: point.y,
                imageUrl,
                imageCaption,
                hasImage: Boolean(imageUrl),
                relatedDetails,
              });
              map.getCanvas().style.cursor = 'pointer';
              return;
            }
          }
        }

        // 4. Check Connection Endpoints and Lines
        const endpointLayers = ['mira-event-connection-endpoints-point', 'mira-event-connection-endpoints-label'].filter((id) => map.getLayer(id));
        if (endpointLayers.length > 0) {
          const endpointFeatures = map.queryRenderedFeatures(bbox, { layers: endpointLayers });
          if (endpointFeatures.length > 0) {
            const props = endpointFeatures[0].properties || {};
            clearHoverState(map);
            setHoveredCity(null);
            setHoveredCluster(null);
            setHoveredEvent(null);
            setHoveredConnection({
              connectionId: `${props.originId}:::${props.eventId}`,
              sourceId: props.originId,
              targetId: props.eventId,
              sourceTitle: props.originTitle,
              targetTitle: props.title,
              sourceYear: Number(props.originYear),
              targetYear: Number(props.year),
              narrative: props.narrative,
              relationType: props.relationType,
              yearsSpan: Number(props.yearsSpan),
              screenX: point.x,
              screenY: point.y,
            });
            map.getCanvas().style.cursor = 'pointer';
            return;
          }
        }

        const connLayers = ['mira-event-connections-hit', 'mira-event-connections-glow'].filter((id) => map.getLayer(id));
        if (connLayers.length > 0) {
          const connFeatures = map.queryRenderedFeatures(bbox, { layers: connLayers });
          if (connFeatures.length > 0) {
            const props = connFeatures[0].properties || {};
            clearHoverState(map);
            setHoveredCity(null);
            setHoveredCluster(null);
            setHoveredEvent(null);
            setHoveredConnection({
              connectionId: props.connectionId,
              sourceId: props.sourceId,
              targetId: props.targetId,
              sourceTitle: props.sourceTitle,
              targetTitle: props.targetTitle,
              sourceYear: props.sourceYear,
              targetYear: props.targetYear,
              narrative: props.narrative,
              relationType: props.relationType,
              yearsSpan: props.yearsSpan,
              screenX: point.x,
              screenY: point.y,
            });
            map.getCanvas().style.cursor = 'pointer';
            return;
          }
        }

        const routeLayers = ['mira-trade-routes-core', 'mira-trade-routes-glow'].filter((id) => map.getLayer(id));
        if (routeLayers.length > 0) {
          const routeFeatures = map.queryRenderedFeatures(bbox, { layers: routeLayers });
          if (routeFeatures.length > 0) {
            const props = routeFeatures[0].properties || {};
            clearHoverState(map);
            setHoveredCity(null);
            setHoveredCluster(null);
            setHoveredEvent(null);
            setHoveredConnection(null);
            setHoveredTribe(null);
            setHoveredTradeRoute(props);
            setHoverPosition(point);
            map.getCanvas().style.cursor = 'pointer';
            return;
          }
        }

        const tribeLayers = ['mira-tribes-circles', 'mira-tribes-squares', 'mira-tribes-labels'].filter((id) => map.getLayer(id));
        if (tribeLayers.length > 0) {
          const tribeFeatures = map.queryRenderedFeatures(bbox, { layers: tribeLayers });
          if (tribeFeatures.length > 0) {
            const props = tribeFeatures[0].properties || {};
            clearHoverState(map);
            setHoveredCity(null);
            setHoveredCluster(null);
            setHoveredEvent(null);
            setHoveredConnection(null);
            setHoveredTradeRoute(null);
            setHoveredTribe(props);
            setHoverPosition(point);
            map.getCanvas().style.cursor = 'pointer';
            return;
          }
        }

        // Clear marker/connection/route/tribe hovers if cursor moved to empty area
        if (hoveredCityRef.current) setHoveredCity(null);
        if (hoveredEventRef.current) setHoveredEvent(null);
        if (hoveredClusterRef.current) setHoveredCluster(null);
        if (hoveredConnectionRef.current) setHoveredConnection(null);
        if (hoveredTradeRouteRef.current) setHoveredTradeRoute(null);
        if (hoveredTribeRef.current) setHoveredTribe(null);

        // 5. Check Polities
        if (selectedPolity) {
          map.getCanvas().style.cursor = '';
          return;
        }

        if (map.getLayer('mira-political-fill')) {
          const polityFeatures = map.queryRenderedFeatures(point, { layers: ['mira-political-fill'] });
          if (polityFeatures.length > 0) {
            const chosenFeature = polityFeatures.find((f) => {
              const n = String(f.properties?.Name || '');
              return !n.startsWith('(') && !n.endsWith(')');
            }) || polityFeatures[0];
            if (chosenFeature) {
              const properties = chosenFeature.properties || {};
              const group = String(properties.__miraPolityKey || properties.SeshatID || properties.Name || 'unknown');
              if (hoveredGroupRef.current !== group) {
                clearPreviousHover();
                const ids = activeFeatureIdsRef.current.get(group) || [chosenFeature.id];
                ids.forEach((id) => {
                  try { map.setFeatureState({ source: 'mira-political-units', id }, { hover: true }); } catch (error) { /* style reload */ }
                });
                hoveredIdsRef.current = ids;
                hoveredGroupRef.current = group;
              }
              const moveCoords = event.lngLat ? [event.lngLat.lng, event.lngLat.lat] : null;
              setHoveredPolity({
                group,
                name: historicalName(properties.Name, moveCoords),
                interval: dateRangeLabel(properties),
                source: properties.Wikipedia ? 'Cliopatria · ссылка на Википедию' : 'Cliopatria',
              });
              setHoverPosition({ x: point.x, y: point.y });
              map.getCanvas().style.cursor = 'pointer';
              return;
            }
          }
        }

        clearHoverState(map);
        map.getCanvas().style.cursor = '';
      };

      const handleGlobalMouseOut = () => {
        if (isOverHoverCardRef.current) return;
        clearHoverState(map);
        clearAllTransientHovers();
        map.getCanvas().style.cursor = '';
      };

      const handleMapNavigationStart = () => {
        clearAllTransientHovers();
        map.getCanvas().style.cursor = '';
      };

      map.on('mousemove', handleGlobalMouseMove);
      map.on('mouseout', handleGlobalMouseOut);
      map.on('movestart', handleMapNavigationStart);
      map.on('dragstart', handleMapNavigationStart);
      map.on('zoomstart', handleMapNavigationStart);
      map.on('rotatestart', handleMapNavigationStart);
      map.on('pitchstart', handleMapNavigationStart);
      if (map.getLayer('mira-city-points')) map.on('click', 'mira-city-points', handleCityClick);
      if (map.getLayer('mira-city-labels')) map.on('click', 'mira-city-labels', handleCityClick);
      if (map.getLayer('mira-event-points')) map.on('click', 'mira-event-points', handleEventClick);
      if (map.getLayer('mira-event-labels')) map.on('click', 'mira-event-labels', handleEventClick);
      if (map.getLayer('mira-event-clusters')) map.on('click', 'mira-event-clusters', handleClusterClick);
      if (map.getLayer('mira-event-cluster-count')) map.on('click', 'mira-event-cluster-count', handleClusterClick);
      if (map.getLayer('mira-event-connections-hit')) map.on('click', 'mira-event-connections-hit', handleConnectionClick);
      if (map.getLayer('mira-event-connection-endpoints-point')) map.on('click', 'mira-event-connection-endpoints-point', handleConnectionEndpointClick);
      if (map.getLayer('mira-event-connection-endpoints-label')) map.on('click', 'mira-event-connection-endpoints-label', handleConnectionEndpointClick);
      const handleRussiaPersonClick = (clickEvent) => {
        const feature = clickEvent.features?.[0];
        const personId = feature?.properties?.id;
        if (!personId) return;
        const found = RUSSIA_PERSONS.find((p) => p.id === personId);
        if (found) {
          clickEvent.originalEvent?.stopPropagation?.();
          onSelectPersonRef.current?.(found);
        }
      };

      const handleRussiaArtifactClick = (clickEvent) => {
        const feature = clickEvent.features?.[0];
        const artifactId = feature?.properties?.id;
        if (!artifactId) return;
        const found = RUSSIA_ARTIFACTS.find((a) => a.id === artifactId);
        if (found) {
          clickEvent.originalEvent?.stopPropagation?.();
          onSelectArtifactRef.current?.(found);
        }
      };

      if (map.getLayer('mira-russia-persons-points')) map.on('click', 'mira-russia-persons-points', handleRussiaPersonClick);
      if (map.getLayer('mira-russia-persons-labels')) map.on('click', 'mira-russia-persons-labels', handleRussiaPersonClick);
      if (map.getLayer('mira-russia-artifacts-points')) map.on('click', 'mira-russia-artifacts-points', handleRussiaArtifactClick);
      if (map.getLayer('mira-russia-artifacts-labels')) map.on('click', 'mira-russia-artifacts-labels', handleRussiaArtifactClick);
      if (map.getLayer('mira-tribes-circles')) map.on('click', 'mira-tribes-circles', handleTribeClick);
      if (map.getLayer('mira-tribes-squares')) map.on('click', 'mira-tribes-squares', handleTribeClick);
      if (map.getLayer('mira-tribes-labels')) map.on('click', 'mira-tribes-labels', handleTribeClick);
      if (map.getLayer('mira-political-fill')) map.on('click', 'mira-political-fill', handlePolityClick);
      map.on('click', handleBackgroundClick);

      layerEventCleanupRef.current = () => {
        map.off('mousemove', handleGlobalMouseMove);
        map.off('mouseout', handleGlobalMouseOut);
        map.off('movestart', handleMapNavigationStart);
        map.off('dragstart', handleMapNavigationStart);
        map.off('zoomstart', handleMapNavigationStart);
        map.off('rotatestart', handleMapNavigationStart);
        map.off('pitchstart', handleMapNavigationStart);
        if (map.getLayer('mira-city-points')) map.off('click', 'mira-city-points', handleCityClick);
        if (map.getLayer('mira-city-labels')) map.off('click', 'mira-city-labels', handleCityClick);
        if (map.getLayer('mira-event-points')) map.off('click', 'mira-event-points', handleEventClick);
        if (map.getLayer('mira-event-labels')) map.off('click', 'mira-event-labels', handleEventClick);
        if (map.getLayer('mira-event-clusters')) map.off('click', 'mira-event-clusters', handleClusterClick);
        if (map.getLayer('mira-event-cluster-count')) map.off('click', 'mira-event-cluster-count', handleClusterClick);
        if (map.getLayer('mira-event-connections-hit')) map.off('click', 'mira-event-connections-hit', handleConnectionClick);
        if (map.getLayer('mira-event-connection-endpoints-point')) map.off('click', 'mira-event-connection-endpoints-point', handleConnectionEndpointClick);
        if (map.getLayer('mira-event-connection-endpoints-label')) map.off('click', 'mira-event-connection-endpoints-label', handleConnectionEndpointClick);
        if (map.getLayer('mira-russia-persons-points')) map.off('click', 'mira-russia-persons-points', handleRussiaPersonClick);
        if (map.getLayer('mira-russia-persons-labels')) map.off('click', 'mira-russia-persons-labels', handleRussiaPersonClick);
        if (map.getLayer('mira-russia-artifacts-points')) map.off('click', 'mira-russia-artifacts-points', handleRussiaArtifactClick);
        if (map.getLayer('mira-russia-artifacts-labels')) map.off('click', 'mira-russia-artifacts-labels', handleRussiaArtifactClick);
        if (map.getLayer('mira-tribes-circles')) map.off('click', 'mira-tribes-circles', handleTribeClick);
        if (map.getLayer('mira-tribes-squares')) map.off('click', 'mira-tribes-squares', handleTribeClick);
        if (map.getLayer('mira-tribes-labels')) map.off('click', 'mira-tribes-labels', handleTribeClick);
        if (map.getLayer('mira-political-fill')) map.off('click', 'mira-political-fill', handlePolityClick);
        map.off('click', handleBackgroundClick);
      };
    };

    const handleStyleLoad = () => {
      if (disposed) return;
      try {
        if (typeof map.setProjection === 'function') map.setProjection({ type: 'globe' });
        // Cyrillic basemap labels: applied for the OpenFreeMap style, the OHM style and every
        // manual basemap switch, before the epoch palette touches the same layers.
        applyRussianLabelLayer(map);
        if (typeof map.setFog === 'function' && baseStyleRef.current === 'dark') {
          map.setFog({
            color: '#091018',
            'high-color': '#15202d',
            'space-color': '#02050a',
            'horizon-blend': 0.035,
            'star-intensity': 0.22,
          });
        }
        if (baseStyleRef.current === 'dark') {
          applyEpochAdaptivePalette(map, selectedYearRef.current);
          setModernContextVisibility(map, selectedYearRef.current, modernStylePropertiesRef.current);
          const epochTheme = getEpochCartographyConfig(selectedYearRef.current);
          modernVisibilityRef.current = `${epochTheme.id}:${Number(selectedYearRef.current) < 1850}:${Number(selectedYearRef.current) < 1920}:${Number(selectedYearRef.current) < 1991}`;
        } else {
          applyHistoricalMapPalette(map);
          addHistoricalBasemapDateFilter(map, selectedYearRef.current, baseOHMFiltersRef.current);
          modernVisibilityRef.current = null;
        }
        installPrototypeLayers(map);
        attachLayerHandlers();
        setMapError('');
        setMapReady(true);
        // Измерение холодного старта (TODO): отметка времени от старта страницы до первого готового кадра.
        if (!coldStartLoggedRef.current) {
          coldStartLoggedRef.current = true;
          console.debug(`[Atlas] холодный старт: карта готова · performance.now ${performance.now().toFixed(0)} мс`);
        }
        setStyleRevision((value) => value + 1);
        updateViewport();
      } catch (error) {
        setMapError(error.message || 'Не удалось подготовить картографические слои');
      }
    };
    const handleMapError = (event) => {
      if (!map.isStyleLoaded()) setMapError(event.error?.message || 'Не удалось загрузить стиль карты');
    };

    map.on('style.load', handleStyleLoad);
    map.on('error', handleMapError);
    map.on('moveend', updateViewport);
    map.on('zoomend', updateViewport);

    return () => {
      disposed = true;
      if (layerEventCleanupRef.current) layerEventCleanupRef.current();
      map.off('style.load', handleStyleLoad);
      map.off('error', handleMapError);
      map.off('moveend', updateViewport);
      map.off('zoomend', updateViewport);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Crossfade between time slices: the source keeps the previous slice visible while a
  // new package loads; when prepared polygons change we briefly dip opacity, swap data,
  // and rise back over ~420ms total. Rapid ticks that arrive mid-fade replace without fade.
  const polityFadeRef = useRef({ active: false, timer: 0 });
  const lastPolityApplyRef = useRef({ revision: null, hasData: false });

  useEffect(() => () => {
    if (polityFadeRef.current.timer) window.clearTimeout(polityFadeRef.current.timer);
    polityFadeRef.current.timer = 0;
    polityFadeRef.current.active = false;
  }, []);

  useEffect(() => {
    if (!mapReady || !loadedShard) return undefined;
    const map = mapRef.current;
    const source = map?.getSource('mira-political-units');
    if (!source) return undefined;
    const applySlice = () => {
      clearFeatureStates(map, hoveredIdsRef.current, 'hover');
      hoveredIdsRef.current = [];
      setHoveredPolity(null);
      activeFeatureIdsRef.current = preparedPolities.featureIdsByPolity;
      source.setData(preparedPolities.data);
      lastPolityApplyRef.current = { revision: styleRevision, hasData: true };
    };
    const pendingFade = polityFadeRef.current;
    const cancelFade = () => {
      if (pendingFade.timer) window.clearTimeout(pendingFade.timer);
      pendingFade.timer = 0;
      pendingFade.active = false;
    };
    const firstApply = lastPolityApplyRef.current.revision !== styleRevision || !lastPolityApplyRef.current.hasData;
    if (firstApply || prefersReducedMotion() || pendingFade.active) {
      // Initial paint, style reload, reduced motion, or a tick faster than the previous fade: swap instantly.
      cancelFade();
      setPolityOpacityFactor(map, 1);
      applySlice();
      return undefined;
    }
    pendingFade.active = true;
    setPolityOpacityFactor(map, POLITY_CROSSFADE_LOW_FACTOR);
    pendingFade.timer = window.setTimeout(() => {
      pendingFade.timer = 0;
      if (mapRef.current !== map) {
        pendingFade.active = false;
        return;
      }
      applySlice();
      setPolityOpacityFactor(map, 1);
      window.setTimeout(() => { pendingFade.active = false; }, POLITY_CROSSFADE_RISE_MS);
    }, POLITY_CROSSFADE_DIP_MS);
    return undefined;
  }, [loadedShard, mapReady, preparedPolities, styleRevision]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    if (baseStyle === 'ohm') addHistoricalBasemapDateFilter(map, selectedYear, baseOHMFiltersRef.current);
    else {
      const epochTheme = getEpochCartographyConfig(selectedYear);
      const nextModernVisibility = `${epochTheme.id}:${Number(selectedYear) < 1850}:${Number(selectedYear) < 1920}:${Number(selectedYear) < 1991}`;
      if (modernVisibilityRef.current !== nextModernVisibility) {
        setModernContextVisibility(map, selectedYear, modernStylePropertiesRef.current);
        applyEpochAdaptivePalette(map, selectedYear);
        modernVisibilityRef.current = nextModernVisibility;
      }
    }
  }, [baseStyle, mapReady, selectedYear, styleRevision]);

  // Event entry flash: features whose event newly enters the visible year window get a
  // justEntered timestamp property, a short CSS pulse overlay, and a transient caption.
  const visibleEventIdsRef = useRef(null);
  const eventPulsesRef = useRef([]);
  const entryCaptionTimerRef = useRef(0);
  const [entryCaption, setEntryCaption] = useState(null);

  useEffect(() => () => {
    eventPulsesRef.current.forEach((pulse) => {
      window.clearTimeout(pulse.timer);
      try {
        pulse.marker.remove();
      } catch (error) {
        // The map container may already be gone.
      }
    });
    eventPulsesRef.current = [];
    if (entryCaptionTimerRef.current) window.clearTimeout(entryCaptionTimerRef.current);
  }, []);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    const source = map?.getSource('mira-events');
    if (!source) return;
    const prepared = eventFeatureCollection(events);
    eventLookupRef.current = prepared.eventLookup;
    const nextIds = new Set();
    prepared.data.features.forEach((feature) => nextIds.add(String(feature.id)));
    const previousIds = visibleEventIdsRef.current;
    // The first window after map startup seeds the baseline without flashing.
    const entering = previousIds
      ? prepared.data.features.filter((feature) => !previousIds.has(String(feature.id)))
      : [];
    visibleEventIdsRef.current = nextIds;
    if (entering.length) {
      const enteredAt = Date.now();
      entering.forEach((feature) => {
        feature.properties = { ...feature.properties, __miraJustEntered: enteredAt };
      });
      if (!prefersReducedMotion()) {
        entering.slice(0, 8).forEach((feature) => {
          const element = document.createElement('div');
          element.className = 'mira-event-pulse';
          element.setAttribute('aria-hidden', 'true');
          element.appendChild(document.createElement('span'));
          const marker = new Marker({ element }).setLngLat(feature.geometry.coordinates).addTo(map);
          const pulse = {
            marker,
            timer: window.setTimeout(() => {
              window.clearTimeout(pulse.timer);
              eventPulsesRef.current = eventPulsesRef.current.filter((item) => item !== pulse);
              try {
                marker.remove();
              } catch (error) {
                // Marker may already be detached with the map.
              }
            }, 650),
          };
          eventPulsesRef.current.push(pulse);
        });
      }
      const titles = entering.map((feature) => feature.properties.title).filter(Boolean).slice(0, 2);
      if (titles.length) {
        const captionAt = Date.now();
        setEntryCaption({ at: captionAt, titles });
        if (entryCaptionTimerRef.current) window.clearTimeout(entryCaptionTimerRef.current);
        entryCaptionTimerRef.current = window.setTimeout(() => {
          setEntryCaption((current) => (current && current.at === captionAt ? null : current));
        }, 2500);
      }
    }
    source.setData(prepared.data);
  }, [events, mapReady, styleRevision]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    const source = map?.getSource('mira-event-connections');
    if (!source) return;
    const activeId = hoveredEvent?.id || selectedMapEvent?.id || null;
    const connGeoJson = buildEventConnectionsGeoJson(events, allEvents, activeId);
    source.setData(connGeoJson);

    const endpointsSource = map?.getSource('mira-event-connection-endpoints');
    if (endpointsSource) {
      const endpointsGeoJson = buildConnectionEndpointsGeoJson(events, allEvents, activeId);
      endpointsSource.setData(endpointsGeoJson);
    }
  }, [allEvents, events, hoveredEvent?.id, mapReady, selectedMapEvent?.id, styleRevision]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    const citiesSource = map?.getSource('mira-cities');
    if (citiesSource) {
      citiesSource.setData(getCitiesFeatureCollection(selectedYear));
    }
    const terrSource = map?.getSource('mira-historical-territories');
    if (terrSource) {
      terrSource.setData(getHistoricalTerritoriesFeatureCollection(selectedYear));
    }
  }, [mapReady, selectedYear, styleRevision]);

  const tradeRoutesVisible = mapLayers ? (mapLayers.tradeRoutes !== false) : true;
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    const routesSource = map.getSource('mira-historical-trade-routes');
    if (routesSource) {
      if (tradeRoutesVisible) {
        routesSource.setData(buildHistoricalRoutesGeoJson(selectedYear));
      } else {
        routesSource.setData(EMPTY_FEATURE_COLLECTION);
      }
    }
  }, [mapReady, selectedYear, styleRevision, tradeRoutesVisible]);

  const indigenousTribesVisible = mapLayers ? (mapLayers.indigenousTribes !== false) : true;
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    const tribesSource = map.getSource('mira-indigenous-tribes');
    if (tribesSource) {
      if (indigenousTribesVisible) {
        tribesSource.setData(buildIndigenousPeoplesGeoJson(selectedYear));
      } else {
        tribesSource.setData(EMPTY_FEATURE_COLLECTION);
      }
    }
  }, [mapReady, selectedYear, styleRevision, indigenousTribesVisible]);

  const russiaTerritoriesVisible = mapLayers ? (mapLayers.russiaTerritories !== false) : true;
  const russiaPersonsVisible = mapLayers ? (mapLayers.russiaPersons !== false) : true;
  const russiaArtifactsVisible = mapLayers ? (mapLayers.russiaArtifacts !== false) : true;

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;

    const terrSource = map.getSource('mira-russia-territories');
    if (terrSource) {
      terrSource.setData(
        russiaTerritoriesVisible
          ? buildTerritoriesGeoJson(RUSSIA_ALL_TERRITORIES, selectedYear)
          : EMPTY_FEATURE_COLLECTION
      );
    }

    const personsSource = map.getSource('mira-russia-persons');
    if (personsSource) {
      personsSource.setData(
        russiaPersonsVisible
          ? buildPersonsGeoJson(RUSSIA_PERSONS, selectedYear)
          : EMPTY_FEATURE_COLLECTION
      );
    }

    const artifactsSource = map.getSource('mira-russia-artifacts');
    if (artifactsSource) {
      artifactsSource.setData(
        russiaArtifactsVisible
          ? buildArtifactsGeoJson(RUSSIA_ARTIFACTS, selectedYear)
          : EMPTY_FEATURE_COLLECTION
      );
    }
  }, [
    mapReady,
    selectedYear,
    styleRevision,
    russiaTerritoriesVisible,
    russiaPersonsVisible,
    russiaArtifactsVisible,
  ]);

  const eurasiaArchiveVisible = Boolean(mapLayers?.eurasiaArchive);
  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    const currentArchivalMap = getClosestArchivalMapForYear(selectedYear);
    const sourceId = 'mira-eurasia-archival-image';
    const layerId = 'mira-eurasia-archival-raster';

    if (!eurasiaArchiveVisible) {
      if (map.getLayer(layerId)) map.setLayoutProperty(layerId, 'visibility', 'none');
      return;
    }

    const [west, south, east, north] = currentArchivalMap.bounds;
    const coordinates = [
      [west, north],
      [east, north],
      [east, south],
      [west, south],
    ];

    if (!map.getSource(sourceId)) {
      try {
        map.addSource(sourceId, {
          type: 'image',
          url: currentArchivalMap.tileOrImageUrl,
          coordinates,
        });
      } catch (e) {
        // ignore
      }
    }

    if (!map.getLayer(layerId) && map.getSource(sourceId)) {
      try {
        const beforeLayerId = map.getLayer('mira-political-fill') ? 'mira-political-fill' : undefined;
        map.addLayer({
          id: layerId,
          type: 'raster',
          source: sourceId,
          paint: {
            'raster-opacity': 0.72,
            'raster-fade-duration': 300,
          },
        }, beforeLayerId);
      } catch (e) {
        // ignore
      }
    } else if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', 'visible');
    }
  }, [eurasiaArchiveVisible, mapReady, selectedYear, styleRevision]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const archiveContextActive = isArchiveCityFocus && archiveDateMatches;
    if (!archiveContextActive) {
      if (archiveStyleAutoAppliedRef.current && !manualBasemapOverrideRef.current && baseStyle === 'ohm') {
        baseStyleRef.current = 'dark';
        setBaseStyle('dark');
        setMapReady(false);
        setMapError('');
        setMapStylePreservingView(map, OPENFREEMAP_DARK_STYLE);
      }
      archiveStyleAutoAppliedRef.current = false;
      manualBasemapOverrideRef.current = false;
      return;
    }
    if (manualBasemapOverrideRef.current) return;
    if (baseStyle === 'ohm') {
      archiveStyleAutoAppliedRef.current = true;
      return;
    }
    archiveStyleAutoAppliedRef.current = true;
    baseStyleRef.current = 'ohm';
    setBaseStyle('ohm');
    setMapReady(false);
    setMapError('');
    setMapStylePreservingView(map, OPENHISTORICALMAP_STYLE);
  }, [archiveDateMatches, baseStyle, isArchiveCityFocus, mapReady]);

  useEffect(() => {
    const pending = pendingCameraActionRef.current;
    if (!mapReady || !pending) return;
    window.requestAnimationFrame(() => {
      if (pendingCameraActionRef.current !== pending || cameraCommandIdRef.current !== pending.commandId) return;
      pendingCameraActionRef.current = null;
      if (mapRef.current) pending.run();
    });
  }, [mapReady, styleRevision]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map) return;
    ['mira-political-fill', 'mira-political-outline', 'mira-historical-territory-labels'].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', boundariesVisible ? 'visible' : 'none');
    });
    ['mira-event-points', 'mira-event-labels'].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', eventsVisible ? 'visible' : 'none');
    });
    if (map.getLayer('mira-event-photo-beacons')) {
      const photosVisible = eventsVisible && (mapLayers?.photos !== false);
      map.setLayoutProperty('mira-event-photo-beacons', 'visibility', photosVisible ? 'visible' : 'none');
    }
    const connectionsVisible = eventsVisible && (mapLayers?.connections !== false);
    [
      'mira-event-connections-glow',
      'mira-event-connections-core',
      'mira-event-connections-hit',
      'mira-event-connection-endpoints-point',
      'mira-event-connection-endpoints-label',
    ].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', connectionsVisible ? 'visible' : 'none');
    });
    const isCitiesVisible = mapLayers ? (mapLayers.cities !== false && citiesVisible) : citiesVisible;
    ['mira-city-points', 'mira-city-labels'].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', isCitiesVisible ? 'visible' : 'none');
    });
    ['mira-trade-routes-glow', 'mira-trade-routes-core', 'mira-trade-routes-label'].forEach((id) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', tradeRoutesVisible ? 'visible' : 'none');
    });
  }, [boundariesVisible, citiesVisible, eventsVisible, mapLayers?.cities, mapLayers?.connections, mapLayers?.photos, mapLayers?.tradeRoutes, mapReady, styleRevision, tradeRoutesVisible]);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || baseStyle !== 'dark' || !map || typeof map.setFog !== 'function' || !mapLayers) return;
    const atmosphereEnabled = mapLayers.atmosphere === true;
    const starsEnabled = mapLayers.stars !== false;
    map.setFog(atmosphereEnabled || starsEnabled ? {
      range: [0.5, 8],
      color: atmosphereEnabled ? 'rgb(188, 214, 234)' : 'rgb(40, 55, 68)',
      'high-color': atmosphereEnabled ? 'rgb(36, 92, 154)' : 'rgb(29, 46, 60)',
      'space-color': 'rgb(6, 11, 18)',
      'horizon-blend': atmosphereEnabled ? 0.08 : 0.015,
      'star-intensity': starsEnabled ? 0.22 : 0,
    } : null);
  }, [baseStyle, mapLayers?.atmosphere, mapLayers?.stars, mapReady, styleRevision]);

  const handleBasemapToggle = () => {
    const map = mapRef.current;
    if (!map) return;
    const next = baseStyleRef.current === 'dark' ? 'ohm' : 'dark';
    manualBasemapOverrideRef.current = true;
    baseStyleRef.current = next;
    setBaseStyle(next);
    setMapReady(false);
    setMapError('');
    setMapStylePreservingView(map, next === 'dark' ? OPENFREEMAP_DARK_STYLE : OPENHISTORICALMAP_STYLE);
  };

  const focusRome = useCallback(() => {
    onYearChange(-30);
    setSelectedMapEvent(null);
    setArchiveOpen(false);
    archiveStyleAutoAppliedRef.current = false;
    manualBasemapOverrideRef.current = false;
    const commandId = cameraCommandIdRef.current + 1;
    cameraCommandIdRef.current = commandId;
    const map = mapRef.current;
    if (!map) return;
    const focusCamera = () => animateCamera(map, { center: ROME_CENTER, zoom: 11.2, pitch: 18, bearing: 0, duration: 1700, curve: 1.5, speed: 1.06 });
    if (baseStyleRef.current !== 'ohm') {
      pendingCameraActionRef.current = { commandId, run: focusCamera };
      baseStyleRef.current = 'ohm';
      setBaseStyle('ohm');
      setMapReady(false);
      setMapError('');
      setMapStylePreservingView(map, OPENHISTORICALMAP_STYLE);
      return;
    }
    pendingCameraActionRef.current = null;
    focusCamera();
  }, [onYearChange]);

  useEffect(() => {
    if (romeFocusRequest <= lastRomeFocusRequestRef.current || !mapReady) return;
    lastRomeFocusRequestRef.current = romeFocusRequest;
    focusRome();
  }, [focusRome, mapReady, romeFocusRequest]);

  const focusWorld = useCallback(() => {
    cameraCommandIdRef.current += 1;
    pendingCameraActionRef.current = null;
    animateCamera(mapRef.current, { center: [21, 34], zoom: 1.7, pitch: 0, bearing: 0, duration: 1150, curve: 1.35, speed: 1.08 });
  }, []);

  useEffect(() => {
    if (worldFocusRequest <= lastWorldFocusRequestRef.current || !mapReady) return;
    lastWorldFocusRequestRef.current = worldFocusRequest;
    focusWorld();
  }, [focusWorld, mapReady, worldFocusRequest]);

  const focusedLocation = useAtlasStore((state) => state.focusedLocation);
  const setFocusedLocation = useAtlasStore((state) => state.setFocusedLocation);
  useEffect(() => {
    if (!focusedLocation) return;
    const target = focusedLocation;
    setFocusedLocation(null);

    const { center, zoom = 6.5, year } = target;
    if (Number.isFinite(year) && year !== selectedYearRef.current) {
      onYearChange(year);
    }
    if (!center || !Array.isArray(center) || center.length < 2) return;
    const lng = Number(center[0]);
    const lat = Number(center[1]);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
      console.warn('[MapLibreAtlasPrototype] Ignored focusedLocation with invalid coordinates:', center);
      return;
    }
    const safeCenter = [lng, lat];
    const safeZoom = Number.isFinite(Number(zoom)) ? Number(zoom) : 6.5;

    cameraCommandIdRef.current += 1;
    const commandId = cameraCommandIdRef.current;
    const fly = () => {
      const map = mapRef.current;
      if (!map) return;
      animateCamera(map, {
        center: safeCenter,
        zoom: safeZoom,
        duration: 1350,
        curve: 1.4,
      });
    };

    if (!mapReady || !mapRef.current) {
      pendingCameraActionRef.current = { commandId, run: fly };
      return;
    }

    pendingCameraActionRef.current = null;
    fly();
  }, [focusedLocation, mapReady, onYearChange, setFocusedLocation]);

  const flyToRome = () => focusRome();

  const returnToAtlas = () => {
    if (onReturn) onReturn();
    else window.location.assign('/');
  };

  const currentYearLabel = formatHistoricalYear(selectedYear);
  const epochCartography = useMemo(() => getEpochCartographyConfig(selectedYear), [selectedYear]);
  const closestArchivalMap = useMemo(() => getClosestArchivalMapForYear(selectedYear), [selectedYear]);
  const currentBasemapLabel = baseStyle === 'dark'
    ? `${epochCartography.badge} · ${epochCartography.name}`
    : 'OpenHistoricalMap · датированные тайлы';
  // Счётчик догружается только на первом экране: как план выполнен, он исчезает навсегда.
  const coldStartLabel = coldStart && !coldStart.isComplete
    ? `Готовим данные эпохи… ${coldStart.loaded}/${coldStart.total} · `
    : '';
  const boundaryMessage = boundaryError
    ? boundaryError
    : boundaryLoading
      ? `${coldStartLabel}Загружаются исходные полигоны для ${currentYearLabel}…`
      : preparedPolities.data.features.length
        ? `${preparedPolities.data.features.length} датированных геометрий · Cliopatria`
        : `Нет покрытия Cliopatria для ${currentYearLabel}`;

  useEffect(() => {
    if (typeof onBoundaryCoverage === 'function') onBoundaryCoverage(boundaryMessage);
  }, [boundaryMessage, onBoundaryCoverage]);

  return (
    <main className={`maplibre-prototype${embedded ? ' maplibre-prototype--embedded' : ''}`} aria-label="Интерактивный исторический атлас MIRA">
      <div ref={mapElementRef} className="maplibre-prototype__map" aria-label="Интерактивная историческая карта мира" />

      <header className="maplibre-prototype__topbar">
        <div className="maplibre-prototype__brand">
          <span className="maplibre-prototype__eyebrow">MIRA · КАРТОГРАФИЧЕСКИЙ ПРОТОТИП</span>
          <strong>История на карте</strong>
          <small>{currentYearLabel}</small>
        </div>
        <div className="maplibre-prototype__actions">
          <button
            type="button"
            className={`maplibre-prototype__button${timelineOpen ? ' maplibre-prototype__button--gold' : ' maplibre-prototype__button--quiet'}`}
            onClick={() => setTimelineOpen((v) => !v)}
            title="Открыть или свернуть выдвижную шкалу времени"
          >
            <Clock3 size={15} /> Шкала времени
          </button>
          <button type="button" className="maplibre-prototype__button maplibre-prototype__button--gold" onClick={() => { setTutorEvent(null); setIsTutorOpen(true); }} title="Открыть интерактивного ИИ-педагога для подготовки к урокам и экзаменам">
            <BrainCircuit size={15} /> ИИ-педагог
          </button>
          <button type="button" className="maplibre-prototype__button maplibre-prototype__button--quiet" onClick={handleBasemapToggle} title="Сравнить современную подложку с OpenHistoricalMap">
            <Layers3 size={15} /> {baseStyle === 'dark' ? 'Тест: исторические тайлы' : 'Вернуть тёмную подложку'}
          </button>
          <button type="button" className="maplibre-prototype__button maplibre-prototype__button--gold" onClick={flyToRome}>
            <MapPinned size={15} /> Рим · 30 до н. э.
          </button>
          <button type="button" className="maplibre-prototype__button maplibre-prototype__button--quiet" onClick={returnToAtlas}>
            <ArrowLeft size={15} /> Прежний глобус
          </button>
        </div>
      </header>

      <section className="maplibre-prototype__layer-panel" aria-label="Картографические слои">
        <p className="maplibre-prototype__panel-title">СЛОИ И ДАННЫЕ</p>
        <button
          type="button"
          className="maplibre-prototype__layer-toggle maplibre-prototype__layer-toggle--ai"
          onClick={() => { setTutorEvent(null); setIsTutorOpen(true); }}
          title="Открыть интерактивного ИИ-педагога MIRA (ЕГЭ/ОГЭ/Уроки)"
        >
          <span className="maplibre-prototype__ai-swatch"><BrainCircuit size={13} /></span> ИИ-педагог <small>AI</small>
        </button>
        <button type="button" className={`maplibre-prototype__layer-toggle${boundariesVisible ? ' is-active' : ''}`} onClick={() => setBoundariesVisible((value) => !value)} aria-pressed={boundariesVisible}>
          <span className="maplibre-prototype__layer-swatch" /> Исторические территории <small>{boundaryLoading ? '…' : preparedPolities.data.features.length}</small>
        </button>
        <button type="button" className={`maplibre-prototype__layer-toggle${eventsVisible ? ' is-active' : ''}`} onClick={() => setEventsVisible((value) => !value)} aria-pressed={eventsVisible}>
          <span className="maplibre-prototype__event-swatch" /> События <small>{events.length}</small>
        </button>
        <button type="button" className={`maplibre-prototype__layer-toggle${citiesVisible ? ' is-active' : ''}`} onClick={() => setCitiesVisible((value) => !value)} aria-pressed={citiesVisible}>
          <span className="maplibre-prototype__city-swatch" /> Исторические города <small>33+</small>
        </button>
        <button
          type="button"
          className={`maplibre-prototype__layer-toggle${tradeRoutesVisible ? ' is-active' : ''}`}
          onClick={() => {
            if (onToggleLayerRef.current) {
              onToggleLayerRef.current('tradeRoutes');
            }
          }}
          aria-pressed={tradeRoutesVisible}
          title="Включить или отключить великие исторические пути Евразии"
        >
          <span className="maplibre-prototype__layer-swatch" style={{ background: '#f59e0b' }} /> Великие пути <small>🧭</small>
        </button>
        <div className="maplibre-prototype__coverage" role="status">{boundaryMessage}</div>
        <div className="maplibre-prototype__basemap-note">{currentBasemapLabel}</div>
        {eurasiaArchiveVisible && (
          <div className="maplibre-prototype__coverage" style={{ color: '#fef08a' }}>
            {closestArchivalMap.badge} — {closestArchivalMap.author}
          </div>
        )}
        {baseStyle === 'ohm' && <div className="maplibre-prototype__coverage">BCE фильтр проверяется отдельно; при отсутствии датированных свойств слой не считается точным.</div>}
      </section>

      {!embedded && (
        <div className="maplibre-prototype__legend" aria-label="Легенда карты">
          <p className="maplibre-prototype__legend-title">Обозначения на карте</p>
          <div className="maplibre-prototype__legend-items">
            <div className="maplibre-prototype__legend-row">
              <span className="maplibre-prototype__legend-swatch maplibre-prototype__legend-swatch--city" />
              <span>Исторический город (досье и фото)</span>
            </div>
            <div className="maplibre-prototype__legend-row">
              <span className="maplibre-prototype__legend-swatch" style={{ background: '#f59e0b' }} />
              <span>Великие исторические пути Евразии</span>
            </div>
            <div className="maplibre-prototype__legend-row">
              <span className="maplibre-prototype__legend-swatch maplibre-prototype__legend-swatch--glacier" />
              <span>Ледник / шельфовый лёд</span>
            </div>
            <div className="maplibre-prototype__legend-row">
              <span className="maplibre-prototype__legend-swatch maplibre-prototype__legend-swatch--gap" />
              <span>Зона без датированного контура</span>
            </div>
          </div>
          <p className="maplibre-prototype__legend-quote">
            «Нет контура в выбранном наборе — это не значит, что здесь не жили люди».
          </p>
          <p className="maplibre-prototype__legend-disclaimer">
            Базовая подложка динамически адаптируется к эпохе: реки, леса, рельеф и исторические пути синхронизированы с хронологией.
          </p>
        </div>
      )}

      <button type="button" className="maplibre-prototype__rome-shortcut" onClick={flyToRome}>
        <RotateCcw size={14} /> Проверить Рим · 30 до н. э.
      </button>

      {!mapReady && (
        <div className="maplibre-prototype__loading" role="status">
          <span className="maplibre-prototype__loader" />
          <strong>{mapError ? 'Карта не загрузилась' : 'Подключаем карту Земли'}</strong>
          <small>{mapError || 'Векторные тайлы загружаются независимо от исторических данных.'}</small>
          {coldStart && !coldStart.isComplete && !mapError && (
            <span className="maplibre-prototype__cold-start">Готовим данные эпохи… {coldStart.loaded}/{coldStart.total}</span>
          )}
          {mapError && <a href="https://www.openhistoricalmap.org/" target="_blank" rel="noreferrer">Открыть OpenHistoricalMap</a>}
        </div>
      )}

      {showSourceNote && mapReady && (
        <div className="maplibre-prototype__source-note">
          <span>{baseStyle === 'dark' ? currentBasemapLabel : 'Подложка OpenHistoricalMap'}</span>
          <span>Цветные заливки — датированные политические территории Cliopatria, не юридические границы.</span>
          <button type="button" onClick={() => setShowSourceNote(false)} aria-label="Скрыть пояснение"><X size={12} /></button>
        </div>
      )}

      {hoveredTradeRoute && (
        <div className="maplibre-prototype__hover-label" style={{ left: hoverPosition.x + 16, top: hoverPosition.y + 16, maxWidth: 320 }} role="status">
          <span className="maplibre-prototype__hover-kicker" style={{ color: '#fbbf24' }}>ВЕЛИКИЙ ИСТОРИЧЕСКИЙ ПУТЬ</span>
          <strong style={{ color: '#fef08a' }}>{hoveredTradeRoute.name}</strong>
          <span style={{ color: '#93c5fd', fontSize: '11px', fontWeight: 600 }}>{hoveredTradeRoute.timeSpan}</span>
          <small style={{ color: '#cbd5e1', lineHeight: 1.35, marginTop: '4px' }}>{hoveredTradeRoute.description}</small>
        </div>
      )}

      {hoveredTribe && !selectedTribe && (
        <div className="maplibre-prototype__hover-label" style={{ left: hoverPosition.x + 16, top: hoverPosition.y + 16, maxWidth: 320 }} role="status">
          <span className="maplibre-prototype__hover-kicker" style={{ color: hoveredTribe.markerShape === 'square' ? '#fbbf24' : '#34d399' }}>
            {hoveredTribe.markerShape === 'square' ? '■ ПЛЕМЕННОЙ СОЮЗ / КУЛЬТУРА' : '● КОРЕННОЙ НАРОД / ПЛЕМЯ'}
          </span>
          <strong style={{ color: '#fef08a' }}>{hoveredTribe.name}</strong>
          <span style={{ color: '#93c5fd', fontSize: '11px', fontWeight: 600 }}>{hoveredTribe.continent} · {hoveredTribe.region}</span>
          <span style={{ color: '#a7f3d0', fontSize: '11px', fontStyle: 'italic', marginTop: '2px' }}>{hoveredTribe.lifestyle}</span>
          <small style={{ color: '#94a3b8', marginTop: '4px' }}>Кликните для этнографического очерка и Freefield AI</small>
        </div>
      )}

      {hoveredPolity && !selectedPolity && !hoveredTradeRoute && (
        <div className="maplibre-prototype__hover-label" style={{ left: hoverPosition.x + 16, top: hoverPosition.y + 16 }} role="status">
          <span className="maplibre-prototype__hover-kicker">ИСТОРИЧЕСКАЯ ТЕРРИТОРИЯ</span>
          <strong>{hoveredPolity.name}</strong>
          <span>{hoveredPolity.interval}</span>
          <small>{hoveredPolity.source}</small>
        </div>
      )}

      {hoveredEvent && (!selectedMapEvent || selectedMapEvent.id !== hoveredEvent.id) && (
        <div
          className="maplibre-prototype__event-hover-card"
          style={{
            left: Math.min(Math.max(16, (hoveredEvent.screenX || 0) + 16), (typeof window !== 'undefined' ? window.innerWidth : 1200) - 320),
            top: Math.min(Math.max(64, (hoveredEvent.screenY || 0) - 24), (typeof window !== 'undefined' ? window.innerHeight : 800) - 380),
          }}
          role="dialog"
          aria-label={hoveredEvent.title}
          onMouseEnter={() => { isOverHoverCardRef.current = true; }}
          onMouseLeave={() => { isOverHoverCardRef.current = false; }}
        >
          <button
            type="button"
            className="maplibre-prototype__hover-card-close"
            onClick={(e) => {
              e.stopPropagation();
              setHoveredEvent(null);
            }}
            aria-label="Закрыть предпросмотр"
          >
            <X size={13} />
          </button>
          {hoveredEvent.imageUrl && !brokenHoverImages.has(hoveredEvent.imageUrl) ? (
            <div className="maplibre-prototype__event-hover-photo-wrap">
              <img
                src={hoveredEvent.imageUrl}
                alt={hoveredEvent.imageCaption || hoveredEvent.title}
                className="maplibre-prototype__event-hover-photo"
                referrerPolicy="no-referrer"
                onError={() => {
                  setBrokenHoverImages((prev) => new Set(prev).add(hoveredEvent.imageUrl));
                }}
              />
              <span className="maplibre-prototype__event-hover-tag">{formatHistoricalYear(hoveredEvent.year)}</span>
            </div>
          ) : (
            <span className="maplibre-prototype__hover-kicker">СОБЫТИЕ · {formatHistoricalYear(hoveredEvent.year)}</span>
          )}
          <strong>{hoveredEvent.title}</strong>
          <p className="maplibre-prototype__event-hover-desc">
            {hoveredEvent.shortDescription || hoveredEvent.description || hoveredEvent.fullText}
          </p>
          <small className="maplibre-prototype__event-hover-loc">
            {hoveredEvent.locationName || 'Историческая локация'}
          </small>
          {hoveredEvent.relatedDetails?.length > 0 && (
            <div className="maplibre-prototype__event-hover-connections">
              <span className="maplibre-prototype__event-hover-conn-title">
                Связанные события ({hoveredEvent.relatedDetails.length})
              </span>
              <div className="maplibre-prototype__event-hover-conn-list">
                {hoveredEvent.relatedDetails.slice(0, 2).map((rel) => (
                  <div key={rel.id} className="maplibre-prototype__event-hover-conn-item">
                    <strong>{rel.title} ({formatHistoricalYear(rel.year)})</strong>
                    <span>{rel.relationType}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            className="maplibre-prototype__event-hover-hint-btn"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedMapEvent(hoveredEvent);
              onSelectEventRef.current?.(hoveredEvent);
              setHoveredEvent(null);
            }}
          >
            Открыть событие →
          </button>
        </div>
      )}

      {hoveredCluster && (
        <div
          className="maplibre-prototype__cluster-hover-card"
          style={{
            left: Math.min(Math.max(16, (hoveredCluster.screenX || 0) + 16), (typeof window !== 'undefined' ? window.innerWidth : 1200) - 320),
            top: Math.min(Math.max(64, (hoveredCluster.screenY || 0) - 24), (typeof window !== 'undefined' ? window.innerHeight : 800) - 340),
          }}
          role="dialog"
          aria-label={`Кластер: ${hoveredCluster.count} событий`}
          onMouseEnter={() => { isOverHoverCardRef.current = true; }}
          onMouseLeave={() => { isOverHoverCardRef.current = false; }}
        >
          <button
            type="button"
            className="maplibre-prototype__hover-card-close"
            onClick={(e) => {
              e.stopPropagation();
              setHoveredCluster(null);
            }}
            aria-label="Закрыть предпросмотр"
          >
            <X size={13} />
          </button>
          <div className="maplibre-prototype__cluster-hover-header">
            <span className="maplibre-prototype__cluster-hover-badge">
              <span className="maplibre-prototype__cluster-hover-dot" />
              <span>ГРУППА · {hoveredCluster.count}</span>
            </span>
          </div>
          <strong className="maplibre-prototype__cluster-hover-title">
            События в этой области ({hoveredCluster.count})
          </strong>
          <div className="maplibre-prototype__cluster-hover-list">
            {(hoveredCluster.events || []).slice(0, 4).map((ev, idx) => (
              <div key={ev.id || idx} className="maplibre-prototype__cluster-hover-item">
                <span className="maplibre-prototype__cluster-hover-year">
                  {formatHistoricalYear(ev.year)}
                </span>
                <span className="maplibre-prototype__cluster-hover-name">
                  {ev.title}
                </span>
              </div>
            ))}
            {hoveredCluster.count > 4 && (
              <div className="maplibre-prototype__cluster-hover-more">
                + ещё {hoveredCluster.count - Math.min(hoveredCluster.events?.length || 0, 4)}
              </div>
            )}
          </div>
          <span className="maplibre-prototype__cluster-hover-footer">
            Нажмите на кластер, чтобы приблизить область
          </span>
        </div>
      )}

      {hoveredCity && (
        <div
          className="maplibre-prototype__city-hover-card"
          style={{
            left: Math.min(Math.max(16, (hoveredCity.screenX || 0) + 16), (typeof window !== 'undefined' ? window.innerWidth : 1200) - 320),
            top: Math.min(Math.max(64, (hoveredCity.screenY || 0) - 24), (typeof window !== 'undefined' ? window.innerHeight : 800) - 360),
          }}
          role="dialog"
          aria-label={`Город ${hoveredCity.name}`}
          onMouseEnter={() => { isOverHoverCardRef.current = true; }}
          onMouseLeave={() => { isOverHoverCardRef.current = false; }}
        >
          <button
            type="button"
            className="maplibre-prototype__hover-card-close"
            onClick={(e) => {
              e.stopPropagation();
              setHoveredCity(null);
            }}
            aria-label="Закрыть предпросмотр"
          >
            <X size={13} />
          </button>
          {hoveredCity.archivalImages?.[0] && !brokenHoverImages.has(hoveredCity.archivalImages[0].url) ? (
            <div className="maplibre-prototype__city-hover-photo-wrap">
              <img
                src={hoveredCity.archivalImages[0].url}
                alt={hoveredCity.archivalImages[0].caption || hoveredCity.name}
                className="maplibre-prototype__city-hover-photo"
                referrerPolicy="no-referrer"
                onError={() => {
                  setBrokenHoverImages((prev) => new Set(prev).add(hoveredCity.archivalImages[0].url));
                }}
              />
              <span className="maplibre-prototype__city-hover-tag">
                🏛️ {hoveredCity.eraTag || 'ИСТОРИЧЕСКИЙ ГОРОД'}
              </span>
            </div>
          ) : (
            <span className="maplibre-prototype__hover-kicker">
              🏛️ ИСТОРИЧЕСКИЙ ГОРОД · {hoveredCity.eraTag || 'АНТИЧНОСТЬ'}
            </span>
          )}
          <div className="maplibre-prototype__city-hover-name-row">
            <strong>{hoveredCity.name}</strong>
            {hoveredCity.latinName && hoveredCity.latinName !== hoveredCity.name && (
              <small className="maplibre-prototype__city-hover-latin">({hoveredCity.latinName})</small>
            )}
          </div>
          <p className="maplibre-prototype__city-hover-desc">
            {hoveredCity.shortDesc}
          </p>
          <div className="maplibre-prototype__city-hover-meta">
            <span>📍 {hoveredCity.country}</span>
            {Number.isFinite(hoveredCity.foundingYear) && (
              <span>⏳ Осн. {formatHistoricalYear(hoveredCity.foundingYear)}</span>
            )}
          </div>
          <button
            type="button"
            className="maplibre-prototype__city-hover-hint-btn"
            onClick={(e) => {
              e.stopPropagation();
              onSelectCityRef.current?.(hoveredCity);
              setHoveredCity(null);
            }}
          >
            Нажмите для досье города, этимологии и фото →
          </button>
        </div>
      )}

      {(hoveredConnection || selectedConnection) && (!selectedMapEvent || Boolean(selectedConnection)) && (() => {
        const conn = selectedConnection || hoveredConnection;
        const isSelected = Boolean(selectedConnection);
        return (
          <div
            className={`maplibre-prototype__connection-card${isSelected ? ' is-selected' : ''}`}
            style={!isSelected && hoveredConnection ? {
              left: Math.min(Math.max(16, (hoveredConnection.screenX || 0) + 16), (typeof window !== 'undefined' ? window.innerWidth : 1200) - 340),
              top: Math.min(Math.max(64, (hoveredConnection.screenY || 0) - 24), (typeof window !== 'undefined' ? window.innerHeight : 800) - 280),
            } : undefined}
            role="dialog"
            aria-label="Историческая связь событий"
            onMouseEnter={() => { isOverHoverCardRef.current = true; }}
            onMouseLeave={() => { isOverHoverCardRef.current = false; }}
          >
            <div className="maplibre-prototype__connection-header">
              <span className="maplibre-prototype__connection-badge">
                {conn.relationType || 'Историческая связь'}
              </span>
              {conn.yearsSpan != null && (
                <span className="maplibre-prototype__connection-span">
                  {conn.yearsSpan === 0 ? 'Синхронно' : `${conn.yearsSpan} лет`}
                </span>
              )}
              <button
                type="button"
                className="maplibre-prototype__connection-close"
                onClick={() => {
                  if (isSelected) setSelectedConnection(null);
                  else setHoveredConnection(null);
                }}
                aria-label="Закрыть"
              >
                <X size={14} />
              </button>
            </div>

            <div className="maplibre-prototype__connection-events">
              <div
                className="maplibre-prototype__connection-event-pill is-clickable"
                onClick={() => {
                  const ev = (allEvents || []).find((e) => String(e.id) === String(conn.sourceId));
                  if (ev) navigateToHistoricalEvent(ev);
                }}
                title="Перейти к первому событию"
              >
                <span className="maplibre-prototype__connection-event-year">{formatHistoricalYear(conn.sourceYear)}</span>
                <strong>{conn.sourceTitle}</strong>
              </div>
              <div className="maplibre-prototype__connection-arrow">→</div>
              <div
                className="maplibre-prototype__connection-event-pill is-clickable"
                onClick={() => {
                  const ev = (allEvents || []).find((e) => String(e.id) === String(conn.targetId));
                  if (ev) navigateToHistoricalEvent(ev);
                }}
                title="Перейти ко второму событию"
              >
                <span className="maplibre-prototype__connection-event-year">{formatHistoricalYear(conn.targetYear)}</span>
                <strong>{conn.targetTitle}</strong>
              </div>
            </div>

            <div className="maplibre-prototype__connection-body">
              <p className="maplibre-prototype__connection-text">{conn.narrative}</p>
            </div>

            {isSelected && (
              <div className="maplibre-prototype__connection-actions">
                <button
                  type="button"
                  className="maplibre-prototype__connection-btn"
                  onClick={() => {
                    const ev = (allEvents || []).find((e) => String(e.id) === String(conn.sourceId));
                    if (ev) navigateToHistoricalEvent(ev);
                  }}
                >
                  К {formatHistoricalYear(conn.sourceYear)}
                </button>
                <button
                  type="button"
                  className="maplibre-prototype__connection-btn maplibre-prototype__connection-btn--primary"
                  onClick={() => {
                    const ev = (allEvents || []).find((e) => String(e.id) === String(conn.targetId));
                    if (ev) navigateToHistoricalEvent(ev);
                  }}
                >
                  Перейти в {formatHistoricalYear(conn.targetYear)} →
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {!embedded && selectedPolity && (
        <PolityDetailsSheet
          polity={selectedPolity}
          onClose={() => clearSelectedState()}
          events={allEvents}
          onSelectEvent={(event) => {
            setSelectedMapEvent(event);
            onSelectEventRef.current?.(event);
          }}
          selectedYear={selectedYear}
        />
      )}

      {!embedded && activeRegionalHint && (
        <RegionalHintCard
          hint={activeRegionalHint}
          onClose={() => {
            setRegionalHint(null);
            setRegionalHintCoords(null);
          }}
          onOpenEvent={(eventId) => {
            const ev = allEvents.find((e) => e.id === eventId);
            if (ev) {
              setSelectedMapEvent(ev);
              onSelectEventRef.current?.(ev);
            }
          }}
          selectedYear={selectedYear}
        />
      )}

      {!embedded && selectedTribe && controlledSelectedTribe === undefined && (
        <IndigenousTribeModal
          tribe={selectedTribe}
          onClose={() => setSelectedTribe(null)}
          selectedYear={selectedYear}
        />
      )}

      {selectedMapEvent && (() => {
        const eventMedia = getEventMedia(selectedMapEvent);
        const hasValidImage = eventMedia?.imageUrl && !brokenHoverImages.has(eventMedia.imageUrl);
        return (
          <article className="maplibre-prototype__event-card">
            <button
              type="button"
              className="maplibre-prototype__card-close"
              onClick={() => setSelectedMapEvent(null)}
              aria-label="Закрыть карточку события"
            >
              <X size={14} />
            </button>
            <span className="maplibre-prototype__hover-kicker">
              СОБЫТИЕ · {formatHistoricalYear(selectedMapEvent.year)}
            </span>
            {hasValidImage && (
              <div className="maplibre-prototype__event-card-media-wrap">
                <img
                  src={eventMedia.imageUrl}
                  alt={eventMedia.imageCaption || selectedMapEvent.title}
                  className="maplibre-prototype__event-card-media-img"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    setBrokenHoverImages((prev) => new Set(prev).add(eventMedia.imageUrl));
                  }}
                />
                {eventMedia.imageCaption && (
                  <span className="maplibre-prototype__event-card-media-caption">
                    {eventMedia.imageCaption}
                  </span>
                )}
              </div>
            )}
            <strong>{selectedMapEvent.title}</strong>
            <p>{selectedMapEvent.shortDescription || selectedMapEvent.description || selectedMapEvent.fullText}</p>
            <small>{selectedMapEvent.locationName || 'Местоположение события'}</small>

            {selectedMapEvent.relatedEvents?.length > 0 && (() => {
              const relatedItems = selectedMapEvent.relatedEvents.map((relId) => {
                const targetEv = (allEvents || []).find((e) => String(e.id) === String(relId));
                if (!targetEv) return null;
                const narrative = getHistoricalConnectionNarrative(selectedMapEvent, targetEv);
                return { targetEv, narrative };
              }).filter(Boolean);

              if (!relatedItems.length) return null;

              return (
                <div className="maplibre-prototype__event-card-relations">
                  <span className="maplibre-prototype__event-card-relations-title">
                    Исторические связи ({relatedItems.length})
                  </span>
                  <div className="maplibre-prototype__event-card-relations-list">
                    {relatedItems.slice(0, 3).map(({ targetEv, narrative }) => (
                      <div
                        key={targetEv.id}
                        className="maplibre-prototype__event-card-relation-row"
                        onClick={() => {
                          navigateToHistoricalEvent(targetEv);
                        }}
                        title={`Перейти к событию: ${targetEv.title} (${formatHistoricalYear(targetEv.year)})`}
                      >
                        <div className="maplibre-prototype__event-card-relation-top">
                          <strong>{targetEv.title} ({formatHistoricalYear(targetEv.year)})</strong>
                          <span className="maplibre-prototype__relation-badge">{narrative.relationType}</span>
                        </div>
                        <p className="maplibre-prototype__event-card-relation-desc">{narrative.narrative}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <button
              type="button"
              className="maplibre-prototype__event-card-open-btn"
              onClick={() => onSelectEventRef.current?.(selectedMapEvent)}
            >
              Открыть карточку →
            </button>
            <div className="maplibre-prototype__event-card-ai-actions">
              <button
                type="button"
                className="maplibre-prototype__event-card-ai-btn"
                onClick={() => setAiVisualizerEvent(selectedMapEvent)}
                title="Визуальная реконструкция события"
              >
                <Sparkles size={13} /> Реконструкция
              </button>
              <button
                type="button"
                className="maplibre-prototype__event-card-tutor-btn"
                onClick={() => {
                  setTutorEvent(selectedMapEvent);
                  setIsTutorOpen(true);
                }}
                title="Разобрать событие с ИИ-педагогом"
              >
                <BrainCircuit size={13} /> ИИ-педагог
              </button>
            </div>
          </article>
        );
      })()}

      {isArchiveCityFocus && (
        <aside className={`maplibre-prototype__rome-archive${archiveOpen ? ' is-open' : ''}`} aria-label="Архивная карта Рима">
          {!archiveOpen ? (
            <>
              <span className="maplibre-prototype__hover-kicker">ГОРОДСКОЙ АРХИВ · РИМ</span>
              <strong>Digital Augustan Rome · c. 14 н. э.</strong>
              <p>{archiveDateMatches
                ? 'Включает отдельный слой объектов до 33 г. до н. э.; весь план реконструирует город около 14 г. н. э., а не точный срез выбранного года.'
                : `Сейчас выбрано: ${currentYearLabel}. Архивный план относится примерно к 14 г. н. э. и не подменяет выбранный период.`}</p>
              <button type="button" className="maplibre-prototype__button maplibre-prototype__button--gold" onClick={() => setArchiveOpen(true)}><BookOpen size={14} /> Открыть архивный план</button>
              <a href={CITY_ARCHIVE_URL} target="_blank" rel="noreferrer">Перейти к источнику ↗</a>
            </>
          ) : (
            <>
              <div className="maplibre-prototype__archive-heading">
                <div><span className="maplibre-prototype__hover-kicker">АРХИВ · РИМ ОКОЛО 14 Г. Н. Э.</span><strong>Digital Augustan Rome</strong></div>
                <button type="button" onClick={() => setArchiveOpen(false)} aria-label="Закрыть архивный план"><X size={15} /></button>
              </div>
              <p>Выбранный год MIRA: {currentYearLabel}. Архивная карта имеет собственный временной срез; для 30 г. до н. э. используйте в ней категорию «Predominantly pre-Augustan structure».</p>
              <div className="maplibre-prototype__archive-source-note">Оригинальная интерактивная карта открывается отдельно. В ней есть самостоятельный слой построек, существовавших до 33 г. до н. э.; основной план показывает реконструкцию города около 14 г. н. э.</div>
              <a className="maplibre-prototype__button maplibre-prototype__button--gold maplibre-prototype__archive-open" href={CITY_ARCHIVE_URL} target="_blank" rel="noreferrer">Открыть Digital Augustan Rome ↗</a>
            </>
          )}
        </aside>
      )}

      <div className="maplibre-prototype__timeline">
        <Timeline
          events={allEvents}
          selectedYear={selectedYear}
          onYearChange={onYearChange}
          isOpen={timelineOpen}
          onToggle={() => setTimelineOpen((value) => !value)}
          onClose={() => setTimelineOpen(false)}
        />
      </div>

      <div className="maplibre-prototype__status">
        <CalendarClock size={13} /> {currentYearLabel} <span>·</span> {boundaryError ? 'Границы недоступны' : `${preparedPolities.data.features.length} исторических геометрий`}
      </div>

      {/* Живой регион существует всегда и переживает перемонтирование подписи: так AT точно
          объявляет новое событие. Отдельный от счётчика .map-events-count на глобусе. */}
      <div className="mira-entry-live" role="status" aria-live="polite" aria-atomic="true">
        {entryCaption && (
          <div key={entryCaption.at} className="mira-entry-caption">
            <Sparkles size={12} aria-hidden="true" />
            <span className="sr-only">Новое событие на карте: </span>
            <span>{entryCaption.titles.join(' · ')}</span>
          </div>
        )}
      </div>

      <AiEventVisualizerModal
        event={aiVisualizerEvent}
        isOpen={Boolean(aiVisualizerEvent)}
        onClose={() => setAiVisualizerEvent(null)}
      />

      <AiHistoryTutorModal
        isOpen={isTutorOpen}
        onClose={() => {
          setIsTutorOpen(false);
          setTutorEvent(null);
        }}
        selectedYear={tutorEvent?.year ?? selectedYear}
        activeEvent={tutorEvent || selectedMapEvent}
      />
    </main>
  );
};

export default MapLibreAtlasPrototype;
