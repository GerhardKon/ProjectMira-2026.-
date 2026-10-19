// Cartographic data for continent styling and continent typography labels

export const continentalTintFeatureCollection = {
  type: "FeatureCollection",
  features: []
};

export const continentLabelsFeatureCollection = {
  type: "FeatureCollection",
  features: [
    // === Level 1: Primary Continents (visible from zoom 0 to 4.5) ===
    {
      type: "Feature",
      id: "label-africa",
      properties: {
        name: "А Ф Р И К А",
        minzoom: 0.5,
        maxzoom: 4.8,
        color: "#fde68a",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 13,
        sizeMedium: 17,
        sizeLarge: 20,
      },
      geometry: { type: "Point", coordinates: [21.0, 3.5] }
    },
    {
      type: "Feature",
      id: "label-north-america",
      properties: {
        name: "С Е В Е Р Н А Я   А М Е Р И К А",
        minzoom: 0.5,
        maxzoom: 4.8,
        color: "#e0f2fe",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 12,
        sizeMedium: 16,
        sizeLarge: 19,
      },
      geometry: { type: "Point", coordinates: [-98.0, 41.5] }
    },
    {
      type: "Feature",
      id: "label-south-america",
      properties: {
        name: "Ю Ж Н А Я   А М Е Р И К А",
        minzoom: 0.5,
        maxzoom: 4.8,
        color: "#dcfce7",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 12,
        sizeMedium: 16,
        sizeLarge: 19,
      },
      geometry: { type: "Point", coordinates: [-58.0, -17.0] }
    },
    {
      type: "Feature",
      id: "label-eurasia",
      properties: {
        name: "Е В Р А З И Я",
        minzoom: 0.5,
        maxzoom: 4.2,
        color: "#fef08a",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 13,
        sizeMedium: 17,
        sizeLarge: 20,
      },
      geometry: { type: "Point", coordinates: [80.0, 52.0] }
    },
    {
      type: "Feature",
      id: "label-siberia",
      properties: {
        name: "С И Б И Р Ь",
        minzoom: 1.5,
        maxzoom: 5.5,
        color: "#ccfbf1",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 11,
        sizeMedium: 15,
        sizeLarge: 18,
      },
      geometry: { type: "Point", coordinates: [100.0, 62.0] }
    },
    {
      type: "Feature",
      id: "label-australia",
      properties: {
        name: "А В С Т Р А Л И Я",
        minzoom: 0.5,
        maxzoom: 5.2,
        color: "#ffedd5",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 12,
        sizeMedium: 15,
        sizeLarge: 18,
      },
      geometry: { type: "Point", coordinates: [134.0, -25.0] }
    },
    {
      type: "Feature",
      id: "label-antarctica",
      properties: {
        name: "А Н Т А Р К Т И Д А",
        minzoom: 0.5,
        maxzoom: 5.0,
        color: "#ffffff",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 12,
        sizeMedium: 16,
        sizeLarge: 19,
      },
      geometry: { type: "Point", coordinates: [0.0, -82.0] }
    },
    {
      type: "Feature",
      id: "label-oceania",
      properties: {
        name: "О К Е А Н И Я",
        minzoom: 0.8,
        maxzoom: 5.0,
        color: "#cffafe",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 11,
        sizeMedium: 14,
        sizeLarge: 17,
      },
      geometry: { type: "Point", coordinates: [-155.0, -10.0] }
    },

    // === Level 2: Macro-Regions & Cultural Zones (visible zoom 2.8 to 7.0) ===
    {
      type: "Feature",
      id: "label-sub-sahel",
      properties: {
        name: "САХЕЛЬ И ЗАПАДНАЯ АФРИКА",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fcd34d",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [2.0, 14.0] }
    },
    {
      type: "Feature",
      id: "label-sub-horn",
      properties: {
        name: "ВОСТОЧНАЯ АФРИКА",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fcd34d",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [38.0, 5.0] }
    },
    {
      type: "Feature",
      id: "label-sub-south-africa",
      properties: {
        name: "ЮЖНАЯ АФРИКА",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fcd34d",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [24.0, -24.0] }
    },
    {
      type: "Feature",
      id: "label-sub-mesoamerica",
      properties: {
        name: "МЕЗОАМЕРИКА",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#a7f3d0",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-96.0, 17.5] }
    },
    {
      type: "Feature",
      id: "label-sub-andes",
      properties: {
        name: "АНДЫ",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#a7f3d0",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-74.0, -12.0] }
    },
    {
      type: "Feature",
      id: "label-sub-amazon",
      properties: {
        name: "БАССЕЙН АМАЗОНКИ",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#a7f3d0",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-60.0, -4.0] }
    },
    {
      type: "Feature",
      id: "label-sub-woodland",
      properties: {
        name: "ВУДЛЕНД",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#bae6fd",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-85.0, 37.0] }
    },
    {
      type: "Feature",
      id: "label-sub-southwest",
      properties: {
        name: "ЮГО-ЗАПАД (ПУЭБЛО)",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fed7aa",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-110.0, 34.0] }
    },
    {
      type: "Feature",
      id: "label-sub-plains",
      properties: {
        name: "ВЕЛИКИЕ РАВНИНЫ",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fed7aa",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-102.0, 46.0] }
    },
    {
      type: "Feature",
      id: "label-sub-steppe",
      properties: {
        name: "ВЕЛИКАЯ СТЕПЬ",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fef08a",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [68.0, 47.0] }
    },
    {
      type: "Feature",
      id: "label-sub-indus",
      properties: {
        name: "ИНДОСТАН",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#fdba74",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [78.0, 22.0] }
    },
    {
      type: "Feature",
      id: "label-sub-polynesia",
      properties: {
        name: "ПОЛИНЕЗИЯ",
        minzoom: 2.8,
        maxzoom: 6.8,
        color: "#a5f3fc",
        haloColor: "rgba(9, 16, 24, 0.95)",
        sizeSmall: 10,
        sizeMedium: 12,
        sizeLarge: 14,
      },
      geometry: { type: "Point", coordinates: [-140.0, -15.0] }
    }
  ]
};
