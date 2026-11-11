/**
 * studyStreak.js
 * Чистые переходы состояния серии («стрика») занятий в ключе
 * `mira.study.streak` = { lastDay: 'YYYY-MM-DD', days: number }.
 * День засчитывается после первого ответа на вопрос; consecutive-дни +1,
 * разрыв календарных дней сбрасывает серию в 1.
 */

export const STUDY_STREAK_STORAGE_KEY = 'mira.study.streak';

const DAY_MS = 24 * 60 * 60 * 1000;

function dayDiff(fromISO, toISO) {
  const from = Date.parse(`${fromISO}T00:00:00Z`);
  const to = Date.parse(`${toISO}T00:00:00Z`);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
  return Math.round((to - from) / DAY_MS);
}

export function nextStreakState(prev, todayISO) {
  const hasPrev = prev && typeof prev.lastDay === 'string' && prev.lastDay
    && Number.isFinite(prev.days) && prev.days >= 1;
  if (!hasPrev) return { lastDay: todayISO, days: 1 };
  const diff = dayDiff(prev.lastDay, todayISO);
  if (diff === null) return { lastDay: todayISO, days: 1 };
  if (diff <= 0) return { lastDay: prev.lastDay, days: prev.days };
  if (diff === 1) return { lastDay: todayISO, days: prev.days + 1 };
  return { lastDay: todayISO, days: 1 };
}

export default nextStreakState;
