export const timelinePeriods = [
  { id: 'early-civilizations', name: 'Первые цивилизации', startYear: -3500, endYear: -500, description: 'Возникновение городов, письменности и ранних государств в разных регионах мира.' },
  { id: 'antiquity', name: 'Античность', startYear: -500, endYear: 476, description: 'Средиземноморские державы, общества Южной и Восточной Азии, торговые и интеллектуальные сети.' },
  { id: 'postclassical', name: 'Постклассическая эпоха', startYear: 476, endYear: 1453, description: 'Связанные торговлей и обменом общества Африки, Азии, Европы и Америк.' },
  { id: 'early-modern', name: 'Раннее Новое время', startYear: 1453, endYear: 1789, description: 'Глобальные морские связи, новые империи, религиозные и политические перемены.' },
  { id: 'industrial', name: 'Революции и индустриализация', startYear: 1789, endYear: 1914, description: 'Политические революции, промышленное преобразование и расширение мировых связей.' },
  { id: 'world-wars', name: 'Мировые войны', startYear: 1914, endYear: 1945, description: 'Две мировые войны, революции и крупные изменения государственного устройства.' },
  { id: 'cold-war', name: 'Холодная война', startYear: 1945, endYear: 1991, description: 'Деколонизация, соперничество блоков и масштабные общественные и технологические изменения.' },
  { id: 'contemporary', name: 'Современный мир', startYear: 1991, endYear: 2024, description: 'Постсоветские перемены, цифровая эпоха и усиливающаяся взаимозависимость обществ.' },
];

export const timelineMinYear = timelinePeriods[0].startYear;
export const timelineMaxYear = timelinePeriods[timelinePeriods.length - 1].endYear;

export function normalizeHistoricalYear(year, referenceYear = 1) {
  const roundedYear = Math.round(year);
  if (roundedYear !== 0) return roundedYear;
  return referenceYear < 0 ? -1 : 1;
}

export function formatHistoricalYear(year) {
  const absoluteYear = Math.abs(Math.trunc(year));
  if (year < 0) return `${absoluteYear} год до н. э.`;
  if (year === 0) return 'Год 0 не используется в исторической нумерации';
  return `${absoluteYear} год н. э.`;
}

export function periodForYear(year) {
  return timelinePeriods.find((period) => year >= period.startYear && year <= period.endYear) || timelinePeriods[timelinePeriods.length - 1];
}

export function getHistoricalTemporalWindow(year) {
  const y = Number(year);
  if (!Number.isFinite(y)) return 5;
  if (y <= -2000) return 250;
  if (y <= -1000) return 150;
  if (y <= 500) return 40;
  if (y <= 1500) return 25;
  if (y <= 1800) return 16;
  if (y <= 1900) return 12;
  if (y <= 1950) return 10;
  if (y < 2000) return 8;
  return 5;
}



