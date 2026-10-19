import { useEffect, useMemo, useState } from 'react';
import { isFeatureActiveInHistoricalYear } from '../data/temporalDateMath';
import { formatHistoricalYear } from '../data/timelinePeriods';

const BOUNDARY_INDEX_URL = '/data/boundaries/index.json';
const boundaryDataCache = new Map();
const boundaryRequests = new Map();
const MAX_BOUNDARY_SHARDS_IN_CACHE = 4;

export function hashText(value) {
  let hash = 2166136261;
  const text = String(value || 'unknown');
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function hslToHex(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const section = hue / 60;
  const secondary = chroma * (1 - Math.abs((section % 2) - 1));
  const offset = lightness - chroma / 2;
  const [red, green, blue] =
    section < 1
      ? [chroma, secondary, 0]
      : section < 2
      ? [secondary, chroma, 0]
      : section < 3
      ? [0, chroma, secondary]
      : section < 4
      ? [0, secondary, chroma]
      : section < 5
      ? [secondary, 0, chroma]
      : [chroma, 0, secondary];
  const channel = (value) => Math.round((value + offset) * 255).toString(16).padStart(2, '0');
  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

export function colorForPolity(feature) {
  const properties = feature?.properties || {};
  const identity = properties.SeshatID || properties.Name || properties.Type || 'unknown';
  const hue = (hashText(identity) * 137.507764) % 360;
  return hslToHex(hue, 0.58, 0.59);
}

export function cleanPolityName(value) {
  return String(value || 'Территория без названия').replace(/^\(|\)$/g, '').trim();
}

export function dateRangeLabel(properties) {
  const start = Number(properties?.FromYear);
  const end = Number(properties?.ToYear);
  const startText = Number.isFinite(start) ? formatHistoricalYear(start) : 'начало не указано';
  const endText = Number.isFinite(end) ? formatHistoricalYear(end) : 'конец не указан';
  return `${startText} — ${endText}`;
}

export async function loadBoundaryJson(url) {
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
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('Этот браузер не поддерживает распаковку DecompressionStream для GeoJSON');
      }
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
    while (shardKeys.length > MAX_BOUNDARY_SHARDS_IN_CACHE) {
      boundaryDataCache.delete(shardKeys.shift());
    }
    return value;
  } finally {
    if (boundaryRequests.get(url) === request) boundaryRequests.delete(url);
  }
}

export function preparePoliticalFeatures(collection, year) {
  const features = [];
  const featureIdsByPolity = new Map();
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
    if (!featureIdsByPolity.has(identity)) featureIdsByPolity.set(identity, []);
    featureIdsByPolity.get(identity).push(id);
  });
  return {
    data: { type: 'FeatureCollection', features },
    featureIdsByPolity,
  };
}

export function useHistoricalBoundaries(selectedYear) {
  const [indexData, setIndexData] = useState(null);
  const [loadedShard, setLoadedShard] = useState(null);
  const [boundaryLoading, setBoundaryLoading] = useState(true);
  const [boundaryError, setBoundaryError] = useState('');

  useEffect(() => {
    let active = true;
    loadBoundaryJson(BOUNDARY_INDEX_URL)
      .then((data) => {
        if (active) setIndexData(data);
      })
      .catch((error) => {
        if (active) setBoundaryError(error.message || 'Не удалось прочитать индекс границ');
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedWindow = useMemo(
    () =>
      indexData?.windows?.find(
        (window) => Number(selectedYear) >= window.validFrom && Number(selectedYear) <= window.validTo
      ) || null,
    [indexData, selectedYear]
  );

  useEffect(() => {
    if (!selectedWindow?.file) {
      setLoadedShard(null);
      setBoundaryLoading(false);
      return undefined;
    }
    let active = true;
    const file = `/data/boundaries/${selectedWindow.file}`;
    setBoundaryLoading(true);
    setBoundaryError('');
    setLoadedShard(null);

    const requestTimer = window.setTimeout(() => {
      loadBoundaryJson(file)
        .then((data) => {
          if (active) {
            setLoadedShard({ file, data });
            setBoundaryLoading(false);
          }
        })
        .catch((error) => {
          if (active) {
            setBoundaryError(error.message || 'Исторические границы не загрузились');
            setBoundaryLoading(false);
          }
        });
    }, 55);

    return () => {
      active = false;
      window.clearTimeout(requestTimer);
    };
  }, [selectedWindow?.file]);

  const preparedPolities = useMemo(
    () => preparePoliticalFeatures(loadedShard?.data, selectedYear),
    [loadedShard, selectedYear]
  );

  return {
    indexData,
    selectedWindow,
    loadedShard,
    boundaryLoading,
    boundaryError,
    preparedPolities,
  };
}
