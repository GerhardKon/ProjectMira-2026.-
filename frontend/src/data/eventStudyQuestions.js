import { curatedHistoricalEvents } from './curatedEvents';
import { historicalEvents } from './mockData';
import { normalizeLegacyEvents } from './legacyEventCorrections';
import { categoryById, getPrimaryCategory } from './historicalTaxonomy';
import { verifiedHistoricalEventSupplement } from './verifiedHistoricalEventSupplement';
import { verifiedContextQuestions } from './verifiedContextQuestions';

const contextQuestions = [...verifiedContextQuestions,
  {
    id: 'context-great-wall', category: 'architecture', period: 'Древний и имперский Китай',
    question: 'Как точнее описать историю Великой Китайской стены?',
    choices: ['Её полностью построили при Цинь Шихуанди в 221 году до н. э.', 'Укрепления создавались и перестраивались в разные эпохи; многие известные участки относятся к Мин.', 'Она всегда обозначала современную границу Китая.', 'Её построили только после 1911 года.'], answer: 1,
    explanation: 'Название объединяет разные стены и укрепления, созданные в течение длительного времени. Один маркер не означает, что вся сохранившаяся стена относится к одному году.',
    source: { label: 'UNESCO World Heritage Centre: The Great Wall', url: 'https://whc.unesco.org/en/list/438/' },
  },
  {
    id: 'context-476', category: 'politics', period: 'Поздняя Античность',
    question: 'Что важно помнить о принятой дате 476 год н. э.?',
    choices: ['В этот день прекратилась вся римская государственность.', 'Восточная Римская империя продолжила существовать.', 'В этот год началась Римская республика.', 'Эта дата — точный момент исчезновения всех римских институтов.'], answer: 1,
    explanation: '476 год — условная граница для Западной Римской империи. Восточная империя со столицей в Константинополе продолжала существовать.',
    source: { label: 'Encyclopaedia Britannica: Fall of Rome', url: 'https://www.britannica.com/event/fall-of-Rome' },
  },
  {
    id: 'context-1492', category: 'exploration', period: 'Атлантическая история',
    question: 'Почему формулировку «Колумб открыл Америку» считают неполной?',
    choices: ['До 1492 года Америки не существовало.', 'Экспедиция достигла населённых островов; коренные общества уже жили в Америке.', 'Колумб первым совершил кругосветное путешествие.', 'Европейцы поселились в Америке ещё до античности.'], answer: 1,
    explanation: 'Так называемое «открытие» отражает европейскую перспективу. Народы Таино и другие коренные общества жили в Америке задолго до прибытия экспедиции.',
    source: { label: 'Encyclopaedia Britannica: Christopher Columbus', url: 'https://www.britannica.com/biography/Christopher-Columbus/The-first-voyage' },
  },
  {
    id: 'context-slave-trade', category: 'rights', period: 'Атлантический мир',
    question: 'Что юридически изменил британский закон 1807 года?',
    choices: ['Мгновенно отменил рабство во всех британских колониях.', 'Запретил британскую работорговлю, но не отменил рабство во всей империи.', 'Отменил колониальную систему во всём мире.', 'Установил всеобщее избирательное право.'], answer: 1,
    explanation: 'Запрет работорговли и отмена рабства были разными этапами. В большинстве британских колоний рабство отменили позднее, отдельным законом 1833 года, с переходным периодом.',
    source: { label: 'Encyclopaedia Britannica: Slavery and abolition', url: 'https://www.britannica.com/topic/Slavery/The-movement-for-abolition' },
  },
  {
    id: 'context-suez', category: 'economy', period: 'XIX век: империи и глобальная торговля',
    question: 'Почему Суэцкий канал стал важным для мировой истории?',
    choices: ['Он сократил морской путь между Европой и Азией.', 'Он соединил Атлантический океан с Тихим.', 'Он полностью прекратил торговлю через Средиземное море.', 'Он был построен как железная дорога через Африку.'], answer: 0,
    explanation: 'Канал создал более короткий маршрут между Средиземным и Красным морями и стал стратегически важным узлом мировой торговли и имперского соперничества.',
    source: { label: 'Encyclopaedia Britannica: Suez Canal', url: 'https://www.britannica.com/topic/Suez-Canal' },
  },
  {
    id: 'context-armistice', category: 'conflict', period: 'Первая мировая война',
    question: 'Чем перемирие 11 ноября 1918 года отличалось от мирного договора?',
    choices: ['Оно немедленно решило все послевоенные вопросы.', 'Оно остановило боевые действия, а условия мира обсуждались позднее.', 'Оно создало ООН.', 'Оно было подписано ещё до начала войны.'], answer: 1,
    explanation: 'Перемирие прекратило боевые действия на Западном фронте, но не было окончательным мирным урегулированием.',
    source: { label: 'Encyclopaedia Britannica: Armistice', url: 'https://www.britannica.com/event/World-War-I/The-armistice' },
  },
  {
    id: 'context-wwii', category: 'conflict', period: 'Вторая мировая война',
    question: 'Какое событие стало непосредственным поводом для объявления Великобританией и Францией войны Германии в 1939 году?',
    choices: ['Вторжение Германии в Польшу.', 'Подписание Устава ООН.', 'Падение Берлинской стены.', 'Начало Французской революции.'], answer: 0,
    explanation: 'После вторжения Германии в Польшу 1 сентября 1939 года Великобритания и Франция объявили Германии войну. Причины мирового конфликта были шире одного эпизода.',
    source: { label: 'Encyclopaedia Britannica: World War II', url: 'https://www.britannica.com/event/World-War-II' },
  },
  {
    id: 'context-partition', category: 'society', period: 'Деколонизация Южной Азии',
    question: 'Какое крупное последствие сопровождало раздел Британской Индии в 1947 году?',
    choices: ['Массовое перемещение населения и межобщинное насилие.', 'Немедленное исчезновение всех границ региона.', 'Окончание Второй мировой войны.', 'Создание единого государства без раздела.'], answer: 0,
    explanation: 'Независимость сопровождалась созданием Индии и Пакистана, массовой миграцией и насилием. Личные и региональные истории раздела неодинаковы.',
    source: { label: 'Encyclopaedia Britannica: Partition of India', url: 'https://www.britannica.com/event/Partition-of-India' },
  },
  {
    id: 'context-udhr', category: 'rights', period: 'Послевоенный мир',
    question: 'Как корректнее характеризовать Всеобщую декларацию прав человека 1948 года?',
    choices: ['Как международную декларацию-стандарт, а не договор, автоматически создающий обязательства.', 'Как национальную конституцию Франции.', 'Как военный союз.', 'Как договор, отменивший все войны.'], answer: 0,
    explanation: 'Декларация закрепила общий стандарт прав и свобод и повлияла на последующее международное право, но сама по себе не является договором.',
    source: { label: 'United Nations: Universal Declaration of Human Rights', url: 'https://www.un.org/en/about-us/universal-declaration-of-human-rights' },
  },
  {
    id: 'context-bandung', category: 'diplomacy', period: 'Деколонизация и холодная война',
    question: 'Какую роль сыграла Бандунгская конференция 1955 года?',
    choices: ['Стала площадкой сотрудничества азиатских и африканских стран в период деколонизации.', 'Создала Европейский союз.', 'Подписала капитуляцию Японии.', 'Объединила страны в военный блок НАТО.'], answer: 0,
    explanation: 'Участники обсуждали суверенитет, деколонизацию и международное сотрудничество. Конференция повлияла на дальнейшее движение неприсоединения.',
    source: { label: 'Encyclopaedia Britannica: Bandung Conference', url: 'https://www.britannica.com/event/Bandung-Conference' },
  },
  {
    id: 'context-berlin-wall', category: 'politics', period: 'Холодная война',
    question: 'Какое сочетание факторов помогает объяснить открытие Берлинской стены в 1989 году?',
    choices: ['Мирные протесты и политический кризис в ГДР на фоне перемен в Восточной Европе.', 'Только новое средневековое завоевание Берлина.', 'Создание Великой Китайской стены.', 'Подписание Вестфальского мира.'], answer: 0,
    explanation: 'Открытие границы стало итогом массовой мобилизации, политических изменений и кризиса в ГДР, а не одного изолированного решения.',
    source: { label: 'Encyclopaedia Britannica: Berlin Wall', url: 'https://www.britannica.com/event/Berlin-Wall' },
  },
  {
    id: 'context-industrial-revolution', category: 'technology', period: 'Промышленная революция',
    question: 'Почему неверно объяснять промышленную революцию одним изобретением?',
    choices: ['Она была длительным процессом с технологическими, экономическими и социальными причинами.', 'Потому что паровые машины вообще не применялись.', 'Потому что фабрик не существовало до XX века.', 'Потому что промышленность возникла только в Китае в 221 году до н. э.'], answer: 0,
    explanation: 'Паровые машины были важны, но изменения также зависели от энергии, капитала, рынков, труда, транспорта и институтов.',
    source: { label: 'Science Museum: The Industrial Revolution', url: 'https://www.sciencemuseum.org.uk/objects-and-stories/industry/industrial-revolution' },
  },
  {
    id: 'context-declaration-contradiction', category: 'rights', period: 'Атлантические революции',
    question: 'Какое важное противоречие нужно учитывать, изучая Декларацию независимости США?',
    choices: ['Идеи равенства сосуществовали с рабством и исключением многих людей из политических прав.', 'Документ запрещал любые политические дебаты.', 'Он был принят уже после Гражданской войны.', 'Он провозглашал конец всех колоний мира.'], answer: 0,
    explanation: 'Исторические декларации следует изучать и как политические идеалы, и в контексте того, кому права фактически предоставлялись или отказывались.',
    source: { label: 'U.S. National Archives: Declaration of Independence', url: 'https://www.archives.gov/founding-docs/declaration-transcript' },
  },
  {
    id: 'context-black-death', category: 'health', period: 'Пандемия XIV века',
    question: 'Какой фактор помог «Чёрной смерти» распространяться между регионами?',
    choices: ['Торговые и морские маршруты, соединявшие разные общества.', 'Интернет-коммуникации.', 'Массовая авиация.', 'Печатные телеграфные сообщения.'], answer: 0,
    explanation: 'Пандемия распространилась по связанным торговым сетям. Её последствия, хронология и масштабы смертности различались от региона к региону.',
    source: { label: 'Encyclopaedia Britannica: Black Death', url: 'https://www.britannica.com/event/Black-Death' },
  },
  {
    id: 'context-edict-milan', category: 'religion', period: 'Поздняя Римская империя',
    question: 'Что НЕ следует утверждать об эдикте о веротерпимости 313 года?',
    choices: ['Что он сразу сделал христианство официальной государственной религией Рима.', 'Что он расширил возможность исповедовать религию.', 'Что он относится к правлению Константина и Лициния.', 'Что конфискованное имущество могло быть возвращено.'], answer: 0,
    explanation: 'Эдикт обеспечивал религиозную терпимость; превращение христианства в государственную религию связано с более поздним правлением Феодосия I.',
    source: { label: 'Encyclopaedia Britannica: Edict of Milan', url: 'https://www.britannica.com/event/Edict-of-Milan' },
  },
];

const allEvents = [...normalizeLegacyEvents(historicalEvents), ...curatedHistoricalEvents, ...verifiedHistoricalEventSupplement];
const manualEventIds = new Set([101, 102, 106, 109, 110]);
const eligibleEvents = allEvents.filter((event) => (
  Number.isFinite(event.year) && !manualEventIds.has(event.id) &&
  ['год', 'день', 'традиционная дата', 'условная граница эпохи'].includes(event.datePrecision) &&
  event.sources?.some((source) => source.url && source.url !== '#')
));
const datePool = Array.from(new Set(eligibleEvents.map((event) => event.year))).sort((a, b) => a - b);

function formatStudyYear(year) {
  const absoluteYear = Math.abs(Math.trunc(year));
  return `${absoluteYear} ${year < 0 ? 'до н. э.' : 'н. э.'}`;
}

function makeDistractors(year) {
  const otherYears = datePool.filter((candidate) => candidate !== year && Math.abs(candidate - year) >= 10);
  const sorted = otherYears.sort((a, b) => Math.abs(a - year) - Math.abs(b - year));
  if (sorted.length < 3) return [year - 100, year + 50, year + 100];
  const candidates = [sorted[0], sorted[Math.floor(sorted.length * 0.42)], sorted[Math.floor(sorted.length * 0.78)]];
  return Array.from(new Set(candidates)).slice(0, 3);
}

const chronologyQuestions = eligibleEvents.map((event, index) => {
  const correct = event.year;
  const options = [correct, ...makeDistractors(correct)].map((year) => ({ year, label: formatStudyYear(year) }));
  const offset = index % options.length;
  const rotated = [...options.slice(offset), ...options.slice(0, offset)];
  const source = event.sources[0];
  const category = getPrimaryCategory(event);
  return {
    id: `event-date-${event.id}`,
    eventId: event.id,
    category: category.id,
    period: category.label,
    question: `Какой год в этом атласе указан для события «${event.title}»?`,
    choices: rotated.map((option) => option.label),
    answer: rotated.findIndex((option) => option.year === correct),
    explanation: `${event.title} датируется ${formatStudyYear(correct)}${event.datePrecision ? ` (${event.datePrecision})` : ''}. ${event.description}`,
    source: { label: source.label, url: source.url },
  };
});

export const eventStudyQuestions = [...contextQuestions, ...chronologyQuestions];
