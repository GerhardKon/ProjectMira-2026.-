/**
 * Unit-тесты чистого модуля «Сюжет дня».
 */
import {
  dailyStoryPool,
  isVerifiedStoryEvent,
  pickDailyEvent,
  dailyStoryDateKey,
} from './dailyStory';

describe('dailyStory · Сюжет дня', () => {
  it('детерминирован: один и тот же ключ дня даёт одно и то же событие', () => {
    const key = '2026-11-18';
    const first = pickDailyEvent(dailyStoryPool, key);
    const second = pickDailyEvent(dailyStoryPool, key);
    expect(first).toBeDefined();
    expect(first).toBe(second);
    expect(first.id).toBeDefined();
  });

  it('разные дни выбирают разные события (как минимум 2 различных за неделю)', () => {
    const ids = new Set();
    for (const key of [
      '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19',
      '2026-11-20', '2026-11-21', '2026-11-22',
    ]) {
      const picked = pickDailyEvent(dailyStoryPool, key);
      expect(picked).toBeDefined();
      ids.add(String(picked.id));
    }
    expect(ids.size).toBeGreaterThanOrEqual(2);
  });

  it('выбранные события никогда не берутся из пула без источников', () => {
    for (let day = 1; day <= 60; day += 1) {
      const key = `2026-${String(((day - 1) % 12) + 1).padStart(2, '0')}-${String(((day - 1) % 28) + 1).padStart(2, '0')}`;
      const picked = pickDailyEvent(dailyStoryPool, key);
      expect(picked).toBeDefined();
      expect(Array.isArray(picked.sources)).toBe(true);
      expect(picked.sources.length).toBeGreaterThan(0);
      expect(typeof picked.fullText).toBe('string');
      expect(picked.fullText.trim().length).toBeGreaterThan(0);
      expect(picked.year).toBeGreaterThanOrEqual(-3500);
      expect(picked.year).toBeLessThanOrEqual(2024);
    }
  });

  it('неверифицированные записи не попадают в пул даже при подмешивании в массив', () => {
    const good = { id: 'ok-1', year: 1000, fullText: 'Текст', sources: [{ url: 'https://example.org' }] };
    const noSources = { id: 'bad-1', year: 1000, fullText: 'Текст', sources: [] };
    const noFullText = { id: 'bad-2', year: 1000, fullText: '', sources: [{ url: 'x' }] };
    const outOfRange = { id: 'bad-3', year: 3000, fullText: 'Текст', sources: [{ url: 'x' }] };
    const mixed = [noSources, good, noFullText, outOfRange];
    expect(isVerifiedStoryEvent(good)).toBe(true);
    expect(isVerifiedStoryEvent(noSources)).toBe(false);
    expect(isVerifiedStoryEvent(noFullText)).toBe(false);
    expect(isVerifiedStoryEvent(outOfRange)).toBe(false);
    for (let day = 1; day <= 31; day += 1) {
      expect(pickDailyEvent(mixed, `2026-01-${String(day).padStart(2, '0')}`).id).toBe('ok-1');
    }
  });

  it('не возвращает undefined для непустого пула, а пустой пул отдаёт null', () => {
    for (let day = 1; day <= 31; day += 1) {
      const key = `2026-02-${String(day).padStart(2, '0')}`;
      expect(pickDailyEvent(dailyStoryPool, key)).toBeDefined();
      expect(pickDailyEvent(dailyStoryPool, key)).not.toBeNull();
    }
    expect(pickDailyEvent([], '2026-02-01')).toBeNull();
  });

  it('ключ дня форматируется как YYYY-MM-DD', () => {
    expect(dailyStoryDateKey(new Date(2026, 10, 18))).toBe('2026-11-18');
    expect(dailyStoryDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
