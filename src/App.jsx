import React, { useState } from 'react';
import { BookOpen, FileText, Flame, Sparkles } from 'lucide-react';
import { TOPICS, EXAMS } from './data/topics';
import { QUESTIONS } from './data/questions';
import QuizRunner from './components/QuizRunner';
import ResultView from './components/ResultView';

export default function App() {
  const [session, setSession] = useState(null);
  const [result, setResult] = useState(null);
  const [onlyHard, setOnlyHard] = useState(false);

  const startExam = (exam) => {
    const examQuestions = QUESTIONS.filter((q) => q.examId === exam.id).sort((a, b) => a.number - b.number);
    setResult(null);
    setSession({ title: exam.title, mode: 'exam', questions: examQuestions });
  };

  const startTopic = (topic) => {
    let topicQuestions = QUESTIONS.filter((q) => q.topic === topic.id);
    if (onlyHard) {
      topicQuestions = topicQuestions.filter((q) => q.points === 2.5);
    }
    setResult(null);
    setSession({
      title: `${topic.name} (${onlyHard ? 'Сложные 2.5 б.' : 'Все задачи'})`,
      mode: 'practice',
      questions: topicQuestions
    });
  };

  if (result) {
    return (
      <ResultView
        result={result}
        onHome={() => { setResult(null); setSession(null); }}
        onRetry={() => { setResult(null); }}
      />
    );
  }

  if (session) {
    return (
      <QuizRunner
        {...session}
        onFinish={(res) => setResult(res)}
        onExit={() => setSession(null)}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" /> CSCA Physics Prep Platform • 17 Variants / 816 Questions
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          Подготовка к CSCA по физике
        </h1>
        <p className="text-slate-400 mt-2">
          Полные пробники с официальной разбалловкой (100 баллов) и тематический тренажёр по всем 8 разделам.
        </p>
      </header>

      {/* Секция 1: Тренажёр по темам */}
      <section className="mb-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" /> Тренажёр по темам
          </h2>
          <label className="flex items-center gap-2 cursor-pointer bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl text-sm">
            <input
              type="checkbox"
              checked={onlyHard}
              onChange={(e) => setOnlyHard(e.target.checked)}
              className="rounded accent-amber-500"
            />
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Только сложные задачи (№41–48 • 2.5 балла)</span>
          </label>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOPICS.map((topic) => {
            const count = QUESTIONS.filter(
              (q) => q.topic === topic.id && (!onlyHard || q.points === 2.5)
            ).length;

            return (
              <button
                key={topic.id}
                disabled={count === 0}
                onClick={() => startTopic(topic)}
                className="text-left bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl transition disabled:opacity-40"
              >
                <div className={`inline-block text-xs px-2.5 py-1 rounded-lg border mb-3 ${topic.color}`}>
                  {count} задач
                </div>
                <div className="font-bold text-base text-slate-100">{topic.name}</div>
                <div className="text-xs text-slate-400 mt-1">{topic.ru}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Секция 2: Полные пробные варианты */}
      <section>
        <h2 className="text-xl font-bold flex items-center gap-2 mb-5">
          <FileText className="w-5 h-5 text-emerald-400" /> Официальные пробные варианты (48 вопросов • 60 мин)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXAMS.map((exam) => {
            const count = QUESTIONS.filter((q) => q.examId === exam.id).length;
            return (
              <button
                key={exam.id}
                disabled={count === 0}
                onClick={() => startExam(exam)}
                className="flex items-center justify-between bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 p-5 rounded-2xl transition text-left disabled:opacity-40"
              >
                <div>
                  <div className="font-bold text-slate-100">{exam.title}</div>
                  <div className="text-xs text-slate-400 mt-1">{count} / 48 задач • Макс. 100 баллов</div>
                </div>
                <span className="text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
                  Старт
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}