import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, XCircle, ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import MathText from './MathText';
import { TOPICS } from '../data/topics';

export default function QuizRunner({ questions, mode, title, onFinish, onExit }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(mode === 'exam' ? 60 * 60 : null);

  useEffect(() => {
    if (mode !== 'exam') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode]);

  const q = questions[currentIndex];
  const topicObj = TOPICS.find((t) => t.id === q.topic);
  const selectedOpt = answers[q.id];
  const isRevealed = mode === 'practice' && checked[q.id];

  const handleSelect = (idx) => {
    if (isRevealed) return;
    setAnswers({ ...answers, [q.id]: idx });
    if (mode === 'practice') {
      setChecked({ ...checked, [q.id]: true });
    }
  };

  const handleFinish = () => {
    let earnedPoints = 0;
    let maxPoints = 0;
    let correctCount = 0;

    questions.forEach((item) => {
      maxPoints += item.points;
      if (answers[item.id] === item.answer) {
        earnedPoints += item.points;
        correctCount += 1;
      }
    });

    onFinish({
      title,
      mode,
      questions,
      answers,
      earnedPoints,
      maxPoints,
      correctCount
    });
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      {/* Верхняя панель */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6">
        <button onClick={onExit} className="flex items-center gap-2 text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-5 h-5" /> Выйти
        </button>
        <div className="font-semibold text-lg">{title}</div>
        <div className="flex items-center gap-4">
          {mode === 'exam' && (
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl font-mono text-amber-400">
              <Clock className="w-4 h-4" />
              {formatTime(secondsLeft)}
            </div>
          )}
          <button
            onClick={handleFinish}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-medium transition"
          >
            <Flag className="w-4 h-4" /> Завершить
          </button>
        </div>
      </div>

      {/* Карточка задачи */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold bg-slate-800 px-3 py-1 rounded-lg text-slate-200">
              Вопрос {currentIndex + 1} из {questions.length}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-lg border ${topicObj?.color}`}>
              {topicObj?.name}
            </span>
          </div>
          <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
            {q.points} балла
          </span>
        </div>

        <div className="text-lg leading-relaxed text-slate-100 mb-6">
          <MathText text={q.text} />
        </div>

        {q.image && (
          <div className="mb-6 flex justify-center bg-white p-3 rounded-xl max-w-md mx-auto">
            <img src={q.image} alt="Diagram" className="max-h-64 object-contain" />
          </div>
        )}

        {/* Варианты ответов */}
        <div className="grid gap-3">
          {q.options.map((opt, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            let style = 'bg-slate-800/60 border-slate-700 hover:border-slate-500 text-slate-200';

            if (isRevealed) {
              if (idx === q.answer) {
                style = 'bg-emerald-500/20 border-emerald-500 text-emerald-200';
              } else if (idx === selectedOpt) {
                style = 'bg-rose-500/20 border-rose-500 text-rose-200';
              }
            } else if (selectedOpt === idx) {
              style = 'bg-blue-600/25 border-blue-500 text-blue-200';
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`flex items-center justify-between text-left p-4 rounded-xl border transition ${style}`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900/80 font-bold text-sm">
                    {letter}
                  </span>
                  <span className="text-base">
                    <MathText text={opt} />
                  </span>
                </div>
                {isRevealed && idx === q.answer && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                {isRevealed && idx === selectedOpt && idx !== q.answer && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Навигация */}
      <div className="flex items-center justify-between mb-6">
        <button
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => i - 1)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 disabled:opacity-40 hover:bg-slate-700 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Назад
        </button>
        <button
          disabled={currentIndex === questions.length - 1}
          onClick={() => setCurrentIndex((i) => i + 1)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 disabled:opacity-40 hover:bg-blue-500 transition font-medium"
        >
          Далее <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Палитра вопросов */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="text-xs text-slate-400 mb-3">Навигация по заданиям:</div>
        <div className="grid grid-cols-8 sm:grid-cols-12 md:grid-cols-16 gap-1.5">
          {questions.map((item, idx) => {
            const answered = answers[item.id] !== undefined;
            const isCurrent = idx === currentIndex;
            let btnColor = 'bg-slate-800 text-slate-400';

            if (mode === 'practice' && checked[item.id]) {
              btnColor = answers[item.id] === item.answer ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white';
            } else if (answered) {
              btnColor = 'bg-blue-600 text-white';
            }

            return (
              <button
                key={item.id}
                onClick={() => setCurrentIndex(idx)}
                className={`h-8 rounded-lg text-xs font-semibold transition ${btnColor} ${
                  isCurrent ? 'ring-2 ring-white' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}