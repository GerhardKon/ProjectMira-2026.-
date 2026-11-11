// Verified causal relations between corpus events.
//
// Every edge here is a chain taught in the standard historical literature, NOT something
// inferred by the graph view from temporal or categorical proximity. Both endpoints must be
// real event ids from the MIRA corpus (numeric ids from the curated/global corpora, 'ru-…'
// ids from the Russia-Eurasia encyclopedia); scripts/validateEventGraph.mjs fails if an
// endpoint is missing or a relation falls outside the vocabulary below.
//
// Semantics:
//   'cause'        — the left event (partly) brought about the right one.
//   'consequence'  — the right event followed from the left one (inverse reading).
//   'part_of'      — the left event is an episode of the larger right-hand event/process.
//   'contemporary' — the two records describe the same process or the same moment from two
//                    corpora; no causality is claimed.

export const VERIFIED_RELATION_TYPES = ['cause', 'consequence', 'part_of', 'contemporary'];

export const VERIFIED_EVENT_RELATIONS = [
  // --- Рим: Рубикон → гражданская война и диктатура → ид мартов → принципат ---
  { from: 9001, to: 9002, relation: 'cause' },
  { from: 9002, to: 1009, relation: 'cause' },

  // --- Первая мировая: Сараево → война → перемирие → Версаль ---
  { from: 1038, to: 2063, relation: 'cause' },
  { from: 2063, to: 1040, relation: 'consequence' },
  { from: 1040, to: 9508, relation: 'cause' },
  { from: 9508, to: 9525, relation: 'cause' },
  { from: 9504, to: 'ru-ww1-brusilov-1916', relation: 'contemporary' },

  // --- Путь ко Второй мировой ---
  { from: 9525, to: 'ru-1939-molotov-ribbentrop-pact', relation: 'cause' },
  { from: 'ru-1939-molotov-ribbentrop-pact', to: 1042, relation: 'cause' },
  { from: 'ru-1939-molotov-ribbentrop-pact', to: 'ru-1939-winter-war-start', relation: 'cause' },

  // --- Восточный фронт: Москва → Сталинград → Курск → Берлин → капитуляция ---
  { from: 2038, to: 2039, relation: 'cause' },
  { from: 2039, to: 2040, relation: 'cause' },
  { from: 2040, to: 2041, relation: 'cause' },
  { from: 2041, to: 9533, relation: 'cause' },
  { from: 9533, to: 'ru-1945-unconditional-surrender-act', relation: 'consequence' },
  { from: 'ru-1945-unconditional-surrender-act', to: 'ru-1946-nuremberg-trials-verdict', relation: 'cause' },
  { from: 'ru-ww2-stalingrad-1942', to: 2040, relation: 'contemporary' },
  { from: 2043, to: 'ru-1945-yalta-conference', relation: 'contemporary' },
  { from: 2043, to: 'ru-1945-potsdam-conference', relation: 'consequence' },
  { from: 'ru-1945-japan-surrender-ww2-end', to: 9534, relation: 'contemporary' },

  // --- Холодная война ---
  { from: 2046, to: 9452, relation: 'cause' },
  { from: 'ru-1950-korean-war-mig-15-aces', to: 9452, relation: 'part_of' },
  { from: 'ru-1956-twentieth-congress-secret-speech', to: 'ru-1956-hungarian-crisis', relation: 'cause' },
  { from: 2051, to: 'ru-1968-danube-operation-prague-spring', relation: 'cause' },
  { from: 9538, to: 2050, relation: 'cause' },
  { from: 2050, to: 'ru-1962-cuban-missile-crisis', relation: 'contemporary' },
  { from: 'ru-1979-afghan-war-amin-palace-storm', to: 2053, relation: 'part_of' },
  { from: 'ru-1979-afghan-war-amin-palace-storm', to: 'ru-1989-afghanistan-troop-withdrawal', relation: 'consequence' },

  // --- Космическая программа ---
  { from: 1047, to: 'ru-1957-laika-first-dog-in-orbit', relation: 'cause' },
  { from: 1047, to: 'ru-space-gagarin-1961', relation: 'cause' },
  { from: 1047, to: 'ru-space-sputnik-1957', relation: 'contemporary' },

  // --- Россия: революция 1905 и Великие реформы ---
  { from: 'ru-1904-port-arthur-defense-kondratenko', to: 'ru-1905-bloody-sunday', relation: 'cause' },
  { from: 'ru-1905-bloody-sunday', to: 'ru-rev-manifest-1905', relation: 'cause' },
  { from: 'ru-1905-tsushima-naval-battle', to: 'ru-rev-manifest-1905', relation: 'cause' },
  { from: 'ru-rev-manifest-1905', to: 2029, relation: 'cause' },
  { from: 9566, to: 2024, relation: 'cause' },
  { from: 2024, to: 2025, relation: 'cause' },
  { from: 2024, to: 'ru-1864-zemstvo-reform', relation: 'contemporary' },

  // --- Россия: 1917 → Гражданская война → СССР → индустриализация ---
  { from: 2030, to: 2031, relation: 'cause' },
  { from: 2031, to: 2032, relation: 'cause' },
  { from: 2032, to: 'ru-1918-czech-legion-revolt', relation: 'cause' },
  { from: 2031, to: 2033, relation: 'cause' },
  { from: 'ru-1921-kronstadt-rebellion', to: 'ru-1921-nep-introduction', relation: 'cause' },
  { from: 'ru-1925-industrialization-congress', to: 2035, relation: 'cause' },
  { from: 2035, to: 2036, relation: 'cause' },
  { from: 2033, to: 'ru-ussr-creation-1922', relation: 'contemporary' },

  // --- Россия: Северная война и империя ---
  { from: 'ru-1708-lesnaya-battle', to: 2017, relation: 'cause' },
  { from: 2017, to: 'ru-peter-empire-1721', relation: 'cause' },
  { from: 2017, to: 'ru-peter-poltava-1709', relation: 'contemporary' },

  // --- Ордынское иго → Куликово → Стояние на Угре ---
  { from: 1016, to: 'ru-horde-baty-1237', relation: 'cause' },
  { from: 'ru-1238-moscow-sack', to: 'ru-horde-baty-1237', relation: 'part_of' },
  { from: 'ru-horde-baty-1237', to: 2005, relation: 'cause' },
  { from: 2005, to: 2006, relation: 'consequence' },
  { from: 2006, to: 'ru-1480-ugra-details', relation: 'contemporary' },

  // --- Крещение Руси (две записи одного процесса) ---
  { from: 'ru-988-baptism-dnepr', to: 2001, relation: 'part_of' },
  { from: 2001, to: 'ru-rus-bapt-988', relation: 'contemporary' },
  { from: 2001, to: 9347, relation: 'contemporary' },

  // --- Позднесредневековый и раннемодерный поворот ---
  { from: 1020, to: 107, relation: 'cause' },
  { from: 1031, to: 9624, relation: 'cause' },
  { from: 107, to: 9601, relation: 'cause' },
  { from: 9602, to: 9369, relation: 'contemporary' },

  // --- Палеолит Евразии: два параллельных центра древнейших людей ---
  { from: 'ru-paleo-denisova-50000', to: 'ru-paleo-sungir-30000', relation: 'contemporary' },

  // --- Закат СССР ---
  { from: 2054, to: 1048, relation: 'cause' },
  { from: 1048, to: 2055, relation: 'contemporary' },
  { from: 1048, to: 'ru-1991-belovezha-accords-cis-creation', relation: 'cause' },
  { from: 'ru-1991-belovezha-accords-cis-creation', to: 1049, relation: 'part_of' },
  { from: 1049, to: 2056, relation: 'contemporary' },
  { from: 9544, to: 'ru-1986-chernobyl-catastrophe-liquidators', relation: 'contemporary' },
];

const relationTypeSet = new Set(VERIFIED_RELATION_TYPES);

export function isVerifiedRelationType(relation) {
  return relationTypeSet.has(relation);
}

/** All verified edges that touch one event id, regardless of direction. */
export function getVerifiedRelationsForEvent(eventId, relations = VERIFIED_EVENT_RELATIONS) {
  if (eventId === undefined || eventId === null) return [];
  const key = String(eventId);
  return relations.filter((edge) => String(edge.from) === key || String(edge.to) === key);
}

/** Verified neighbours of an event: [{ id, relation, direction: 'out'|'in', edge }]. */
export function getVerifiedNeighbours(eventId, relations = VERIFIED_EVENT_RELATIONS) {
  const key = String(eventId);
  const neighbours = [];
  relations.forEach((edge) => {
    if (String(edge.from) === key) neighbours.push({ id: edge.to, relation: edge.relation, direction: 'out', edge });
    if (String(edge.to) === key) neighbours.push({ id: edge.from, relation: edge.relation, direction: 'in', edge });
  });
  return neighbours;
}

export function isVerifiedPair(fromId, toId, relations = VERIFIED_EVENT_RELATIONS) {
  const a = String(fromId);
  const b = String(toId);
  return relations.some((edge) => (String(edge.from) === a && String(edge.to) === b)
    || (String(edge.from) === b && String(edge.to) === a));
}

export default VERIFIED_EVENT_RELATIONS;
