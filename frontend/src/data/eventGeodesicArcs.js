// eventGeodesicArcs.js
// Spherical Geodesic (Great Circle) arc generator for MIRA Atlas 3D globe.
// Renders smooth curved historical connections between related events across the globe.

import { getHistoricalConnectionNarrative } from './eventConnectionNarratives';
import { formatHistoricalYear } from './timelinePeriods';
import { getEventMedia } from './historicalMediaRegistry';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Computes intermediate coordinates along the Great Circle arc between two points.
 * Uses Spherical Linear Interpolation (Slerp) on unit sphere.
 * @param {[number, number]} p1 - [longitude, latitude] in degrees
 * @param {[number, number]} p2 - [longitude, latitude] in degrees
 * @param {number} numPoints - number of interpolation segments (default 24)
 * @returns {Array<[number, number]>} - Array of [lng, lat] coordinate points
 */
export function interpolateGreatCircle(p1, p2, numPoints = 24) {
  if (!Array.isArray(p1) || !Array.isArray(p2)) return [];
  const [lng1, lat1] = p1;
  const [lng2, lat2] = p2;

  if (!Number.isFinite(lng1) || !Number.isFinite(lat1) || !Number.isFinite(lng2) || !Number.isFinite(lat2)) {
    return [];
  }

  const phi1 = lat1 * DEG2RAD;
  const lambda1 = lng1 * DEG2RAD;
  const phi2 = lat2 * DEG2RAD;
  const lambda2 = lng2 * DEG2RAD;

  // Convert to 3D Cartesian coordinates on unit sphere
  const cosPhi1 = Math.cos(phi1);
  const x1 = cosPhi1 * Math.cos(lambda1);
  const y1 = cosPhi1 * Math.sin(lambda1);
  const z1 = Math.sin(phi1);

  const cosPhi2 = Math.cos(phi2);
  const x2 = cosPhi2 * Math.cos(lambda2);
  const y2 = cosPhi2 * Math.sin(lambda2);
  const z2 = Math.sin(phi2);

  // Spherical angle omega
  let dot = x1 * x2 + y1 * y2 + z1 * z2;
  dot = Math.max(-1, Math.min(1, dot));
  const omega = Math.acos(dot);

  // If points are practically identical
  if (omega < 0.0002) {
    return [[lng1, lat1], [lng2, lat2]];
  }

  const sinOmega = Math.sin(omega);
  const coords = [];
  const steps = Math.max(8, numPoints);

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = Math.sin((1 - t) * omega) / sinOmega;
    const b = Math.sin(t * omega) / sinOmega;

    const x = a * x1 + b * x2;
    const y = a * y1 + b * y2;
    const z = a * z1 + b * z2;

    const lat = Math.asin(Math.max(-1, Math.min(1, z))) * RAD2DEG;
    const lng = Math.atan2(y, x) * RAD2DEG;

    coords.push([
      Math.round(lng * 100000) / 100000,
      Math.round(lat * 100000) / 100000,
    ]);
  }

  return coords;
}

/**
 * Builds a GeoJSON FeatureCollection of connection lines (Great Circle arcs)
 * between related historical events.
 *
 * @param {Array<Object>} visibleEvents - Currently active/visible events in temporal window
 * @param {Array<Object>|Map} allEvents - Complete atlas event collection
 * @param {string|number|null} activeEventId - Selected or hovered event ID to highlight
 * @returns {{ type: "FeatureCollection", features: Array<Object> }}
 */
export function buildEventConnectionsGeoJson(visibleEvents = [], allEvents = [], activeEventId = null) {
  const allEventsMap = allEvents instanceof Map
    ? allEvents
    : new Map((allEvents || []).map((e) => [String(e.id), e]));

  const visibleMap = new Map((visibleEvents || []).map((e) => [String(e.id), e]));
  const processedEdges = new Set();
  const features = [];

  const activeIdStr = activeEventId != null ? String(activeEventId) : null;

  // Helper to add an arc
  const addConnection = (eventA, eventB, isExplicitActive = false) => {
    if (!eventA || !eventB || eventA.id === eventB.id) return;
    const idA = String(eventA.id);
    const idB = String(eventB.id);

    const edgeKey = idA < idB ? `${idA}:::${idB}` : `${idB}:::${idA}`;
    if (processedEdges.has(edgeKey)) return;
    processedEdges.add(edgeKey);

    const coordA = [Number(eventA.longitude), Number(eventA.latitude)];
    const coordB = [Number(eventB.longitude), Number(eventB.latitude)];

    if (!Number.isFinite(coordA[0]) || !Number.isFinite(coordA[1]) ||
        !Number.isFinite(coordB[0]) || !Number.isFinite(coordB[1])) {
      return;
    }

    const arcCoordinates = interpolateGreatCircle(coordA, coordB, 26);
    if (!arcCoordinates.length) return;

    const isActive = isExplicitActive || (activeIdStr != null && (idA === activeIdStr || idB === activeIdStr));
    const narrativeData = getHistoricalConnectionNarrative(eventA, eventB);

    features.push({
      type: "Feature",
      id: `conn-${edgeKey}`,
      properties: {
        connectionId: edgeKey,
        sourceId: idA,
        targetId: idB,
        sourceTitle: eventA.title || "",
        targetTitle: eventB.title || "",
        sourceYear: eventA.year,
        targetYear: eventB.year,
        narrative: narrativeData.narrative,
        relationType: narrativeData.relationType,
        yearsSpan: narrativeData.yearsSpan,
        active: isActive,
      },
      geometry: {
        type: "LineString",
        coordinates: arcCoordinates,
      },
    });
  };

  // 1. Process connections between visible events
  for (const event of visibleEvents) {
    const relatedIds = event.relatedEvents || [];
    for (const relId of relatedIds) {
      const relIdStr = String(relId);
      const targetEvent = visibleMap.get(relIdStr) || (activeIdStr && String(event.id) === activeIdStr ? allEventsMap.get(relIdStr) : null);
      if (targetEvent) {
        addConnection(event, targetEvent);
      }
    }
  }

  // 2. If an active event is selected/hovered, ensure ALL its related events are connected
  if (activeIdStr) {
    const activeEvent = visibleMap.get(activeIdStr) || allEventsMap.get(activeIdStr);
    if (activeEvent && Array.isArray(activeEvent.relatedEvents)) {
      for (const relId of activeEvent.relatedEvents) {
        const targetEvent = allEventsMap.get(String(relId));
        if (targetEvent) {
          addConnection(activeEvent, targetEvent, true);
        }
      }
    }

    // Also check any visible event that refers to the active event
    for (const [id, event] of allEventsMap.entries()) {
      if (Array.isArray(event.relatedEvents) && event.relatedEvents.some((r) => String(r) === activeIdStr)) {
        if (visibleMap.has(id)) {
          addConnection(event, activeEvent, true);
        }
      }
    }
  }

  // Sort so active features are rendered on top of inactive ones
  features.sort((a, b) => (a.properties.active === b.properties.active ? 0 : a.properties.active ? 1 : -1));

  return {
    type: "FeatureCollection",
    features,
  };
}

/**
 * Builds a GeoJSON FeatureCollection of Point features representing endpoints of connections.
 * Identifies any "remote / inter-epoch" endpoint that is connected to an active or visible event
 * but does not exist in visibleEvents (outside current temporal window).
 * This ensures no connection line terminates in empty space!
 *
 * @param {Array<Object>} visibleEvents - Currently active/visible events in temporal window
 * @param {Array<Object>|Map} allEvents - Complete atlas event collection
 * @param {string|number|null} activeEventId - Selected or hovered event ID
 * @returns {{ type: "FeatureCollection", features: Array<Object> }}
 */
export function buildConnectionEndpointsGeoJson(visibleEvents = [], allEvents = [], activeEventId = null) {
  const allEventsMap = allEvents instanceof Map
    ? allEvents
    : new Map((allEvents || []).map((e) => [String(e.id), e]));

  const visibleMap = new Map((visibleEvents || []).map((e) => [String(e.id), e]));
  const endpointsMap = new Map();
  const activeIdStr = activeEventId != null ? String(activeEventId) : null;

  const registerEndpoint = (remoteEvent, originEvent, isExplicitActive = false) => {
    if (!remoteEvent || !originEvent) return;
    const remoteId = String(remoteEvent.id);
    // If the endpoint is already rendered as a regular visible event marker, skip creating a duplicate
    if (visibleMap.has(remoteId)) return;

    const lng = Number(remoteEvent.longitude);
    const lat = Number(remoteEvent.latitude);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

    if (endpointsMap.has(remoteId)) return;

    const narrativeData = getHistoricalConnectionNarrative(originEvent, remoteEvent);
    const media = getEventMedia(remoteEvent);
    const imageUrl = remoteEvent.imageUrl || remoteEvent.image || media?.imageUrl || '';
    const imageCaption = remoteEvent.imageCaption || media?.imageCaption || remoteEvent.title || '';
    const formattedYear = formatHistoricalYear(remoteEvent.year);
    const originFormattedYear = formatHistoricalYear(originEvent.year);

    endpointsMap.set(remoteId, {
      type: "Feature",
      id: `remote-endpoint-${remoteId}`,
      properties: {
        eventId: remoteId,
        title: remoteEvent.title || "Историческое событие",
        year: remoteEvent.year,
        formattedYear,
        labelText: `🔗 ${remoteEvent.title || "Событие"} (${formattedYear})`,
        locationName: remoteEvent.mapAnchorLocationName || remoteEvent.locationName || remoteEvent.region || "",
        imageUrl,
        imageCaption,
        isRemote: true,
        originId: String(originEvent.id),
        originTitle: originEvent.title || "",
        originYear: originEvent.year,
        originFormattedYear,
        relationType: narrativeData.relationType,
        narrative: narrativeData.narrative,
        yearsSpan: narrativeData.yearsSpan,
        active: isExplicitActive,
      },
      geometry: {
        type: "Point",
        coordinates: [lng, lat],
      },
    });
  };

  // 1. Check connections from visible events
  for (const event of visibleEvents) {
    const relatedIds = event.relatedEvents || [];
    const isEventActive = activeIdStr != null && String(event.id) === activeIdStr;
    for (const relId of relatedIds) {
      const relIdStr = String(relId);
      if (!visibleMap.has(relIdStr)) {
        if (isEventActive) {
          const targetEvent = allEventsMap.get(relIdStr);
          if (targetEvent) {
            registerEndpoint(targetEvent, event, true);
          }
        }
      }
    }
  }

  // 2. If an active event is selected/hovered, ensure all its related remote events have endpoint markers
  if (activeIdStr) {
    const activeEvent = visibleMap.get(activeIdStr) || allEventsMap.get(activeIdStr);
    if (activeEvent && Array.isArray(activeEvent.relatedEvents)) {
      for (const relId of activeEvent.relatedEvents) {
        const targetEvent = allEventsMap.get(String(relId));
        if (targetEvent && !visibleMap.has(String(targetEvent.id))) {
          registerEndpoint(targetEvent, activeEvent, true);
        }
      }
    }

    // Also check any visible event that refers to the active event
    for (const [id, event] of allEventsMap.entries()) {
      if (Array.isArray(event.relatedEvents) && event.relatedEvents.some((r) => String(r) === activeIdStr)) {
        if (!visibleMap.has(id) && activeEvent) {
          registerEndpoint(event, activeEvent, true);
        }
      }
    }
  }

  return {
    type: "FeatureCollection",
    features: Array.from(endpointsMap.values()),
  };
}
