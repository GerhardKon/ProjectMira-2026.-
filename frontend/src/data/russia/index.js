import { epoch1Ancient } from './epoch1_Ancient';
import { epoch2KievanRus } from './epoch2_KievanRus';
import { epoch3HordeAndMoscow } from './epoch3_HordeAndMoscow';
import { epoch4Tsardom } from './epoch4_Tsardom';
import { epoch5Empire18 } from './epoch5_Empire18';
import { epoch6Empire19 } from './epoch6_Empire19';
import { epoch7Early20 } from './epoch7_Early20';
import { epoch8WW2 } from './epoch8_WW2';
import { epoch9SovietPostWar } from './epoch9_SovietPostWar';
import { epoch10Modern } from './epoch10_Modern';

export {
  epoch1Ancient,
  epoch2KievanRus,
  epoch3HordeAndMoscow,
  epoch4Tsardom,
  epoch5Empire18,
  epoch6Empire19,
  epoch7Early20,
  epoch8WW2,
  epoch9SovietPostWar,
  epoch10Modern
};

export const RUSSIA_EPOCHS_METADATA = [
  {
    epoch: 1,
    id: 'epoch1_Ancient',
    title: 'Древнейшая Евразия и истоки цивилизации',
    period: '50 000 до н.э. — 861 г.',
    count: epoch1Ancient.length,
    description: 'Палеолит, скифы, сарматы, Боспорское царство, Тюркский и Хазарский каганаты, расселение славянских племен.'
  },
  {
    epoch: 2,
    id: 'epoch2_KievanRus',
    title: 'Древнерусское государство (Киевская Русь)',
    period: '862 — 1222 гг.',
    count: epoch2KievanRus.length,
    description: 'Призвание варягов, крещение Руси, «Русская Правда», расцвет зодчества, княжеские съезды и феодальная раздробленность.'
  },
  {
    epoch: 3,
    id: 'epoch3_HordeAndMoscow',
    title: 'Монгольское нашествие и возвышение Москвы',
    period: '1223 — 1504 гг.',
    count: epoch3HordeAndMoscow.length,
    description: 'Битва на Калке, ордынское иго, Александр Невский, Куликовская битва, Стояние на Угре и Судебник 1497 года.'
  },
  {
    epoch: 4,
    id: 'epoch4_Tsardom',
    title: 'Русское царство и Смутное время',
    period: '1505 — 1688 гг.',
    count: epoch4Tsardom.length,
    description: 'Венчание Ивана Грозного на царство, покорение Сибири, Смута, ополчение Минина и Пожарского, Соборное уложение 1649 г.'
  },
  {
    epoch: 5,
    id: 'epoch5_Empire18',
    title: 'Российская империя в XVIII веке',
    period: '1689 — 1800 гг.',
    count: epoch5Empire18.length,
    description: 'Петровские реформы, Северная война, основание Петербурга, эпоха дворцовых переворотов, золотой век Екатерины II, победы Суворова и Ушакова.'
  },
  {
    epoch: 6,
    id: 'epoch6_Empire19',
    title: 'Российская империя в XIX веке',
    period: '1801 — 1899 гг.',
    count: epoch6Empire19.length,
    description: 'Отечественная война 1812 года, восстание декабристов, Золотой век культуры, Великие реформы 1860–1870-х, Транссиб и промышленный взлет.'
  },
  {
    epoch: 7,
    id: 'epoch7_Early20',
    title: 'Революции, Гражданская война и индустриализация',
    period: '1900 — 1940 гг.',
    count: epoch7Early20.length,
    description: 'Первая русская революция, Серебряный век, Первая мировая, 1917 год, Гражданская война, НЭП, ГОЭЛРО, индустриализация и коллективизация.'
  },
  {
    epoch: 8,
    id: 'epoch8_WW2',
    title: 'Великая Отечественная война',
    period: '1941 — 1945 гг.',
    count: epoch8WW2.length,
    description: 'Брестская крепость, битва за Москву, блокада Ленинграда, Сталинград, Курская дуга, «Багратион», взятие Берлина и Парад Победы.'
  },
  {
    epoch: 9,
    id: 'epoch9_SovietPostWar',
    title: 'Послевоенный СССР, Оттепель и эпоха Застоя',
    period: '1946 — 1984 гг.',
    count: epoch9SovietPostWar.length,
    description: 'Восстановление страны, атомный и водородный щит, первый спутник и полет Гагарина, Оттепель, Косыгинские реформы, ВАЗ, БАМ, Олимпиада-80.'
  },
  {
    epoch: 10,
    id: 'epoch10_Modern',
    title: 'Перестройка, Новая Россия и Современность',
    period: '1985 — 2026 гг.',
    count: epoch10Modern.length,
    description: 'Перестройка, распад СССР, Конституция 1993 г., возрождение государственности, Олимпиада в Сочи, Крымский мост, суверенитет и БРИКС.'
  }
];

// Combine all 10 epochs into master array of exactly 1000 events
const combinedEvents = [
  ...epoch1Ancient,
  ...epoch2KievanRus,
  ...epoch3HordeAndMoscow,
  ...epoch4Tsardom,
  ...epoch5Empire18,
  ...epoch6Empire19,
  ...epoch7Early20,
  ...epoch8WW2,
  ...epoch9SovietPostWar,
  ...epoch10Modern
];

// Sort chronologically by year
export const russiaEurasiaMasterEncyclopedia = combinedEvents.sort((a, b) => a.year - b.year);

// Helpers
export const getRussiaEpoch = (epochNum) => {
  switch (epochNum) {
    case 1: return epoch1Ancient;
    case 2: return epoch2KievanRus;
    case 3: return epoch3HordeAndMoscow;
    case 4: return epoch4Tsardom;
    case 5: return epoch5Empire18;
    case 6: return epoch6Empire19;
    case 7: return epoch7Early20;
    case 8: return epoch8WW2;
    case 9: return epoch9SovietPostWar;
    case 10: return epoch10Modern;
    default: return russiaEurasiaMasterEncyclopedia;
  }
};

export const getRussiaEventById = (id) => {
  return russiaEurasiaMasterEncyclopedia.find(e => e.id === id);
};

// Unified Russia & Eurasia branch layers (-3000 to 2026)
import { ANCIENT_CULTURES_TERRITORIES } from './territories/ancientCultures';
import { MEDIEVAL_POLITIES_TERRITORIES } from './territories/medievalPolities';
import { IMPERIAL_SOVIET_MODERN_TERRITORIES } from './territories/imperialSovietModern';
import { RUSSIA_CITIES_CHRONOLOGY } from './cities/russiaCitiesChronology';
import { RUSSIA_PERSONS } from './persons/russiaPersons';
import { RUSSIA_ARTIFACTS } from './artifacts/russiaArtifacts';
import { ARCHIVAL_MAPS_REGISTRY, getArchivalMapForYear } from './maps/archivalMapsRegistry';
import { russiaEpochsSupplement } from './epochsSupplement';

export const RUSSIA_ALL_TERRITORIES = [
  ...ANCIENT_CULTURES_TERRITORIES,
  ...MEDIEVAL_POLITIES_TERRITORIES,
  ...IMPERIAL_SOVIET_MODERN_TERRITORIES,
];

export {
  ANCIENT_CULTURES_TERRITORIES,
  MEDIEVAL_POLITIES_TERRITORIES,
  IMPERIAL_SOVIET_MODERN_TERRITORIES,
  RUSSIA_CITIES_CHRONOLOGY,
  RUSSIA_PERSONS,
  RUSSIA_ARTIFACTS,
  ARCHIVAL_MAPS_REGISTRY,
  getArchivalMapForYear,
  russiaEpochsSupplement,
};

export * from './schema';

export default russiaEurasiaMasterEncyclopedia;
