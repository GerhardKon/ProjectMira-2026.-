import React, { useState, useMemo } from 'react';
import {
  BrainCircuit,
  BookOpen,
  Send,
  Sparkles,
  Lightbulb,
  CheckCircle2,
  Clock,
  Compass,
  ArrowRight,
  X,
  Target,
  FileText,
  AlertTriangle,
  Zap,
  HelpCircle,
  RotateCcw,
  Layers,
  GraduationCap
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { formatHistoricalYear } from '../data/timelinePeriods';
import './AiHistoryTutorModal.css';

const TUTOR_LESSONS = {
  modern: {
    topic: 'Новейшая история и глобализация (XXI век)',
    fipiCode: 'Блок 4.7 ФИПИ · Россия и мир в начале XXI века',
    examFrequency: 'Высокая частотность (Задания 17, 18, 19 КИМ ЕГЭ)',
    context: 'Эпоха стремительного научно-технического прогресса, освоения дальнего космоса и формирования многополярной архитектуры.',
    examTips: [
      'В Задании 19 (всеобщая история) часто просят сопоставить научно-технические достижения России и зарубежных стран (МКС, JWST, марсианские миссии).',
      'Обязательно выучите термины: «глобализация», «многополярный мир», «цифровой суверенитет», «углеродный нейтралитет».',
      'Не путайте международные климатические инициативы: Киотский протокол (1997), Парижское соглашение (2015) и Куньмин-Монреальский пакт (2022).'
    ],
    terms: ['Глобализация', 'Многополярность', 'Цифровизация', 'Космическая интеграция', 'Суверенитет'],
    causesAndEffects: {
      cause: 'Переход ведущих экономик к постиндустриальному укладу, развитие микроэлектроники и интернета после цифровой революции конца XX века.',
      process: 'Автоматизация глубокого космоса (миссии Perseverance, телескоп JWST), внедрение ИИ, переход к «зелёной» энергетике и многополярности.',
      effect: 'Формирование глобального информационного пространства, появление новых конвенций по климату и трансформация мирового баланса сил.'
    },
    russiaSync: 'Реализация национальных проектов, цифровизация государственных институтов, развитие космодрома Восточный и орбитальных группировок.',
    worldSync: 'Запуск JWST (2021), высадка индийского модуля на Луну (2023), Куньминское соглашение ООН (2022), масштабное внедрение генеративного ИИ.',
    quiz: {
      question: 'В каком году состоялся запуск космического телескопа нового поколения имени Джеймса Уэбба (JWST)?',
      options: ['2018 год', '2021 год', '2023 год', '2025 год'],
      correctIndex: 1,
      explanation: 'Телескоп JWST был успешно выведен на орбиту 25 декабря 2021 года с космодрома Куру в рамках совместной программы NASA, ESA и CSA.'
    }
  },
  ww2: {
    topic: 'Великая Отечественная и Вторая мировая война (1939–1945)',
    fipiCode: 'Блок 3.4 ФИПИ · Обязательное задание 17 (до 20% КИМ)',
    examFrequency: 'Максимальная обязательная частотность (100% вариантов КИМ)',
    context: 'Величайшее противостояние XX века, победа над нацизмом и формирование Ялтинско-Потсдамской системы международных отношений.',
    examTips: [
      'В Задании 17 обязательно называть командующих фронтами (Г. К. Жуков, К. К. Рокоссовский, И. С. Конев, А. М. Василевский).',
      'Четко различайте три конференции «Большой тройки»: Тегеран (1943), Ялта (февраль 1945) и Потсдам (июль–август 1945).',
      'На картах безошибочно определяйте контрнаступление под Москвой (Тайфун), Сталинград (Уран, Кольцо) и Курскую дугу (Цитадель).'
    ],
    terms: ['Коренной перелом', 'Ленд-лиз', 'Антигитлеровская коалиция', 'Репарации', 'Денацификация'],
    causesAndEffects: {
      cause: 'Агрессивная экспансия нацистского блока Оси, крах Версальской системы и политика «умиротворения агрессора» западными державами.',
      process: 'Героическая оборона Москвы (1941), коренной перелом под Сталинградом и на Курской дуге (1942–1943), операция «Багратион» и взятие Берлина (1945).',
      effect: 'Полный разгром нацистской Германии и милитаристской Японии, создание Организации Объединенных Наций (ООН), Нюрнбергский трибунал.'
    },
    russiaSync: 'Эвакуация промышленности на Урал и в Сибирь, трудовой подвиг тыла, полководческое искусство Ставки Верховного Главнокомандования.',
    worldSync: 'Открытие Второго фронта в Нормандии («Оверлорд», 1944), Тихоокеанский театр военных действий, подписание Устава ООН в Сан-Франциско (1945).',
    quiz: {
      question: 'Какая битва 1943 года ознаменовала окончательное завершение коренного перелома в Великой Отечественной войне?',
      options: ['Битва за Москву', 'Сталинградская битва', 'Битва на Курской дуге', 'Берлинская операция'],
      correctIndex: 2,
      explanation: 'Победа на Курской дуге (июль–август 1943 г.) окончательно закрепила стратегическую инициативу за Красной Армией и завершила коренной перелом.'
    }
  },
  empire: {
    topic: 'Российская империя: эпоха реформ, модернизации и войн (XIX в.)',
    fipiCode: 'Блок 2.2–2.5 ФИПИ · Общественная мысль и модернизация',
    examFrequency: 'Высокая частотность (Задания 17, 18, 20 КИМ)',
    context: 'Отечественная война 1812 года, восстание декабристов, отмена крепостного права и Великие реформы 1860–1870-х годов.',
    examTips: [
      'Обязательно выучите условия Крестьянской реформы 1861 г.: временнообязанное состояние, выкупные платежи, отрезки, уставные грамоты.',
      'Судебная реформа 1864 г. ввела суд присяжных, гласность, состязательность сторон и бессословность.',
      'На картах 1812 года помните: Тарутинский марш-манёвр, Шевардино, батарея Раевского, переправа через Березину.'
    ],
    terms: ['Выкупная операция', 'Временнообязанные', 'Земство', 'Суд присяжных', 'Гласность'],
    causesAndEffects: {
      cause: 'Кризис феодально-крепостнической системы, отставание в Крымской войне 1853–1856 гг. и нарастание крестьянских волнений.',
      process: 'Манифест 19 февраля 1861 г., судебная, земская, городская реформы и военная реформа Милютина (всеобщая воинская повинность 1874 г.).',
      effect: 'Ускорение промышленного переворота, формирование независимого судопроизводства и земского самоуправления при сохранении самодержавия.'
    },
    russiaSync: 'Строительство Транссибирской магистрали, расцвет русской классической литературы, музыки и науки (Менделеев, Чайковский, Толстой).',
    worldSync: 'Объединение Германии (Бисмарк, 1871 г.), объединение Италии (Рисорджименто), Гражданская война в США (1861–1865 гг.).',
    quiz: {
      question: 'В каком году император Александр II подписал Манифест об отмене крепостного права в Российской империи?',
      options: ['1855 год', '1861 год', '1864 год', '1881 год'],
      correctIndex: 1,
      explanation: '19 февраля (3 марта по новому стилю) 1861 года Александр II подписал Манифест и Положения об освобождении помещичьих крестьян.'
    }
  },
  ancient: {
    topic: 'Древняя Русь и Средневековье (IX–XV века)',
    fipiCode: 'Блок 1.1–1.4 ФИПИ · Становление государственности и культура',
    examFrequency: 'Базовая частотность (Задания 1, 3, 18 КИМ)',
    context: 'Путь из варяг в греки, Крещение Руси, феодальная раздробленность, монгольское нашествие и объединение вокруг Москвы.',
    examTips: [
      'В Задании 18 помните последствия Крещения Руси (988 г.): укрепление великокняжеской власти, каменное зодчество, династические браки с европейскими монархами.',
      'На карте безошибочно различайте битву на Калке (1223), Ледовое побоище (1242) и Куликовскую битву (1380).',
      'Запомните авторов ключевых источников: «Повесть временных лет» (Нестор), «Слово о полку Игореве», «Русская Правда» (Ярослав Мудрый).'
    ],
    terms: ['Путь из варяг в греки', 'Полюдье', 'Уроки и погосты', 'Русская Правда', 'Вира'],
    causesAndEffects: {
      cause: 'Развитие речного транзита («из варяг в греки»), консолидация восточнославянских племенных союзов и необходимость обороны от кочевников.',
      process: 'Поход Олега на Киев в 882 г., принятие христианства князем Владимиром в 988 г., кодификация законов Ярославом Мудрым.',
      effect: 'Вхождение Руси в круг ведущих европейских христианских держав, расцвет монументальной архитектуры и летописания.'
    },
    russiaSync: 'Возведение Софийских соборов в Киеве и Новгороде, создание школы книжного просвещения Ярославом Мудрым.',
    worldSync: 'Золотой век Византийской империи при Василии II Болгаробойце, становление Священной Римской империи в Европе (Оттон I).',
    quiz: {
      question: 'Какой киевский князь осуществил Крещение Руси в 988 году?',
      options: ['Князь Олег Вещий', 'Князь Святослав Игоревич', 'Князь Владимир Святославич', 'Князь Ярослав Мудрый'],
      correctIndex: 2,
      explanation: 'Крещение Руси осуществил князь Владимир I Святославич (Святой/Красное Солнышко), приняв крещение в Херсонесе (Корсуни).'
    }
  }
};

export default function AiHistoryTutorModal({
  isOpen,
  onClose,
  selectedYear = 2022,
  activeEvent = null
}) {
  const [activeTab, setActiveTab] = useState('exam'); // 'exam' | 'lesson' | 'chat' | 'quiz'
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'tutor',
      text: `Приветствую! Я персональный ИИ-педагог MIRA. В настоящий момент на шкале времени выбран ${formatHistoricalYear(selectedYear)}.

Готов разобрать для вас ключевые причинно-следственные связи (Задания 17/18 ЕГЭ), объяснить сложные термины кодификатора ФИПИ или провести синхронный срез эпохи. Что изучим в первую очередь?`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState(null);
  const [hasAnsweredQuiz, setHasAnsweredQuiz] = useState(false);

  const eraKey = useMemo(() => {
    const y = Number(selectedYear);
    if (y >= 1990) return 'modern';
    if (y >= 1900 && y < 1990) return 'ww2';
    if (y >= 1700 && y < 1900) return 'empire';
    return 'ancient';
  }, [selectedYear]);

  const currentLesson = TUTOR_LESSONS[eraKey];

  const handleSendMessage = (customText = null) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    const userMsg = { sender: 'user', text: textToSend };
    setChatMessages((prev) => [...prev, userMsg]);
    setInputText('');

    setTimeout(() => {
      let reply = '';
      const q = textToSend.toLowerCase();

      if (q.includes('причин') || q.includes('почему') || q.includes('следств') || q.includes('17') || q.includes('18')) {
        reply = `Разбор каузальности для ${formatHistoricalYear(selectedYear)} (по стандартам критериев ФИПИ):\n\n1. Предпосылка: ${currentLesson.causesAndEffects.cause}\n\n2. Процесс: ${currentLesson.causesAndEffects.process}\n\n3. Историческое следствие: ${currentLesson.causesAndEffects.effect}\n\n💡 Совет эксперта: при оформлении ответа в бланке №2 избегайте односложных формулировок — связывайте конкретное историческое действие с его политическим или экономическим результатом!`;
      } else if (q.includes('егэ') || q.includes('огэ') || q.includes('экзамен') || q.includes('ловушк')) {
        reply = `Типичные экзаменационные ловушки по блоку "${currentLesson.topic}":\n\n• ${currentLesson.examTips[0]}\n• ${currentLesson.examTips[1]}\n• ${currentLesson.examTips[2]}\n\n📌 На картографическом практикуме всегда ориентируйтесь по ключевым географическим ориентирам (реки, узловые крепости), так как составители экзамена часто скрывают подписи городов!`;
      } else if (q.includes('дат') || q.includes('запомнить') || q.includes('мнемоник')) {
        reply = `Мнемонический совет для запоминания дат периода ${formatHistoricalYear(selectedYear)}:\n\n1. Связывайте событие с географической локацией на глобусе MIRA — зрительная привязка к карте активирует пространственную память.\n2. Используйте принцип «синхронного шага»: сопоставляйте дату России с мировым событием того же десятилетия.\n3. Группируйте реформы по логическим блокам (например, военная, судебная и крестьянская реформы развивались взаимосвязанно).`;
      } else if (q.includes('термин') || q.includes('поняти')) {
        reply = `Ключевой понятийный аппарат кодификатора для периода:\n• ${currentLesson.terms.join(', ')}.\n\nКаждый из этих терминов может встретиться в Задании 19 (раскрытие исторического понятия с указанием конкретного исторического факта).`;
      } else {
        reply = `По срезу ${formatHistoricalYear(selectedYear)}${activeEvent ? ` (в контексте события «${activeEvent.title}»)` : ''}:\n\nЭто один из ключевых поворотных пунктов программы. Составители экзаменов особенно ценят понимание того, как это событие повлияло на положение сословий и международный статус державы.\n\nХотите составить пример эталонного ответа для экзаменационного бланка?`;
      }

      setChatMessages((prev) => [...prev, { sender: 'tutor', text: reply }]);
    }, 400);
  };

  const handleSelectQuizOption = (index) => {
    if (hasAnsweredQuiz) return;
    setSelectedQuizAnswer(index);
    setHasAnsweredQuiz(true);
  };

  const handleResetQuiz = () => {
    setSelectedQuizAnswer(null);
    setHasAnsweredQuiz(false);
  };

  const handleTermClick = (term) => {
    setActiveTab('chat');
    handleSendMessage(`Объясни термин «${term}» для экзаменационного бланка с историческим фактом.`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="ai-tutor-dialog">
        {/* Futuristic Symmetrical Header */}
        <div className="ai-tutor-header">
          <div className="ai-tutor-header-glow" />
          <div className="ai-tutor-brand">
            <div className="ai-tutor-avatar-frame">
              <BrainCircuit size={24} />
              <span className="ai-tutor-avatar-pulse" />
            </div>
            <div className="ai-tutor-titles">
              <div className="ai-tutor-title-row">
                <DialogTitle className="ai-tutor-main-title">
                  ИИ-педагог по истории MIRA
                </DialogTitle>
                <span className="ai-tutor-badge-fipi">
                  ФИПИ 2024–2026 Ready
                </span>
              </div>
              <DialogDescription className="ai-tutor-subtitle">
                <span className="ai-tutor-subtitle-lead">Персональный наставник</span>
                <span className="ai-tutor-dot-sep">·</span>
                <span className="ai-tutor-context-chip">
                  <Clock size={11} /> {formatHistoricalYear(selectedYear)}
                </span>
                {activeEvent && (
                  <>
                    <span className="ai-tutor-dot-sep">·</span>
                    <span className="ai-tutor-event-chip" title={activeEvent.title}>
                      {activeEvent.title}
                    </span>
                  </>
                )}
              </DialogDescription>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose(false)}
            className="ai-tutor-close-btn"
            aria-label="Закрыть окно ИИ-педагога"
          >
            <X size={17} />
          </button>
        </div>

        {/* Tab Navigation Segmented Bar */}
        <div className="ai-tutor-tabs-bar">
          <div className="ai-tutor-tabs-segmented">
            <button
              type="button"
              onClick={() => setActiveTab('exam')}
              className={`ai-tutor-tab-item ${activeTab === 'exam' ? 'is-active' : ''}`}
            >
              <Target size={14} /> <span>Подготовка к ЕГЭ/ОГЭ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lesson')}
              className={`ai-tutor-tab-item ${activeTab === 'lesson' ? 'is-active' : ''}`}
            >
              <BookOpen size={14} /> <span>Синхронный конспект</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`ai-tutor-tab-item ${activeTab === 'quiz' ? 'is-active' : ''}`}
            >
              <Zap size={14} /> <span>Экспресс-тренажёр</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`ai-tutor-tab-item ${activeTab === 'chat' ? 'is-active' : ''}`}
            >
              <Sparkles size={14} /> <span>Диалог с наставником</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="ai-tutor-body">
          {/* TAB 1: EXAM PREP */}
          {activeTab === 'exam' && (
            <>
              {/* Topic Focus Header Card */}
              <div className="ai-tutor-panel ai-tutor-panel--accent">
                <div className="ai-tutor-panel-header">
                  <span className="ai-tutor-panel-kicker">
                    <Target size={13} /> {currentLesson.fipiCode}
                  </span>
                  <span className="ai-tutor-freq-badge">
                    <span className="ai-tutor-freq-pulse" />
                    {currentLesson.examFrequency}
                  </span>
                </div>
                <h3 className="ai-tutor-panel-heading">{currentLesson.topic}</h3>
                <p className="ai-tutor-panel-desc">{currentLesson.context}</p>
              </div>

              {/* Task 17/18 Cause & Effect Connected Pipeline */}
              <div className="ai-tutor-panel">
                <div className="ai-tutor-panel-header">
                  <span className="ai-tutor-panel-kicker">
                    <FileText size={13} /> Задания 17 и 18: Причинно-следственный анализ
                  </span>
                  <span className="ai-tutor-panel-tag">Формула полного балла КИМ</span>
                </div>
                <div className="ai-tutor-pipeline">
                  <div className="ai-tutor-pipeline-step ai-tutor-pipeline-step--cause">
                    <div className="ai-tutor-step-header">
                      <span className="ai-tutor-step-num">01</span>
                      <span className="ai-tutor-step-title">Предпосылка</span>
                      <Lightbulb size={14} className="ai-tutor-step-icon" />
                    </div>
                    <p className="ai-tutor-step-text">{currentLesson.causesAndEffects.cause}</p>
                  </div>

                  <div className="ai-tutor-pipeline-arrow" aria-hidden="true">
                    <ArrowRight size={16} />
                  </div>

                  <div className="ai-tutor-pipeline-step ai-tutor-pipeline-step--process">
                    <div className="ai-tutor-step-header">
                      <span className="ai-tutor-step-num">02</span>
                      <span className="ai-tutor-step-title">Ход и процесс</span>
                      <RotateCcw size={14} className="ai-tutor-step-icon" />
                    </div>
                    <p className="ai-tutor-step-text">{currentLesson.causesAndEffects.process}</p>
                  </div>

                  <div className="ai-tutor-pipeline-arrow" aria-hidden="true">
                    <ArrowRight size={16} />
                  </div>

                  <div className="ai-tutor-pipeline-step ai-tutor-pipeline-step--effect">
                    <div className="ai-tutor-step-header">
                      <span className="ai-tutor-step-num">03</span>
                      <span className="ai-tutor-step-title">Последствие</span>
                      <CheckCircle2 size={14} className="ai-tutor-step-icon" />
                    </div>
                    <p className="ai-tutor-step-text">{currentLesson.causesAndEffects.effect}</p>
                  </div>
                </div>
              </div>

              {/* Examiner Traps: Structured Advisory Cards */}
              <div className="ai-tutor-traps-panel">
                <div className="ai-tutor-traps-title">
                  <div className="ai-tutor-traps-icon-wrap">
                    <AlertTriangle size={15} />
                  </div>
                  <span>Предостережения экспертов экзаменационной комиссии</span>
                </div>
                <div className="ai-tutor-traps-grid">
                  {currentLesson.examTips.map((tip, i) => (
                    <div key={i} className="ai-tutor-trap-card">
                      <div className="ai-tutor-trap-index">0{i + 1}</div>
                      <div className="ai-tutor-trap-body">{tip}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mandatory Codifier Terms Panel */}
              <div className="ai-tutor-terms-panel">
                <div className="ai-tutor-terms-header">
                  <span className="ai-tutor-terms-title">
                    <BookOpen size={13} /> Понятийный аппарат кодификатора (Задание 19)
                  </span>
                  <span className="ai-tutor-terms-sub">
                    Нажмите на термин для мгновенного разбора в диалоге с ИИ
                  </span>
                </div>
                <div className="ai-tutor-terms-chips">
                  {currentLesson.terms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleTermClick(term)}
                      className="ai-tutor-term-chip"
                      title={`Разобрать определение термина «${term}» в диалоге с ИИ`}
                    >
                      <span>{term}</span>
                      <span className="ai-tutor-term-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: SYNCHRONOUS LESSON */}
          {activeTab === 'lesson' && (
            <>
              <div className="ai-tutor-panel ai-tutor-panel--accent">
                <div className="ai-tutor-panel-header">
                  <span className="ai-tutor-panel-kicker">
                    <Clock size={13} /> Синхронистический срез: {formatHistoricalYear(selectedYear)}
                  </span>
                  <span className="ai-tutor-sync-badge">
                    Задание 19/21 ЕГЭ (Сравнение)
                  </span>
                </div>
                <h3 className="ai-tutor-panel-heading">
                  Сопоставление процессов в России и мире
                </h3>
                <p className="ai-tutor-panel-desc">
                  В историко-культурном стандарте ключевое значение имеет понимание синхронности процессов: реформы и сдвиги в России происходили в общем контексте всемирной истории.
                </p>
              </div>

              <div className="ai-tutor-compare-grid">
                <div className="ai-tutor-compare-card ai-tutor-compare-card--ru">
                  <div className="ai-tutor-compare-card-header">
                    <span className="ai-tutor-compare-flag">🇷🇺</span>
                    <h5>Отечественная история</h5>
                  </div>
                  <p>{currentLesson.russiaSync}</p>
                </div>
                <div className="ai-tutor-compare-card ai-tutor-compare-card--world">
                  <div className="ai-tutor-compare-card-header">
                    <span className="ai-tutor-compare-flag">🌐</span>
                    <h5>Всемирная история</h5>
                  </div>
                  <p>{currentLesson.worldSync}</p>
                </div>
              </div>

              <div className="ai-tutor-globe-cta">
                <div className="ai-tutor-globe-cta-info">
                  <div className="ai-tutor-globe-cta-icon">
                    <Compass size={22} />
                  </div>
                  <div>
                    <h4 className="ai-tutor-globe-cta-title">
                      Исследовать события эпохи на интерактивном глобусе
                    </h4>
                    <p className="ai-tutor-globe-cta-desc">
                      На карте MIRA маркеры вокруг {formatHistoricalYear(selectedYear)} строго откалиброваны во времени.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onClose(false)}
                  className="ai-tutor-globe-cta-btn"
                >
                  <span>Вернуться к карте</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </>
          )}

          {/* TAB 3: QUIZ SIMULATOR */}
          {activeTab === 'quiz' && (
            <div className="ai-tutor-quiz-box">
              <div className="ai-tutor-panel ai-tutor-panel--accent">
                <div className="ai-tutor-panel-header">
                  <span className="ai-tutor-panel-kicker">
                    <Zap size={13} /> Экспресс-тренажёр знаний
                  </span>
                  <span className="ai-tutor-quiz-badge">
                    Эпоха: {formatHistoricalYear(selectedYear)}
                  </span>
                </div>
                <h3 className="ai-tutor-panel-heading">Проверьте себя перед уроком или экзаменом</h3>
                <p className="ai-tutor-panel-desc">
                  Выберите правильный вариант ответа. ИИ-педагог сразу покажет экспертное пояснение и исторический контекст.
                </p>
              </div>

              <div className="ai-tutor-quiz-q-wrap">
                <div className="ai-tutor-quiz-q-tag">
                  <span>Контрольный вопрос</span>
                </div>
                <div className="ai-tutor-quiz-q">
                  {currentLesson.quiz.question}
                </div>
              </div>

              <div className="ai-tutor-quiz-options">
                {currentLesson.quiz.options.map((option, idx) => {
                  let statusClass = '';
                  if (hasAnsweredQuiz) {
                    if (idx === currentLesson.quiz.correctIndex) {
                      statusClass = 'is-correct';
                    } else if (idx === selectedQuizAnswer) {
                      statusClass = 'is-wrong';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasAnsweredQuiz}
                      onClick={() => handleSelectQuizOption(idx)}
                      className={`ai-tutor-quiz-opt ${statusClass}`}
                    >
                      <span className="ai-tutor-quiz-letter">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="ai-tutor-quiz-text">{option}</span>
                    </button>
                  );
                })}
              </div>

              {hasAnsweredQuiz && (
                <div className={`ai-tutor-quiz-feedback ${selectedQuizAnswer === currentLesson.quiz.correctIndex ? 'ai-tutor-quiz-feedback--good' : 'ai-tutor-quiz-feedback--bad'}`}>
                  {selectedQuizAnswer === currentLesson.quiz.correctIndex ? (
                    <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <div className="flex-1">
                    <strong>
                      {selectedQuizAnswer === currentLesson.quiz.correctIndex ? 'Абсолютно верно!' : 'Не совсем точно.'}
                    </strong>
                    <p className="m-0 mt-1">{currentLesson.quiz.explanation}</p>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className="ai-tutor-quiz-reset-btn"
                    >
                      <RotateCcw size={12} /> Попробовать снова
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: AI DIALOGUE */}
          {activeTab === 'chat' && (
            <div className="ai-tutor-chat-container">
              <div className="ai-tutor-chat-feed">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`ai-tutor-msg ${msg.sender === 'user' ? 'ai-tutor-msg--user' : 'ai-tutor-msg--tutor'}`}
                  >
                    <div className="ai-tutor-msg-header">
                      {msg.sender === 'tutor' ? (
                        <>
                          <BrainCircuit size={12} className="text-sky-400" />
                          <span>ИИ-педагог MIRA</span>
                        </>
                      ) : (
                        <span>Вы</span>
                      )}
                    </div>
                    <div className="ai-tutor-msg-bubble">
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Prompt Chips */}
              <div className="ai-tutor-chips-row">
                <button
                  type="button"
                  onClick={() => handleSendMessage('В чем главные причины и следствия периода?')}
                  className="ai-tutor-prompt-chip"
                >
                  ⚡ Причины и следствия (17/18)
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('Какие частые ловушки составителей на экзамене по этой теме?')}
                  className="ai-tutor-prompt-chip"
                >
                  ⚠️ Ловушки на экзамене
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('Дай мнемонику для легкого запоминания ключевых дат.')}
                  className="ai-tutor-prompt-chip"
                >
                  💡 Мнемоника дат
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('Как сформулировать ответ в бланке №2 на максимальный балл?')}
                  className="ai-tutor-prompt-chip"
                >
                  📝 Образец бланка №2
                </button>
              </div>

              {/* Chat Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="ai-tutor-input-bar"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Задайте любой вопрос ИИ-педагогу по истории..."
                  className="ai-tutor-input-field"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="ai-tutor-send-btn"
                  aria-label="Отправить вопрос"
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Futuristic Tech Footer */}
        <div className="ai-tutor-footer">
          <div className="ai-tutor-footer-note">
            <span>MIRA Cognitive Learning Core</span>
            <span>·</span>
            <span>История России и Всеобщая история</span>
          </div>
          <div className="ai-tutor-footer-actions">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="ai-tutor-btn-close"
            >
              Закрыть
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
