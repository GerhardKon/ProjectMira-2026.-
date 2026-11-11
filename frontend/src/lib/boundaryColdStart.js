// Холодный старт атласа: карта готова раньше исторических границ, поэтому загрузка
// данных эпохи считается по количеству boundary-ресурсов, которые нужны для первого
// выбранного года. Функции чистые и ничего не знают о React и fetch, чтобы их можно
// было проверить без рендера прототипа.

export const BOUNDARY_INDEX_URL = '/data/boundaries/index.json';
export const BOUNDARY_CHUNK_BASE = '/data/boundaries/';

export function boundaryChunkUrl(file) {
  if (typeof file !== 'string' || !file) return '';
  return file.startsWith('/') ? file : `${BOUNDARY_CHUNK_BASE}${file}`;
}

// Список ресурсов, необходимых до первого кадра: индекс и все чанки, чей интервал
// покрывает год. null — индекс ещё не пришёл или имеет неожиданную форму; тогда
// индикатор просто не показывается.
export function boundaryColdStartPlan(indexData, year) {
  const windows = indexData?.windows;
  const numericYear = Number(year);
  if (!Array.isArray(windows) || !Number.isFinite(numericYear)) return null;

  const chunks = new Set();
  windows.forEach((window) => {
    const from = Number(window?.validFrom);
    const to = Number(window?.validTo);
    if (!Number.isFinite(from) || !Number.isFinite(to)) return;
    if (numericYear < from || numericYear > to) return;
    const url = boundaryChunkUrl(window.file);
    if (url) chunks.add(url);
  });

  return [BOUNDARY_INDEX_URL, ...Array.from(chunks)];
}

// Счётчик «N/M» для текста загрузки. null — считать нечего (нет плана).
export function boundaryColdStartProgress(plan, resolvedUrls) {
  if (!Array.isArray(plan) || !plan.length) return null;
  const resolved = resolvedUrls instanceof Set ? resolvedUrls : new Set(resolvedUrls || []);
  const loaded = plan.reduce((total, url) => (resolved.has(url) ? total + 1 : total), 0);
  return { loaded, total: plan.length, isComplete: loaded >= plan.length };
}
