import React from 'react';
import { Award, RotateCcw, Home, CheckCircle2, XCircle } from 'lucide-react';
import MathText from './MathText';

export default function ResultView({ result, onHome, onRetry }) {
  const { title, questions, answers, earnedPoints, maxPoints, correctCount } = result;
  const percent = Math.round((earnedPoints / maxPoints) * 100);

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center mb-8">
        <Award className="w-14 h-14 text-amber-400 mx-auto mb-3" />
        <h2 className="text-2xl font-bold mb-1">{title}</h2>
        <p className="text-slate-400 mb-6">Тестирование завершено</p>

        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-6">
          <div className="bg-slate-800/80 p-4 rounded-xl">
            <div className="text-2xl font-bold text-amber-400">{earnedPoints} / {maxPoints}</div>
            <div className="text-xs text-slate-400 mt-1">Баллы CSCA</div>
          </div>
          <div className="bg-slate-800/80 p-4 rounded-xl">
            <div className="text-2xl font-bold text-emerald-400">{correctCount} / {questions.length}</div>
            <div className="text-xs text-slate-400 mt-1">Верных ответов</div>
          </div>
          <div className="bg-slate-800/80 p-4 rounded-xl">
            <div className="text-2xl font-bold text-blue-400">{percent}%</div>
            <div className="text-xs text-slate-400 mt-1">Результат</div>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button onClick={onHome} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition">
            <Home className="w-4 h-4" /> На главную
          </button>
          <button onClick={onRetry} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 transition font-medium">
            <RotateCcw className="w-4 h-4" /> Пройти заново
          </button>
        </div>
      </div>

      {/* Разбор всех вопросов */}
      <h3 className="text-lg font-bold mb-4">Детальный разбор ответов</h3>
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const userAns = answers[q.id];
          const isCorrect = userAns === q.answer;
          const letters = ['A', 'B', 'C', 'D'];

          return (
            <div key={q.id} className={`p-5 rounded-2xl border bg-slate-900 ${isCorrect ? 'border-emerald-500/30' : 'border-rose-500/40'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-slate-300">№ {idx + 1} ({q.points} б.)</span>
                {isCorrect ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Верно
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-rose-400 font-semibold">
                    <XCircle className="w-4 h-4" /> Ошибка
                  </span>
                )}
              </div>
              <div className="text-slate-200 mb-3"><MathText text={q.text} /></div>
              <div className="text-sm space-y-1">
                <div className="text-slate-400">
                  Ваш ответ: <span className={isCorrect ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                    {userAns !== undefined ? `${letters[userAns]}) ` : 'Не выбран'}
                    {userAns !== undefined && <MathText text={q.options[userAns]} />}
                  </span>
                </div>
                {!isCorrect && (
                  <div className="text-emerald-400">
                    Правильный ответ: <span className="font-semibold">{letters[q.answer]}) <MathText text={q.options[q.answer]} /></span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}