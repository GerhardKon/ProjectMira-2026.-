import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Compass, Flame, RotateCcw, Sparkles, X } from 'lucide-react';
import { historicalCategories } from '../data/historicalTaxonomy';
import { studyQuestions } from '../data/studyQuestions';
import { eventStudyQuestions } from '../data/eventStudyQuestions';
import { useAtlasStore } from '../store/useAtlasStore';
import { curatedHistoricalEvents } from '../data/curatedEvents';
import { historicalEvents } from '../data/mockData';
import { examHistoricalEvents } from '../data/examHistoricalEvents';

const allStudyQuestions = [...studyQuestions, ...eventStudyQuestions];
const allReferenceEvents = [
  ...curatedHistoricalEvents,
  ...historicalEvents,
  ...examHistoricalEvents,
];

function findMatchingEventForQuestion(question) {
  if (!question) return null;
  const qText = (question.question + ' ' + (question.explanation || '')).toLowerCase();
  
  // Find event whose title appears in question text
  let best = allReferenceEvents.find((event) => {
    if (!event.title) return false;
    const titleWords = event.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const matches = titleWords.filter((w) => qText.includes(w));
    return matches.length >= 2 || qText.includes(event.title.toLowerCase());
  });

  if (!best) {
    // Try to extract 3-4 digit year or BCE year
    const yearMatch = qText.match(/(\d{1,4})\s*(?:год|г\.|до н\.\s*э\.|н\.\s*э\.)/i);
    if (yearMatch) {
      let yr = parseInt(yearMatch[1], 10);
      if (/до н\.\s*э\./i.test(yearMatch[0])) yr = -yr;
      best = allReferenceEvents.find((e) => Math.abs(e.year - yr) <= 2);
    }
  }
  return best || allReferenceEvents[0];
}

const StudyModePage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const studyHistory = useAtlasStore((state) => state.studyHistory);
  const studyStreak = useAtlasStore((state) => state.studyStreak);
  const recordAnswer = useAtlasStore((state) => state.recordAnswer);
  const setSelectedYear = useAtlasStore((state) => state.setSelectedYear);
  const setSelectedEvent = useAtlasStore((state) => state.setSelectedEvent);
  const setFocusedLocation = useAtlasStore((state) => state.setFocusedLocation);

  const wrongQuestionIds = studyHistory?.wrongQuestionIds || [];

  const questions = useMemo(() => {
    if (selectedCategory === 'mistakes') {
      return allStudyQuestions.filter((q) => wrongQuestionIds.includes(q.id));
    }
    if (selectedCategory === 'all') return allStudyQuestions;
    return allStudyQuestions.filter((q) => q.category === selectedCategory);
  }, [selectedCategory, wrongQuestionIds]);

  const question = questions[questionIndex];
  const isComplete = !question || questionIndex >= questions.length;
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  const selectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnsweredCount(0);
  };

  const answer = (choiceIndex) => {
    if (selectedAnswer !== null || !question) return;
    const isCorrect = choiceIndex === question.answer;
    setSelectedAnswer(choiceIndex);
    setAnsweredCount((count) => count + 1);
    if (isCorrect) setScore((count) => count + 1);
    recordAnswer(question.id, isCorrect, question.category);
  };

  const nextQuestion = () => {
    setQuestionIndex((index) => index + 1);
    setSelectedAnswer(null);
  };

  const restart = () => {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnsweredCount(0);
  };

  const handleExploreOnMap = (targetQuestion) => {
    const matched = findMatchingEventForQuestion(targetQuestion);
    if (matched) {
      if (Number.isFinite(matched.year)) setSelectedYear(matched.year);
      setSelectedEvent(matched);
      if (Number.isFinite(matched.longitude) && Number.isFinite(matched.latitude)) {
        setFocusedLocation({
          center: [matched.longitude, matched.latitude],
          zoom: 6,
          year: matched.year,
        });
      }
    }
    navigate('/');
  };

  const accuracyRate = studyHistory?.answered
    ? Math.round((studyHistory.correct / studyHistory.answered) * 100)
    : 0;

  return (
    <section className="study-page">
      <div className="study-intro">
        <div className="study-kicker"><Sparkles size={14} /> РЕЖИМ ОБУЧЕНИЯ · ЭКЗАМЕНАЦИОННЫЙ ТРЕК</div>
        <h2>Проверьте, что осталось в памяти</h2>
        <p>Вспомните даты, причины и контекст. После ответа — короткое объяснение, источник и возможность перенестись на карту в точку события.</p>
      </div>

      <div className="study-layout">
        <aside className="study-topics" aria-label="Темы заданий">
          <p className="panel-eyebrow">ТЕМЫ И РЕЖИМЫ</p>
          
          {wrongQuestionIds.length > 0 && (
            <button
              type="button"
              className={`study-topic study-topic-mistakes ${selectedCategory === 'mistakes' ? 'is-active' : ''}`}
              onClick={() => selectCategory('mistakes')}
            >
              <span className="category-dot" style={{ '--category-color': '#e78691' }} />
              <span>Работа над ошибками</span>
              <span className="study-topic-count is-alert">{wrongQuestionIds.length}</span>
            </button>
          )}

          {historicalCategories
            .filter((category) => category.id === 'all' || allStudyQuestions.some((item) => item.category === category.id))
            .map((category) => (
              <button
                key={category.id}
                type="button"
                className={`study-topic ${selectedCategory === category.id ? 'is-active' : ''}`}
                onClick={() => selectCategory(category.id)}
              >
                <span className="category-dot" style={{ '--category-color': category.color }} />
                <span>{category.label}</span>
                <span className="study-topic-count">
                  {category.id === 'all'
                    ? allStudyQuestions.length
                    : allStudyQuestions.filter((item) => item.category === category.id).length}
                </span>
              </button>
            ))}

          <div className="study-stats-card">
            <span className="panel-eyebrow">ВАШ ПРОГРЕСС</span>
            <div className="study-stats-row">
              <div>
                <strong>{studyHistory?.answered || 0}</strong>
                <small>Решено</small>
              </div>
              <div>
                <strong>{accuracyRate}%</strong>
                <small>Точность</small>
              </div>
            </div>
            <span className="study-streak-badge" title="Дни занятий подряд">
              <Flame size={12} /> Серия: {studyStreak?.days || 0} д.
            </span>
            {wrongQuestionIds.length > 0 && (
              <button
                type="button"
                className="atlas-button atlas-button-primary study-review-btn"
                onClick={() => selectCategory('mistakes')}
              >
                <RotateCcw size={14} /> Разобрать ошибки ({wrongQuestionIds.length})
              </button>
            )}
          </div>

          <div className="study-note">
            <BookOpen size={15} /> Важна не только дата, но и пространство: используйте кнопку «Исследовать на карте», чтобы включить визуальную память.
          </div>
        </aside>

        <div className="study-workspace">
          {!questions.length ? (
            <div className="study-empty">
              <CircleHelp size={24} />
              <h3>{selectedCategory === 'mistakes' ? 'Все ошибки успешно разобраны!' : 'В этой теме пока нет заданий'}</h3>
              <p>{selectedCategory === 'mistakes' ? 'Отличная работа! Можете вернуться ко всем вопросам или перейти к исследованию атласа.' : 'Выберите другую тему — этот набор пополняется по мере верификации источников.'}</p>
              {selectedCategory === 'mistakes' && (
                <button className="atlas-button atlas-button-primary mt-3" type="button" onClick={() => selectCategory('all')}>
                  Перейти ко всем вопросам
                </button>
              )}
            </div>
          ) : isComplete ? (
            <div className="study-result">
              <div className="study-result-icon"><Check size={28} /></div>
              <p className="panel-eyebrow">СЕССИЯ ЗАВЕРШЕНА</p>
              <h3>{score} из {questions.length}</h3>
              <p>{score === questions.length ? 'Отличный результат! Все ответы верны.' : 'Ошибки сохранены в раздел «Работа над ошибками». Разберите их и закрепите результат.'}</p>
              <div className="study-result-actions">
                <button className="atlas-button atlas-button-primary" type="button" onClick={restart}>
                  <RotateCcw size={15} /> Пройти ещё раз
                </button>
                <button className="atlas-button" type="button" onClick={() => navigate('/')}>
                  <ArrowLeft size={15} /> Вернуться к карте
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="study-progress-row">
                <span>ВОПРОС {questionIndex + 1} <i>/</i> {questions.length}</span>
                <span>Счёт текущей сессии: {score}</span>
              </div>
              <div className="study-progress-track"><div style={{ width: `${progress}%` }} /></div>
              
              <div className="study-question-heading">
                <span className="study-period">{question.period}</span>
                <h3>{question.question}</h3>
              </div>

              <div className="study-choices" role="group" aria-label="Варианты ответа">
                {question.choices.map((choice, index) => {
                  const isCorrect = index === question.answer;
                  const isSelected = selectedAnswer === index;
                  const stateClass = selectedAnswer === null ? '' : isCorrect ? 'is-correct' : isSelected ? 'is-incorrect' : 'is-muted';
                  return (
                    <button
                      key={choice}
                      type="button"
                      className={`study-choice ${stateClass}`}
                      onClick={() => answer(index)}
                      disabled={selectedAnswer !== null}
                    >
                      <span className="study-choice-letter">{String.fromCharCode(65 + index)}</span>
                      <span>{choice}</span>
                      {selectedAnswer !== null && isCorrect && <Check size={17} />}
                      {selectedAnswer !== null && isSelected && !isCorrect && <X size={17} />}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div className={`study-explanation ${selectedAnswer === question.answer ? 'is-correct' : 'is-incorrect'}`}>
                  <div className="study-explanation-title">
                    {selectedAnswer === question.answer ? '✓ Верно!' : '✕ Разберём ответ'}
                  </div>
                  <p>{question.explanation}</p>
                  
                  <div className="study-explanation-actions">
                    {question.source?.url && (
                      <a href={question.source.url} target="_blank" rel="noreferrer" className="study-source-link">
                        Источник: {question.source.label} ↗
                      </a>
                    )}
                    <button
                      type="button"
                      className="atlas-button study-explore-map-btn"
                      onClick={() => handleExploreOnMap(question)}
                    >
                      <Compass size={14} /> Исследовать на карте
                    </button>
                  </div>
                </div>
              )}

              <div className="study-footer">
                <span>{selectedAnswer === null ? 'Выберите один вариант ответа' : 'Ответ учтён в личном прогрессе'}</span>
                <button
                  className="atlas-button atlas-button-primary"
                  type="button"
                  onClick={nextQuestion}
                  disabled={selectedAnswer === null}
                >
                  {questionIndex === questions.length - 1 ? 'Завершить тему' : 'Следующий вопрос'} <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default StudyModePage;
