import { create } from './createStore';
import { timelineMinYear, timelineMaxYear } from '../data/timelinePeriods';
import { nextStreakState, STUDY_STREAK_STORAGE_KEY } from '../data/studyStreak';

const FAVORITES_STORAGE_KEY = 'mira_favorite_event_ids_v1';
const STUDY_STORAGE_KEY = 'mira_study_history_v1';

function loadInitialFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadInitialStudyHistory() {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { answered: 0, correct: 0, wrongQuestionIds: [], categoryStats: {} };
  } catch {
    return { answered: 0, correct: 0, wrongQuestionIds: [], categoryStats: {} };
  }
}

function loadInitialStudyStreak() {
  try {
    const raw = localStorage.getItem(STUDY_STREAK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { lastDay: null, days: 0 };
  } catch {
    return { lastDay: null, days: 0 };
  }
}

// Ключ текущего календарного дня в локальном часовом поясе (YYYY-MM-DD).
function todayDayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const useAtlasStore = create((set, get) => ({
  // Core temporal state
  selectedYear: -30,
  setSelectedYear: (year) => {
    const clamped = Math.max(timelineMinYear, Math.min(timelineMaxYear, Math.round(year)));
    set({ selectedYear: clamped });
  },

  // Taxonomy & Mode
  selectedCategory: 'all',
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  appMode: 'history',
  setAppMode: (appMode) => set({ appMode }),

  // Entities & Inspection
  selectedEvent: null,
  setSelectedEvent: (selectedEvent) => set({ selectedEvent }),
  activePolity: null, // Polity Explorer card
  setActivePolity: (activePolity) => set({ activePolity }),

  // Map & Camera focus
  mapLayers: {
    borders: true,
    events: true,
    connections: true,
    romeArchive: true,
  },
  toggleLayer: (layerKey) => set((state) => ({
    mapLayers: {
      ...state.mapLayers,
      [layerKey]: !state.mapLayers[layerKey],
    },
  })),
  activeSurface: 'openfreemap',
  setActiveSurface: (activeSurface) => set({ activeSurface }),
  focusedLocation: null,
  setFocusedLocation: (focusedLocation) => set({ focusedLocation }),

  // Split-screen comparison
  splitScreenMode: false,
  splitYear: 1914,
  setSplitScreenMode: (splitScreenMode) => set({ splitScreenMode }),
  setSplitYear: (splitYear) => set({ splitYear }),

  // Active Interactive Story Tour
  activeStoryTour: null,
  activeTourStepIndex: 0,
  startStoryTour: (tour) => set({ activeStoryTour: tour, activeTourStepIndex: 0 }),
  nextTourStep: () => set((state) => ({
    activeTourStepIndex: Math.min((state.activeStoryTour?.steps?.length || 1) - 1, state.activeTourStepIndex + 1),
  })),
  prevTourStep: () => set((state) => ({
    activeTourStepIndex: Math.max(0, state.activeTourStepIndex - 1),
  })),
  endStoryTour: () => set({ activeStoryTour: null, activeTourStepIndex: 0 }),

  // Personal Library & Favorites
  favoriteIds: loadInitialFavorites(),
  toggleFavorite: (eventId) => {
    const current = get().favoriteIds;
    const next = current.includes(eventId)
      ? current.filter((id) => id !== eventId)
      : [...current, eventId];
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable
    }
    set({ favoriteIds: next });
  },

  // Study Mode & Progress Tracking
  studyHistory: loadInitialStudyHistory(),
  studyStreak: loadInitialStudyStreak(),
  recordAnswer: (questionId, isCorrect, categoryId) => {
    const history = get().studyHistory;
    const wrongIds = new Set(history.wrongQuestionIds || []);
    if (isCorrect) {
      wrongIds.delete(questionId);
    } else {
      wrongIds.add(questionId);
    }
    const catStats = { ...(history.categoryStats || {}) };
    const prevCat = catStats[categoryId] || { total: 0, correct: 0 };
    catStats[categoryId] = {
      total: prevCat.total + 1,
      correct: prevCat.correct + (isCorrect ? 1 : 0),
    };
    const nextHistory = {
      answered: (history.answered || 0) + 1,
      correct: (history.correct || 0) + (isCorrect ? 1 : 0),
      wrongQuestionIds: Array.from(wrongIds),
      categoryStats: catStats,
    };
    try {
      localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // storage unavailable
    }
    // Серия занятий: день засчитывается по первому ответу за день.
    const nextStreak = nextStreakState(get().studyStreak, todayDayKey());
    try {
      localStorage.setItem(STUDY_STREAK_STORAGE_KEY, JSON.stringify(nextStreak));
    } catch {
      // storage unavailable
    }
    set({ studyHistory: nextHistory, studyStreak: nextStreak });
  },
  resetStudyHistory: () => {
    const fresh = { answered: 0, correct: 0, wrongQuestionIds: [], categoryStats: {} };
    try {
      localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(fresh));
    } catch {}
    set({ studyHistory: fresh });
  },
}));
