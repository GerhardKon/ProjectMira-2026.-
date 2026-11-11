import {
  MAX_MATCH_KEYS,
  RU_MAP_NAME_MAP,
  RU_POLITY_NAME_MAP,
  buildRussianTextFieldExpression,
  getLocalizedMatchPairs,
  isRussianLabelExpression,
  localizeMapName,
  supportsCyrillicFontStack,
} from './mapLabelLocalization';

describe('localizeMapName', () => {
  test('returns the Russian name on a dictionary hit', () => {
    expect(localizeMapName('Egypt')).toBe('Египет');
    expect(localizeMapName('Black Sea')).toBe('Чёрное море');
    expect(localizeMapName('Moscow')).toBe('Москва');
  });

  test('shares the polity dictionary that used to live in the atlas component', () => {
    expect(RU_POLITY_NAME_MAP['Russian Empire']).toBe('Российская империя');
    expect(localizeMapName('Russian Empire')).toBe('Российская империя');
    expect(localizeMapName('Roman Empire')).toBe('Римская империя');
    expect(RU_MAP_NAME_MAP['Roman Empire']).toBe('Римская империя');
  });

  test('ignores case and extra whitespace', () => {
    expect(localizeMapName('  egypt ')).toBe('Египет');
    expect(localizeMapName('saint   petersburg')).toBe('Санкт-Петербург');
  });

  test('falls back to the original name when nothing is known, so labels never go blank', () => {
    expect(localizeMapName('Zzxtown')).toBe('Zzxtown');
    expect(localizeMapName('Уruč')).toBe('Уruč');
  });

  test('returns an empty string for non-string input instead of throwing', () => {
    expect(localizeMapName(undefined)).toBe('');
    expect(localizeMapName(null)).toBe('');
    expect(localizeMapName(42)).toBe('');
    expect(localizeMapName({ name: 'Egypt' })).toBe('');
    expect(localizeMapName('')).toBe('');
  });

  test('only localizes for Russian', () => {
    expect(localizeMapName('Egypt', 'en')).toBe('Egypt');
    expect(localizeMapName('Egypt', 'RU')).toBe('Египет');
  });
});

describe('getLocalizedMatchPairs', () => {
  test('is bounded by the requested key count', () => {
    expect(getLocalizedMatchPairs(5)).toHaveLength(10);
    expect(getLocalizedMatchPairs(MAX_MATCH_KEYS).length).toBeLessThanOrEqual(MAX_MATCH_KEYS * 2);
  });

  test('never repeats a label in a style match expression', () => {
    const pairs = getLocalizedMatchPairs(MAX_MATCH_KEYS);
    const labels = [];
    for (let index = 0; index < pairs.length; index += 2) labels.push(pairs[index].toLowerCase());
    expect(new Set(labels).size).toBe(labels.length);
  });

  test('samples every dictionary tier inside the bounded budget', () => {
    const labels = new Set(getLocalizedMatchPairs(MAX_MATCH_KEYS).filter((_, index) => index % 2 === 0));
    expect(labels.has('Egypt')).toBe(true);
    expect(labels.has('Roman Empire')).toBe(true);
    expect(labels.has('Black Sea')).toBe(true);
    expect(labels.has('Antarctica')).toBe(true);
    expect(labels.has('Moscow')).toBe(true);
    expect(labels.has('Nile')).toBe(true);
  });
});

describe('buildRussianTextFieldExpression', () => {
  test('prefers the native name:ru tag, then the dictionary, then the original field', () => {
    const built = buildRussianTextFieldExpression(['get', 'name']);
    expect(Array.isArray(built)).toBe(true);
    expect(built[0]).toBe('case');
    expect(built[1]).toEqual(['has', 'name:ru']);
    expect(built[2]).toEqual(['get', 'name:ru']);

    const serialized = JSON.stringify(built);
    expect(serialized).toContain('Египет');
    // The untouched original expression stays reachable as the last fallback.
    expect(serialized).toContain('["coalesce",["get","name"],""]');
  });

  test('is idempotent so a repeated style.load cannot nest expressions', () => {
    const built = buildRussianTextFieldExpression(['get', 'name']);
    expect(isRussianLabelExpression(built)).toBe(true);
    expect(buildRussianTextFieldExpression(built)).toBeNull();
  });

  test('leaves layers without a name property alone', () => {
    expect(buildRussianTextFieldExpression(['to-string', ['get', 'ref']])).toBeNull();
    expect(buildRussianTextFieldExpression(['format', ['get', 'name'], {}])).toBeNull();
    expect(buildRussianTextFieldExpression('■')).toBeNull();
    expect(buildRussianTextFieldExpression(undefined)).toBeNull();
  });

  test('handles the OpenFreeMap case/concat label expression', () => {
    const original = ['case',
      ['has', 'name:nonlatin'],
      ['concat', ['get', 'name:latin'], '\n', ['get', 'name:nonlatin']],
      ['coalesce', ['get', 'name_en'], ['get', 'name']],
    ];
    const built = buildRussianTextFieldExpression(original);
    expect(built).not.toBeNull();
    // Only the two most useful name properties are matched, to keep the expression small.
    expect(JSON.stringify(built).split('"match"').length - 1).toBeLessThanOrEqual(2);
    expect(JSON.stringify(built)).toContain(JSON.stringify(original).replace(/\s/g, ''));
  });

  test('parses a legacy {name} template', () => {
    expect(buildRussianTextFieldExpression('{name}')).not.toBeNull();
    expect(buildRussianTextFieldExpression('{name} · {class}')).toBeNull();
  });
});

describe('supportsCyrillicFontStack', () => {
  test('accepts the stacks the shipped styles use', () => {
    expect(supportsCyrillicFontStack(['Noto Sans Regular'])).toBe(true);
    expect(supportsCyrillicFontStack(['OpenHistorical Italic'])).toBe(true);
    expect(supportsCyrillicFontStack(undefined)).toBe(true);
  });

  test('rejects stacks with no known Cyrillic coverage', () => {
    expect(supportsCyrillicFontStack(['Times New Roman'])).toBe(false);
    expect(supportsCyrillicFontStack(['SomeUnknownCustomFont'])).toBe(false);
  });
});
