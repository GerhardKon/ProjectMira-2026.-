/**
 * Unit-тесты чистых переходов состояния учебной серии (стрика).
 */
import { nextStreakState } from './studyStreak';

describe('studyStreak · серия занятий', () => {
  it('первый ответ в жизни начинает серию с 1 дня', () => {
    expect(nextStreakState(null, '2026-11-18')).toEqual({ lastDay: '2026-11-18', days: 1 });
    expect(nextStreakState(undefined, '2026-11-18')).toEqual({ lastDay: '2026-11-18', days: 1 });
    expect(nextStreakState({ lastDay: null, days: 0 }, '2026-11-18')).toEqual({ lastDay: '2026-11-18', days: 1 });
  });

  it('повторный ответ в тот же день ничего не меняет', () => {
    const prev = { lastDay: '2026-11-18', days: 3 };
    expect(nextStreakState(prev, '2026-11-18')).toEqual({ lastDay: '2026-11-18', days: 3 });
  });

  it('следующий календарный день увеличивает серию на 1', () => {
    expect(nextStreakState({ lastDay: '2026-11-18', days: 3 }, '2026-11-19')).toEqual({ lastDay: '2026-11-19', days: 4 });
    // через границу месяца и года
    expect(nextStreakState({ lastDay: '2026-12-31', days: 5 }, '2027-01-01')).toEqual({ lastDay: '2027-01-01', days: 6 });
  });

  it('пропуск дня сбрасывает серию до 1', () => {
    expect(nextStreakState({ lastDay: '2026-11-18', days: 7 }, '2026-11-21')).toEqual({ lastDay: '2026-11-21', days: 1 });
    expect(nextStreakState({ lastDay: '2026-11-30', days: 2 }, '2026-12-05')).toEqual({ lastDay: '2026-12-05', days: 1 });
  });

  it('битое состояние переживается без падения, а «будущая» дата не меняет серию', () => {
    expect(nextStreakState({ lastDay: 'не-дата', days: 2 }, '2026-11-18')).toEqual({ lastDay: '2026-11-18', days: 1 });
    expect(nextStreakState({ lastDay: '2026-11-20', days: 4 }, '2026-11-18')).toEqual({ lastDay: '2026-11-20', days: 4 });
  });
});
