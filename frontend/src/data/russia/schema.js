/**
 * Schema helpers, temporal filters, and integrity validators
 * for the MIRA Russia & Eurasia historical branch (-3000 to 2026).
 */

export function getCityNameForYear(city, year) {
  if (!city) return '';
  if (Array.isArray(city.names) && city.names.length > 0 && Number.isFinite(year)) {
    const match = city.names.find(
      (entry) => year >= entry.from && (entry.to === null || entry.to === undefined || year <= entry.to)
    );
    if (match) return match.name;
    // Fallback to earliest name if before or latest name if after
    const sorted = [...city.names].sort((a, b) => a.from - b.from);
    if (year < sorted[0].from) return sorted[0].name;
    return sorted[sorted.length - 1].name;
  }
  return city.name || '';
}

export function getCityStatusForYear(city, year) {
  if (!city || !Array.isArray(city.status) || !Number.isFinite(year)) return '';
  const match = city.status.find(
    (entry) => year >= entry.from && (entry.to === null || entry.to === undefined || year <= entry.to)
  );
  return match ? match.role : '';
}

export function isCityActiveInYear(city, year) {
  if (!city || !Number.isFinite(year)) return false;
  if (Number.isFinite(city.foundedYear) && year < city.foundedYear) return false;
  if (Number.isFinite(city.abandonedYear) && year > city.abandonedYear) return false;
  return true;
}

export function isPersonActiveInYear(person, year) {
  if (!person || !Number.isFinite(year)) return false;
  const start = Number.isFinite(person.activeFrom) ? person.activeFrom : person.born;
  const end = Number.isFinite(person.activeTo) ? person.activeTo : person.died;
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
  return year >= start && year <= end;
}

export function isArtifactActiveInYear(artifact, year) {
  if (!artifact || !Number.isFinite(year)) return false;
  const start = Number.isFinite(artifact.datingFrom) ? artifact.datingFrom : -3000;
  const end = Number.isFinite(artifact.datingTo) ? artifact.datingTo : start;
  return year >= start - 50 && year <= end + 50;
}

export function isTerritoryActiveInYear(territory, year) {
  if (!territory || !Number.isFinite(year)) return false;
  return year >= territory.fromYear && year <= territory.toYear;
}

export function findPersonsForEvent(event, persons = []) {
  if (!event || !persons.length) return [];
  const eventIdStr = String(event.id);
  const participantNames = (event.participants || []).map((p) => String(p).toLowerCase().trim());

  return persons.filter((person) => {
    if (Array.isArray(person.eventIds) && person.eventIds.map(String).includes(eventIdStr)) {
      return true;
    }
    const pName = String(person.name || '').toLowerCase();
    return participantNames.some((part) => part && (pName.includes(part) || part.includes(pName)));
  });
}

export function findArtifactsForEvent(event, artifacts = [], limit = 3) {
  if (!event || !artifacts.length || !Number.isFinite(event.year)) return [];
  const evLat = Number(event.latitude);
  const evLng = Number(event.longitude);
  const hasCoords = Number.isFinite(evLat) && Number.isFinite(evLng);

  return artifacts
    .filter((art) => {
      if (Array.isArray(art.eventIds) && art.eventIds.map(String).includes(String(event.id))) {
        return true;
      }
      const inTime = event.year >= art.datingFrom - 120 && event.year <= art.datingTo + 120;
      if (!inTime) return false;
      if (!hasCoords || !Array.isArray(art.coordinates)) return false;
      const dLng = Math.abs(art.coordinates[0] - evLng);
      const dLat = Math.abs(art.coordinates[1] - evLat);
      return dLng <= 10 && dLat <= 6;
    })
    .slice(0, limit);
}

export function buildTerritoriesGeoJson(territories = [], year) {
  const features = territories
    .filter((t) => isTerritoryActiveInYear(t, year) && t.geometry)
    .map((t) => ({
      type: 'Feature',
      id: t.id,
      properties: {
        id: t.id,
        name: t.name,
        kind: t.kind || 'culture',
        precision: t.precision || 'approximate',
        color: t.color || '#38bdf8',
        fromYear: t.fromYear,
        toYear: t.toYear,
        capital: t.capital || '',
        summary: t.summary || '',
      },
      geometry: t.geometry,
    }));
  return { type: 'FeatureCollection', features };
}

export function buildPersonsGeoJson(persons = [], year) {
  const features = persons
    .filter((p) => isPersonActiveInYear(p, year) && Array.isArray(p.coordinates) && p.coordinates.length === 2)
    .map((p) => ({
      type: 'Feature',
      id: p.id,
      properties: {
        id: p.id,
        name: p.name,
        born: p.born,
        died: p.died,
        role: Array.isArray(p.roles) ? p.roles[0] || '' : '',
      },
      geometry: {
        type: 'Point',
        coordinates: p.coordinates,
      },
    }));
  return { type: 'FeatureCollection', features };
}

export function buildArtifactsGeoJson(artifacts = [], year) {
  const features = artifacts
    .filter((a) => isArtifactActiveInYear(a, year) && Array.isArray(a.coordinates) && a.coordinates.length === 2)
    .map((a) => ({
      type: 'Feature',
      id: a.id,
      properties: {
        id: a.id,
        title: a.title,
        culture: a.culture || '',
        datingFrom: a.datingFrom,
        datingTo: a.datingTo,
        museum: a.museum || '',
      },
      geometry: {
        type: 'Point',
        coordinates: a.coordinates,
      },
    }));
  return { type: 'FeatureCollection', features };
}

/**
 * Validation helpers for automated integrity tests.
 */
export function validatePersonRecord(person) {
  const errors = [];
  if (!person.id) errors.push('missing id');
  if (!person.name) errors.push('missing name');
  if (!Number.isFinite(person.born) || !Number.isFinite(person.died)) {
    errors.push(`invalid lifespan: ${person.born}..${person.died}`);
  } else if (person.died < person.born) {
    errors.push(`died (${person.died}) before born (${person.born})`);
  }
  if (!Array.isArray(person.coordinates) || person.coordinates.length !== 2) {
    errors.push('missing coordinates');
  }
  if (!Array.isArray(person.sources) || person.sources.length === 0) {
    errors.push('missing sources');
  }
  return errors;
}

export function validateArtifactRecord(artifact) {
  const errors = [];
  if (!artifact.id) errors.push('missing id');
  if (!artifact.title) errors.push('missing title');
  if (!Number.isFinite(artifact.datingFrom) || !Number.isFinite(artifact.datingTo)) {
    errors.push(`invalid dating: ${artifact.datingFrom}..${artifact.datingTo}`);
  } else if (artifact.datingTo < artifact.datingFrom) {
    errors.push(`datingTo (${artifact.datingTo}) < datingFrom (${artifact.datingFrom})`);
  }
  if (!Array.isArray(artifact.coordinates) || artifact.coordinates.length !== 2) {
    errors.push('missing coordinates');
  }
  if (!Array.isArray(artifact.sources) || artifact.sources.length === 0) {
    errors.push('missing sources');
  }
  return errors;
}

export function validateTerritoryRecord(territory) {
  const errors = [];
  if (!territory.id) errors.push('missing id');
  if (!territory.name) errors.push('missing name');
  if (!Number.isFinite(territory.fromYear) || !Number.isFinite(territory.toYear)) {
    errors.push('invalid fromYear/toYear');
  } else if (territory.toYear < territory.fromYear) {
    errors.push(`toYear (${territory.toYear}) < fromYear (${territory.fromYear})`);
  }
  if (!territory.geometry || !territory.geometry.type || !territory.geometry.coordinates) {
    errors.push('missing GeoJSON geometry');
  }
  return errors;
}
