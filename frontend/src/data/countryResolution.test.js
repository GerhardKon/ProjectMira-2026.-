import { getPolityEncyclopediaEntry } from './polityHistoricalEncyclopedia';
import { resolveCountryFromCoordinates, isImperialColonialHolding } from './spatialCountryClassifier';

describe('Spatial Country Resolution and Anti-Colonial Kidnapping', () => {
  test('Resolves Cairo coordinates accurately to Egypt', () => {
    const spatial = resolveCountryFromCoordinates(31.23, 30.04);
    expect(spatial).not.toBeNull();
    expect(spatial.key).toBe('egypt');
    expect(spatial.nameRu).toBe('Египет');
  });

  test('Resolves London coordinates accurately to United Kingdom', () => {
    const spatial = resolveCountryFromCoordinates(-0.12, 51.5);
    expect(spatial).not.toBeNull();
    expect(spatial.key).toBe('united_kingdom');
    expect(spatial.isImperialMetropole).toBe(true);
  });

  test('Resolves Delhi coordinates accurately to India', () => {
    const spatial = resolveCountryFromCoordinates(77.2, 28.6);
    expect(spatial).not.toBeNull();
    expect(spatial.key).toBe('india');
  });

  test('Resolves Madrid coordinates accurately to Spain', () => {
    const spatial = resolveCountryFromCoordinates(-3.7, 40.4);
    expect(spatial).not.toBeNull();
    expect(spatial.key).toBe('spain');
  });

  test('Detects imperial and colonial umbrella holdings', () => {
    expect(isImperialColonialHolding('(British Empire)', 'gb_british_emp_2')).toBe(true);
    expect(isImperialColonialHolding('British Africa', 'gb_british_emp_2')).toBe(true);
    expect(isImperialColonialHolding('British Raj', 'gb_british_emp_2')).toBe(true);
    expect(isImperialColonialHolding('French Africa', '')).toBe(true);
    expect(isImperialColonialHolding('Kingdom of Spain', '')).toBe(false);
  });

  test('Egypt 1896: Clicking Egypt covered by British Empire returns Egypt, NOT Great Britain', () => {
    const entry = getPolityEncyclopediaEntry(
      {
        name: '(British Empire)',
        originalName: '(British Empire)',
        seshatId: 'gb_british_emp_2',
        fromYear: 1895,
        toYear: 1897,
        coordinates: [31.23, 30.04], // Cairo, Egypt
      },
      1896
    );

    expect(entry).not.toBeNull();
    expect(entry.id).toBe('egypt');
    expect(entry.name).toContain('Египет');
    expect(entry.capital).toBe('Каир');
    expect(entry.language).toBe('Арабский');
    expect(entry.religion).toContain('Ислам');
    expect(entry.archaeology).toContain('Гиза');
    // Critical assertion: must not show British symbols
    expect(entry.capital).not.toBe('Лондон');
    expect(entry.archaeology).not.toContain('Стоунхендж');
  });

  test('London 1896: Clicking London covered by British Empire returns United Kingdom', () => {
    const entry = getPolityEncyclopediaEntry(
      {
        name: '(British Empire)',
        originalName: '(British Empire)',
        seshatId: 'gb_british_emp_2',
        fromYear: 1895,
        toYear: 1897,
        coordinates: [-0.12, 51.5], // London, UK
      },
      1896
    );

    expect(entry).not.toBeNull();
    expect(entry.id).toBe('united_kingdom');
    expect(entry.name).toBe('Великобритания');
    expect(entry.capital).toBe('Лондон');
    expect(entry.archaeology).toContain('Стоунхендж');
  });

  test('India 1896: Clicking India covered by British Raj returns India', () => {
    const entry = getPolityEncyclopediaEntry(
      {
        name: 'British Raj',
        originalName: 'British Raj',
        seshatId: 'gb_british_emp_2',
        fromYear: 1895,
        toYear: 1897,
        coordinates: [77.2, 28.6], // Delhi, India
      },
      1896
    );

    expect(entry).not.toBeNull();
    expect(entry.id).toBe('india');
    expect(entry.name).toContain('Индия');
    expect(entry.capital).toBe('Нью-Дели');
    expect(entry.capital).not.toBe('Лондон');
  });

  test('Algeria 1896: Clicking Algeria covered by French Africa returns Algeria', () => {
    const entry = getPolityEncyclopediaEntry(
      {
        name: 'French Africa',
        originalName: 'French Africa',
        seshatId: '',
        fromYear: 1895,
        toYear: 1897,
        coordinates: [3.05, 36.7], // Algeria
      },
      1896
    );

    expect(entry).not.toBeNull();
    expect(entry.id).toBe('algeria');
    expect(entry.name).toContain('Алжир');
    expect(entry.capital).toBe('Алжир');
    expect(entry.capital).not.toBe('Париж');
  });

  test('Ancient Egypt: Year -2500 returns Ancient Egypt encyclopedia entry', () => {
    const entry = getPolityEncyclopediaEntry(
      {
        name: 'Old Kingdom of Egypt',
        originalName: 'Old Kingdom of Egypt',
        seshatId: 'eg_old_k_1',
        fromYear: -2500,
        toYear: -2301,
        coordinates: [31.23, 30.04],
      },
      -2500
    );

    expect(entry).not.toBeNull();
    expect(entry.id).toBe('egypt_ancient');
    expect(entry.name).toMatch(/египет/i);
    expect(entry.capital).toContain('Мемфис');
    expect(entry.archaeology).toContain('Гиза');
  });

  test('Fallback without coordinates: British Africa does not match United Kingdom', () => {
    const entry = getPolityEncyclopediaEntry(
      {
        name: 'British Africa',
        originalName: 'British Africa',
        seshatId: 'gb_british_emp_2',
        fromYear: 1895,
        toYear: 1897,
      },
      1896
    );

    expect(entry).not.toBeNull();
    expect(entry.id).not.toBe('united_kingdom');
    expect(entry.name).not.toBe('Великобритания');
  });
});
