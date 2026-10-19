function optionalYear(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}

/**
 * MIRA's calendar skips year zero (-1 = 1 BCE, +1 = 1 CE).
 * OpenHistoricalMap decimal years are astronomical (0 = 1 BCE), so BCE dates
 * must be shifted forward by one before they are compared with *_decdate.
 */
export function historicalYearToOHMDecimalYear(year) {
  const calendarYear = optionalYear(year);
  if (calendarYear === null || calendarYear === 0) return null;
  return calendarYear < 0 ? calendarYear + 1 : calendarYear;
}

export function isFeatureActiveInHistoricalYear(properties, year) {
  const calendarYear = optionalYear(year);
  if (calendarYear === null || calendarYear === 0) return false;
  const fromYear = optionalYear(properties?.FromYear);
  const toYear = optionalYear(properties?.ToYear);
  return (fromYear === null || calendarYear >= fromYear)
    && (toYear === null || calendarYear <= toYear);
}

function isoDateYear(dateProperty) {
  const date = ['get', dateProperty];
  const isBCE = ['==', ['slice', date, 0, 1], '-'];
  return ['case', isBCE,
    ['to-number', ['slice', date, 0, 5], -1000000],
    ['to-number', ['slice', date, 0, 4], -1000000],
  ];
}

function dateBoundFilter(kind, decimalYear, calendarYear) {
  const decimalProperty = `${kind}_decdate`;
  const stringProperty = `${kind}_date`;
  const hasDecimal = ['all', ['has', decimalProperty], ['!=', ['get', decimalProperty], null]];
  const hasString = ['all', ['has', stringProperty], ['!=', ['get', stringProperty], null]];
  const comparison = kind === 'start' ? '<=' : '>=';

  return ['any',
    ['all', hasDecimal, [comparison, ['to-number', ['get', decimalProperty], -1000000], decimalYear]],
    ['all', ['!', hasDecimal], ['any', ['!', hasString], [comparison, isoDateYear(stringProperty), calendarYear]]],
  ];
}

/**
 * A MapLibre filter for OHM vector features. Decimal-year attributes are
 * preferred; ISO date strings are parsed as a fallback. The calendar-year
 * conversion intentionally avoids the published plugin's BCE conversion bug.
 */
export function createOHMYearFilter(year) {
  const calendarYear = optionalYear(year);
  const decimalYear = historicalYearToOHMDecimalYear(calendarYear);
  if (calendarYear === null || decimalYear === null) return ['==', 1, 0];
  return ['all',
    dateBoundFilter('start', decimalYear, calendarYear),
    dateBoundFilter('end', decimalYear, calendarYear),
  ];
}
