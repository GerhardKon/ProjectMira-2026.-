/**
 * epochCartographyStyles.js
 * Настройки аутентичной картографической палитры, атмосферы и фильтрации
 * современной антропогенной инфраструктуры по эпохам шкалы времени MIRA.
 */

import { periodForYear } from './timelinePeriods';

/**
 * Цветовые палитры и атмосферные параметры для каждого исторического периода.
 */
export const EPOCH_CARTOGRAPHY_THEMES = {
  // Первые цивилизации (-3500 ... -500): архаичный палеоландшафт, охра, тёплый песок, контрастные реки
  'early-civilizations': {
    id: 'early-civilizations',
    name: 'Архаичный палеоландшафт',
    eraLabel: 'Древний мир и первые цивилизации',
    badge: '🏺 Палеоландшафт древности',
    background: '#181e18',
    water: '#09273a',
    waterway: '#38bdf8',
    waterwayOpacity: 0.88,
    wood: '#1e2e1e',
    woodOpacity: 0.85,
    park: '#253825',
    glacier: '#f1f5f9',
    fog: {
      color: '#0d1612',
      'high-color': '#1a2920',
      'space-color': '#030805',
      'horizon-blend': 0.04,
      'star-intensity': 0.35,
    },
    modernInfrastructureVisible: false,
    modernPlacesVisible: false,
    modernBoundariesVisible: false,
    tradeRoutesVisible: true,
  },

  // Античность (-500 ... 476): оливково-пергаментная гамма, средиземноморский и евразийский рельеф
  antiquity: {
    id: 'antiquity',
    name: 'Классическая античность',
    eraLabel: 'Античная эпоха',
    badge: '🏛️ Античная картография',
    background: '#172023',
    water: '#07243b',
    waterway: '#38bdf8',
    waterwayOpacity: 0.85,
    wood: '#1f3325',
    woodOpacity: 0.85,
    park: '#253d2c',
    glacier: '#f8fafc',
    fog: {
      color: '#09131a',
      'high-color': '#14252f',
      'space-color': '#02060a',
      'horizon-blend': 0.038,
      'star-intensity': 0.3,
    },
    modernInfrastructureVisible: false,
    modernPlacesVisible: false,
    modernBoundariesVisible: false,
    tradeRoutesVisible: true,
  },

  // Постклассическая эпоха / Средневековье (476 ... 1453):
  // летописная картография Руси и Евразии — плотные леса/тайга, реки как главные пути сообщения (1127 г.!)
  postclassical: {
    id: 'postclassical',
    name: 'Средневековая летописная картография',
    eraLabel: 'Постклассическая эпоха (Средневековье)',
    badge: '📜 Летописный ландшафт Руси и Евразии',
    background: '#152220',
    water: '#07263c',
    waterway: '#38bdf8',
    waterwayOpacity: 0.9,
    wood: '#1c3426',
    woodOpacity: 0.92,
    park: '#233f2e',
    glacier: '#f8fafc',
    fog: {
      color: '#081514',
      'high-color': '#122521',
      'space-color': '#020706',
      'horizon-blend': 0.035,
      'star-intensity': 0.28,
    },
    modernInfrastructureVisible: false,
    modernPlacesVisible: false,
    modernBoundariesVisible: false,
    tradeRoutesVisible: true,
  },

  // Раннее Новое время (1453 ... 1789): эпоха Великих географических открытий и морских портоланов
  'early-modern': {
    id: 'early-modern',
    name: 'Эпоха Великих географических открытий',
    eraLabel: 'Раннее Новое время',
    badge: '🧭 Картография Великих открытий',
    background: '#1b242b',
    water: '#08283e',
    waterway: '#38bdf8',
    waterwayOpacity: 0.85,
    wood: '#20362c',
    woodOpacity: 0.88,
    park: '#284136',
    glacier: '#f8fafc',
    fog: {
      color: '#09141c',
      'high-color': '#152430',
      'space-color': '#02060b',
      'horizon-blend': 0.035,
      'star-intensity': 0.25,
    },
    modernInfrastructureVisible: false,
    modernPlacesVisible: false,
    modernBoundariesVisible: false,
    tradeRoutesVisible: true,
  },

  // Индустриальная эпоха (1789 ... 1914): появление первых железных дорог и академических атласов
  industrial: {
    id: 'industrial',
    name: 'Академический атлас XIX века',
    eraLabel: 'Индустриальная эпоха',
    badge: '🚂 Промышленная эпоха XIX в.',
    background: '#1d2730',
    water: '#072438',
    waterway: '#38bdf8',
    waterwayOpacity: 0.8,
    wood: '#23362e',
    woodOpacity: 0.8,
    park: '#2c4038',
    glacier: '#f8fafc',
    fog: {
      color: '#091118',
      'high-color': '#16222c',
      'space-color': '#020509',
      'horizon-blend': 0.032,
      'star-intensity': 0.22,
    },
    modernInfrastructureVisible: true,
    modernPlacesVisible: false,
    modernBoundariesVisible: false,
    tradeRoutesVisible: true,
  },

  // Мировые войны (1914 ... 1945)
  'world-wars': {
    id: 'world-wars',
    name: 'Геополитический атлас начала XX века',
    eraLabel: 'Эпоха мировых войн',
    badge: '🎖️ Геополитический атлас XX в.',
    background: '#1e2933',
    water: '#062338',
    waterway: '#38bdf8',
    waterwayOpacity: 0.75,
    wood: '#23382f',
    woodOpacity: 0.75,
    park: '#2a4237',
    glacier: '#f8fafc',
    fog: {
      color: '#091018',
      'high-color': '#15202d',
      'space-color': '#02050a',
      'horizon-blend': 0.035,
      'star-intensity': 0.22,
    },
    modernInfrastructureVisible: true,
    modernPlacesVisible: true,
    modernBoundariesVisible: false,
    tradeRoutesVisible: false,
  },

  // Холодная война (1945 ... 1991)
  'cold-war': {
    id: 'cold-war',
    name: 'Атлас второй половины XX века',
    eraLabel: 'Холодная война',
    badge: '🌐 Картография второй половины XX в.',
    background: '#1e2933',
    water: '#062338',
    waterway: '#38bdf8',
    waterwayOpacity: 0.75,
    wood: '#23382f',
    woodOpacity: 0.75,
    park: '#2a4237',
    glacier: '#f8fafc',
    fog: {
      color: '#091018',
      'high-color': '#15202d',
      'space-color': '#02050a',
      'horizon-blend': 0.035,
      'star-intensity': 0.22,
    },
    modernInfrastructureVisible: true,
    modernPlacesVisible: true,
    modernBoundariesVisible: false,
    tradeRoutesVisible: false,
  },

  // Современный мир (1991 ... 2024)
  contemporary: {
    id: 'contemporary',
    name: 'Современный высокотехнологичный атлас',
    eraLabel: 'Современный мир',
    badge: '🛰️ Современный цифровой атлас',
    background: '#1e2933',
    water: '#062338',
    waterway: '#38bdf8',
    waterwayOpacity: 0.75,
    wood: '#23382f',
    woodOpacity: 0.75,
    park: '#2a4237',
    glacier: '#f8fafc',
    fog: {
      color: '#091018',
      'high-color': '#15202d',
      'space-color': '#02050a',
      'horizon-blend': 0.035,
      'star-intensity': 0.22,
    },
    modernInfrastructureVisible: true,
    modernPlacesVisible: true,
    modernBoundariesVisible: true,
    tradeRoutesVisible: false,
  },
};

/**
 * Получить конфигурацию стилизации для конкретного исторического года.
 */
export function getEpochCartographyConfig(year) {
  const period = periodForYear(Number(year));
  const periodId = period?.id || 'postclassical';
  return EPOCH_CARTOGRAPHY_THEMES[periodId] || EPOCH_CARTOGRAPHY_THEMES.postclassical;
}

/**
 * Проверяет, является ли слой MapLibre современным антропогенным слоем
 * (дороги, развязки, железные дороги, аэродромы, здания, современная жилая застройка).
 */
export function classifyMapLayer(layer) {
  const id = (layer.id || '').toLowerCase();
  const sourceLayer = (layer['source-layer'] || '').toLowerCase();
  const descriptor = `${id} ${sourceLayer}`;

  // 1. Дорожная сеть и транспорт (линии)
  const isRoadLine = layer.type === 'line' && (
    sourceLayer === 'transportation' ||
    /(highway|motorway|trunk|primary|secondary|tertiary|minor|path|track|road|street|pier|casing|inner|subtle)/.test(id)
  );

  // 2. Железные дороги (линии)
  const isRailwayLine = layer.type === 'line' && (
    (sourceLayer === 'transportation' && id.includes('railway')) ||
    /railway|rail_/.test(descriptor)
  );

  // 3. Аэродромы и взлетно-посадочные полосы
  const isAeroway = /aeroway|runway|taxiway|airport/.test(descriptor);

  // 4. Дорожные символы и указатели
  const isTransportSymbol = layer.type === 'symbol' && (
    sourceLayer === 'transportation_name' ||
    /(transportation_name|highway_name|road_oneway|shield)/.test(descriptor)
  );

  // 5. Современные полигоны городской застройки
  // КРИТИЧНО ДЛЯ МОСКВЫ: landuse_residential — это современное пятно мегаполиса!
  const isResidentialUrbanFootprint = layer.type === 'fill' && (
    id === 'landuse_residential' ||
    (sourceLayer === 'landuse' && id.includes('residential'))
  );

  // 6. Контуры современных зданий
  const isBuilding = layer.type === 'fill' && (
    id === 'building' || sourceLayer === 'building'
  );

  // 7. Современные границы государств и областей
  const isModernBoundary = /(boundary_country|boundary_state|boundary|admin)/.test(descriptor);

  // 8. Современные топонимы (города, поселки, районы)
  const isModernPlaceSymbol = layer.type === 'symbol' && (
    sourceLayer === 'place' ||
    /(place_city|place_town|place_village|place_suburb|place_other|place_state|place_country)/.test(descriptor)
  );

  // 9. Природный ландшафт (ДОЛЖЕН ОСТАВАТЬСЯ ВИДИМЫМ В ЛЮБУЮ ЭПОХУ!)
  const isNaturalWater = (layer.type === 'fill' && (id === 'water' || sourceLayer === 'water')) ||
    (layer.type === 'line' && (id === 'waterway' || sourceLayer === 'waterway'));
  const isNaturalWood = layer.type === 'fill' && (id === 'landcover_wood' || id.includes('wood') || id.includes('forest'));
  const isNaturalPark = layer.type === 'fill' && (id === 'landuse_park' || id.includes('park'));
  const isNaturalGlacier = layer.type === 'fill' && (id.includes('glacier') || id.includes('ice'));

  return {
    isRoadLine,
    isRailwayLine,
    isAeroway,
    isTransportSymbol,
    isResidentialUrbanFootprint,
    isBuilding,
    isModernBoundary,
    isModernPlaceSymbol,
    isNaturalWater,
    isNaturalWood,
    isNaturalPark,
    isNaturalGlacier,
    isModernAnthropogenic: isRoadLine || isRailwayLine || isAeroway || isTransportSymbol || isResidentialUrbanFootprint || isBuilding,
  };
}

/**
 * Определяет правила видимости и прозрачности для слоя в заданном году.
 */
export function getLayerVisibilityForYear(layer, year) {
  const numYear = Number(year);
  const classification = classifyMapLayer(layer);

  // До 1850 года (доиндустриальная эпоха, средневековье, 1127 г. н. э., античность):
  // ВСЯ современная антропогенная инфраструктура ДОЛЖНА БЫТЬ ПОЛНОСТЬЮ СКРЫТА!
  if (numYear < 1850) {
    if (classification.isModernAnthropogenic) {
      return { visibility: 'none', opacity: 0 };
    }
    if (classification.isModernPlaceSymbol || classification.isModernBoundary) {
      return { visibility: 'none', opacity: 0 };
    }
  } else if (numYear < 1920) {
    // 1850-1920: Индустриальная эпоха — исторические железные дороги и дороги допускаются
    if (classification.isRailwayLine) {
      return { visibility: 'visible', opacity: 0.5 };
    }
    if (classification.isRoadLine) {
      return { visibility: 'visible', opacity: 0.35 };
    }
    if (classification.isAeroway) {
      return { visibility: 'none', opacity: 0 };
    }
    if (classification.isResidentialUrbanFootprint) {
      return { visibility: 'visible', opacity: 0.25 };
    }
    if (classification.isBuilding) {
      return { visibility: 'visible', opacity: 0.3 };
    }
    if (classification.isModernBoundary || classification.isModernPlaceSymbol) {
      return { visibility: 'none', opacity: 0 };
    }
  } else if (numYear < 1991) {
    // 1920-1991: XX век — современная сеть видна, границы до 1991 скрыты
    if (classification.isModernBoundary) {
      return { visibility: 'none', opacity: 0 };
    }
    return { visibility: 'visible', opacity: null };
  } else {
    // 1991+: Современный мир — всё включено
    return { visibility: 'visible', opacity: null };
  }

  return { visibility: 'visible', opacity: null };
}
