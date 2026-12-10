/**
 * GeoJSON polygons of the Tsardom of Russia, Russian Empire (including
 * Russian America / Alaska in 1799–1867), USSR, and Russian Federation (1547 to 2026).
 */

const rectPoly = (west, south, east, north) => ({
  type: 'Polygon',
  coordinates: [[
    [west, south],
    [east, south],
    [east, north],
    [west, north],
    [west, south],
  ]],
});

export const IMPERIAL_SOVIET_MODERN_TERRITORIES = [
  {
    id: 'terr-tsardom-1547',
    name: 'Русское царство (освоение Поволжья и Сибири)',
    fromYear: 1547,
    toYear: 1720,
    kind: 'state',
    precision: 'exact',
    color: '#2563eb',
    capital: 'Москва',
    summary: 'От венчания Ивана IV на царство и присоединения Казани и Астрахани до выхода русских землепроходцев к Тихому океану (1639) и Камчатке.',
    sources: [{ label: 'БРЭ: Русское государство', url: 'https://bigenc.ru/c/russkoe-gosudarstvo-2d7a41' }],
    geometry: rectPoly(28.0, 46.0, 165.0, 71.0),
  },
  {
    id: 'terr-russian-empire-1721',
    name: 'Российская империя',
    fromYear: 1721,
    toYear: 1917,
    kind: 'state',
    precision: 'exact',
    color: '#1d4ed8',
    capital: 'Санкт-Петербург (Петроград)',
    summary: 'Евразийская империя от Балтики, Польши и Финляндии до Кавказа, Средней Азии и Тихого океана.',
    sources: [{ label: 'БРЭ: Российская империя', url: 'https://bigenc.ru/c/rossiiskaia-imperiia-4a8e21' }],
    geometry: rectPoly(19.5, 41.0, 179.0, 74.0),
  },
  {
    id: 'terr-russian-america-1799',
    name: 'Русская Америка (Аляска)',
    fromYear: 1799,
    toYear: 1867,
    kind: 'colony',
    precision: 'exact',
    color: '#0284c7',
    capital: 'Ново-Архангельск (Ситка)',
    summary: 'Заморские владения Российской империи на Аляске и Алеутских островах под управлением Российско-американской компании до продажи США в 1867 г.',
    sources: [{ label: 'БРЭ: Русская Америка', url: 'https://bigenc.ru/c/russkaia-amerika-6c2f18' }],
    geometry: rectPoly(-168.0, 54.5, -130.0, 71.0),
  },
  {
    id: 'terr-ussr-1922',
    name: 'Союз Советских Социалистических Республик (СССР)',
    fromYear: 1922,
    toYear: 1991,
    kind: 'state',
    precision: 'exact',
    color: '#dc2626',
    capital: 'Москва',
    summary: 'Федеративное социалистическое государство, объединявшее 15 союзных республик на пространстве Северной Евразии.',
    sources: [{ label: 'БРЭ: Союз Советских Социалистических Республик', url: 'https://bigenc.ru/c/soiuz-sovetskikh-sotsialisticheskikh-respublik-9e1a32' }],
    geometry: rectPoly(20.0, 35.5, 179.5, 77.5),
  },
  {
    id: 'terr-rf-1991',
    name: 'Российская Федерация',
    fromYear: 1991,
    toYear: 2026,
    kind: 'state',
    precision: 'exact',
    color: '#38bdf8',
    capital: 'Москва',
    summary: 'Современное федеративное государство — правопреемник СССР на территории от Калининграда до Чукотки и Курильских островов.',
    sources: [{ label: 'БРЭ: Россия', url: 'https://bigenc.ru/c/rossiia-1b4c82' }],
    geometry: rectPoly(19.6, 41.2, 179.5, 77.7),
  },
];
