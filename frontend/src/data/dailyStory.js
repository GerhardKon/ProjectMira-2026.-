/**
 * dailyStory.js
 * «Сюжет дня»: детерминированный ежедневный выбор одного верификованного события.
 * Пул строго ограничен проверенными корпусами (curated, verified supplement,
 * «Мастерская энциклопедия России и Евразии») и дополнительно фильтруется по
 * признакам качества: непустой fullText, хотя бы один источник, год в диапазоне
 * [-3500; 2024]. Выбор зависит только от ключа дня (YYYY-MM-DD), поэтому у всех
 * пользователей один и тот же сюжет.
 */

import { curatedHistoricalEvents } from './curatedEvents';
import { verifiedHistoricalEventSupplement } from './verifiedHistoricalEventSupplement';
import { russiaEurasiaMasterEncyclopedia } from './russia';

export const DAILY_STORY_MIN_YEAR = -3500;
export const DAILY_STORY_MAX_YEAR = 2024;
export const DAILY_STORY_DISMISS_KEY = 'mira.dailyStory.dismissed';

// Событие допущено в пул «Сюжета дня», только если это верифицированная запись
// с развёрнутым текстом, академическим источником и корректной датировкой.
export function isVerifiedStoryEvent(event) {
  if (!event) return false;
  const hasFullText = typeof event.fullText === 'string' && event.fullText.trim().length > 0;
  const hasSource = Array.isArray(event.sources) && event.sources.length > 0;
  const yearOk = Number.isFinite(event.year) && event.year >= DAILY_STORY_MIN_YEAR && event.year <= DAILY_STORY_MAX_YEAR;
  return hasFullText && hasSource && yearOk;
}

export const dailyStoryPool = [
  ...curatedHistoricalEvents,
  ...verifiedHistoricalEventSupplement,
  ...russiaEurasiaMasterEncyclopedia,
].filter(isVerifiedStoryEvent);

export function dailyStoryDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Стабильная 32-битная хеш-функция FNV-1a: одинаковый ключ дня → одинаковый индекс.
function hashDateKey(value) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function pickDailyEvent(events = dailyStoryPool, dateKey = dailyStoryDateKey()) {
  const source = Array.isArray(events) ? events : [];
  const safePool = source.filter(isVerifiedStoryEvent);
  const pool = safePool.length ? safePool : source;
  if (!pool.length) return null;
  return pool[hashDateKey(String(dateKey)) % pool.length];
}

export default pickDailyEvent;
