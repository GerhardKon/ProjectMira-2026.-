import { BOUNDARY_INDEX_URL, boundaryChunkUrl, boundaryColdStartPlan, boundaryColdStartProgress } from './boundaryColdStart';

const WINDOWS = {
  windows: [
    { validFrom: -3400, validTo: -3301, file: 'chunks/bce-3400-3301.geojson.gz' },
    { validFrom: 1400, validTo: 1499, file: 'chunks/ce-1400-1499.geojson.gz' },
    { validFrom: 1500, validTo: 1599, file: 'chunks/ce-1500-1599.geojson.gz' },
    { validFrom: 1500, validTo: 1549, file: 'chunks/overlap.geojson.gz' },
    { validFrom: 1600, validTo: 1699 },
  ],
};

describe('boundaryChunkUrl', () => {
  it('склеивает путь индекса с относительным файлом чанка', () => {
    expect(boundaryChunkUrl('chunks/a.geojson.gz')).toBe('/data/boundaries/chunks/a.geojson.gz');
  });

  it('оставляет абсолютный путь и отклоняет пустой', () => {
    expect(boundaryChunkUrl('/abs/a.json')).toBe('/abs/a.json');
    expect(boundaryChunkUrl('')).toBe('');
    expect(boundaryChunkUrl(undefined)).toBe('');
  });
});

describe('boundaryColdStartPlan', () => {
  it('требует индекс и единственный покрывающий год чанк', () => {
    expect(boundaryColdStartPlan(WINDOWS, 1450)).toEqual([
      BOUNDARY_INDEX_URL,
      '/data/boundaries/chunks/ce-1400-1499.geojson.gz',
    ]);
  });

  it('собирает все пересекающиеся окна без дублей', () => {
    expect(boundaryColdStartPlan(WINDOWS, 1520)).toEqual([
      BOUNDARY_INDEX_URL,
      '/data/boundaries/chunks/ce-1500-1599.geojson.gz',
      '/data/boundaries/chunks/overlap.geojson.gz',
    ]);
  });

  it('границы интервала включительны', () => {
    expect(boundaryColdStartPlan(WINDOWS, -3400)).toHaveLength(2);
    expect(boundaryColdStartPlan(WINDOWS, -3300)).toEqual([BOUNDARY_INDEX_URL]);
  });

  it('окно без файла не ломает план', () => {
    expect(boundaryColdStartPlan({ windows: [{ validFrom: 1600, validTo: 1699, file: 'x.json' }] }, 1650)).toEqual([
      BOUNDARY_INDEX_URL,
      '/data/boundaries/x.json',
    ]);
    expect(boundaryColdStartPlan({ windows: [{ validFrom: 1600, validTo: 1699 }] }, 1650)).toEqual([BOUNDARY_INDEX_URL]);
  });

  it('деградирует без индекса и при некорректном годе', () => {
    expect(boundaryColdStartPlan(null, 2022)).toBeNull();
    expect(boundaryColdStartPlan({}, 2022)).toBeNull();
    expect(boundaryColdStartPlan({ windows: 'нет' }, 2022)).toBeNull();
    expect(boundaryColdStartPlan(WINDOWS, Number.NaN)).toBeNull();
  });
});

describe('boundaryColdStartProgress', () => {
  const plan = [BOUNDARY_INDEX_URL, '/data/boundaries/chunks/a.geojson.gz'];

  it('считает загруженные ресурсы и завершение фазы', () => {
    expect(boundaryColdStartProgress(plan, [])).toEqual({ loaded: 0, total: 2, isComplete: false });
    expect(boundaryColdStartProgress(plan, [BOUNDARY_INDEX_URL])).toEqual({ loaded: 1, total: 2, isComplete: false });
    expect(boundaryColdStartProgress(plan, new Set(plan))).toEqual({ loaded: 2, total: 2, isComplete: true });
  });

  it('игнорирует лишние и повторяющиеся URL', () => {
    expect(boundaryColdStartProgress(plan, [plan[0], plan[0], '/other.json'])).toEqual({ loaded: 1, total: 2, isComplete: false });
  });

  it('молча возвращает null без плана', () => {
    expect(boundaryColdStartProgress(null, [])).toBeNull();
    expect(boundaryColdStartProgress([], [])).toBeNull();
    expect(boundaryColdStartProgress(plan, undefined)).toEqual({ loaded: 0, total: 2, isComplete: false });
  });
});
