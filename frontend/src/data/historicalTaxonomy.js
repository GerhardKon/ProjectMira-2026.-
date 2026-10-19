export const historicalCategories = [
  { id: 'all', label: 'Все темы', color: '#38bdf8' },
  { id: 'politics', label: 'Государство и политика', color: '#f07178' },
  { id: 'conflict', label: 'Войны и конфликты', color: '#e89856' },
  { id: 'diplomacy', label: 'Дипломатия', color: '#d0a64c' },
  { id: 'society', label: 'Общество', color: '#bf8bd2' },
  { id: 'economy', label: 'Экономика и торговля', color: '#76c5a4' },
  { id: 'science', label: 'Наука', color: '#79b9e8' },
  { id: 'technology', label: 'Технологии', color: '#65c5d4' },
  { id: 'health', label: 'Здоровье и медицина', color: '#db8293' },
  { id: 'religion', label: 'Религии', color: '#c5a2f2' },
  { id: 'ideas', label: 'Идеи и образование', color: '#9da8f1' },
  { id: 'arts', label: 'Культура и искусство', color: '#e0a1c5' },
  { id: 'architecture', label: 'Архитектура', color: '#d7bb82' },
  { id: 'exploration', label: 'Путешествия и открытия', color: '#7fc2bc' },
  { id: 'environment', label: 'Климат и природа', color: '#8bbf78' },
  { id: 'rights', label: 'Права и общественные движения', color: '#e38665' },
  { id: 'space', label: 'Космос', color: '#8c91e8' },
  { id: 'sports', label: 'Спорт', color: '#9ac77a' },
];

const categoryIdByLabel = {
  'Политика': 'politics',
  'Война': 'conflict',
  'Конфликт': 'conflict',
  'Дипломатия': 'diplomacy',
  'Наука': 'science',
  'Технологии': 'technology',
  'Космос': 'space',
  'Культура': 'arts',
  'Искусство': 'arts',
  'Архитектура': 'architecture',
  'Религия': 'religion',
  'Экономика': 'economy',
  'Торговля': 'economy',
  'Медицина': 'health',
  'Здоровье': 'health',
  'Права': 'rights',
  'Исследования': 'exploration',
  'Открытия': 'exploration',
  'Экология': 'environment',
  'Общество': 'society',
  'Спорт': 'sports',
  'Образование': 'ideas',
};

export const categoryById = Object.fromEntries(
  historicalCategories.filter((category) => category.id !== 'all').map((category) => [category.id, category]),
);

function mapLabelsToIds(value) {
  if (!value) return [];
  const labels = Array.isArray(value) ? value : [value];
  return labels.flatMap((label) => {
    if (categoryById[label]) return [label];
    const mapped = categoryIdByLabel[label];
    return mapped ? [mapped] : [];
  });
}

export function getEventCategoryIds(event) {
  const declared = [...mapLabelsToIds(event.categories), ...mapLabelsToIds(event.category), ...mapLabelsToIds(event.type)];
  return Array.from(new Set(declared.length ? declared : ['society']));
}

export function getPrimaryCategory(event) {
  return categoryById[getEventCategoryIds(event)[0]] || categoryById.society;
}

export function eventMatchesCategory(event, categoryId) {
  return categoryId === 'all' || getEventCategoryIds(event).includes(categoryId);
}
