import {
  createOHMYearFilter,
  historicalYearToOHMDecimalYear,
  isFeatureActiveInHistoricalYear,
} from './temporalDateMath';

describe('historicalYearToOHMDecimalYear', () => {
  test.each([
    [-3400, -3399],
    [-30, -29],
    [-1, 0],
    [1, 1],
    [14, 14],
    [2024, 2024],
  ])('maps calendar year %i to OHM decimal year %i', (calendarYear, expected) => {
    expect(historicalYearToOHMDecimalYear(calendarYear)).toBe(expected);
  });

  test('rejects the nonexistent year zero instead of silently shifting it', () => {
    expect(historicalYearToOHMDecimalYear(0)).toBeNull();
  });
});

describe('isFeatureActiveInHistoricalYear', () => {
  const augustanRome = { FromYear: -33, ToYear: 14 };

  test('includes both endpoints of a dated polygon interval', () => {
    expect(isFeatureActiveInHistoricalYear(augustanRome, -33)).toBe(true);
    expect(isFeatureActiveInHistoricalYear(augustanRome, 14)).toBe(true);
  });

  test('does not show a polygon outside its dated interval', () => {
    expect(isFeatureActiveInHistoricalYear(augustanRome, -34)).toBe(false);
    expect(isFeatureActiveInHistoricalYear(augustanRome, 15)).toBe(false);
  });

  test('treats an omitted bound as open, but rejects year zero', () => {
    expect(isFeatureActiveInHistoricalYear({ FromYear: -10 }, 5)).toBe(true);
    expect(isFeatureActiveInHistoricalYear({ ToYear: 10 }, -20)).toBe(true);
    expect(isFeatureActiveInHistoricalYear(augustanRome, 0)).toBe(false);
  });
});

test('creates an explicit no-year-zero OHM time filter', () => {
  const filter = JSON.stringify(createOHMYearFilter(-30));
  expect(filter).toContain('-29');
  expect(createOHMYearFilter(0)).toEqual(['==', 1, 0]);
});
