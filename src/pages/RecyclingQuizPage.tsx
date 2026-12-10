import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { RECYCLING_QUIZ_QUESTIONS } from '../data/demoData';

export function RecyclingQuizPage() {
  const { recordQuizAttempt, quizBestScore, quizAttempts, navigate } =
    useEcoSort();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);

  const total = RECYCLING_QUIZ_QUESTIONS.length;
  const currentQ = RECYCLING_QUIZ_QUESTIONS[currentIndex];
  const isAnswered = selectedOption !== null;

  const liveScore = answers.reduce((sum, ans, idx) => {
    return sum + (ans === RECYCLING_QUIZ_QUESTIONS[idx].correctIndex ? 1 : 0);
  }, 0);

  const handleSelectOption = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
    setAnswers((prev) => [...prev, optionIdx]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < total) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const finalScore = answers.reduce((sum, ans, idx) => {
        return sum + (ans === RECYCLING_QUIZ_QUESTIONS[idx].correctIndex ? 1 : 0);
      }, 0);
      setFinished(true);
      recordQuizAttempt(finalScore, total);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
            Recycling Knowledge Quiz
          </h1>
          <p className="text-sm text-[#465E51] mt-1">
            Test your sorting accuracy across 10 real-world recycling and contamination scenarios.
          </p>
        </div>
        <div className="text-xs text-[#556B5E] tabular-nums">
          Attempts: <strong>{quizAttempts}</strong>
          {quizBestScore !== null && (
            <>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              Best: <strong className="text-[#174D38]">{quizBestScore}%</strong>
            </>
          )}
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Progress Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#27845A]">
                Question {currentIndex + 1} of {total} · {currentQ.category}
              </span>
              <span className="text-[#174D38] tabular-nums">
                Score: {liveScore} / {answers.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#F7F8F1] overflow-hidden border border-[#DCE5D9]">
              <div
                className="h-full bg-[#27845A] transition-all duration-200"
                style={{
                  width: `${Math.round(((currentIndex + (isAnswered ? 1 : 0)) / total) * 100)}%`,
                }}
              />
            </div>
          </div>

          <h2 className="font-heading text-lg sm:text-xl font-bold text-[#174D38] leading-snug">
            {currentQ.question}
          </h2>

          <div className="space-y-2.5">
            {currentQ.options.map((option, idx) => {
              const isCorrect = idx === currentQ.correctIndex;
              const isSelected = idx === selectedOption;

              let styleClass =
                'bg-[#F7F8F1] border-[#DCE5D9] hover:border-[#27845A] text-[#1E3028]';
              if (isAnswered) {
                if (isCorrect) {
                  styleClass = 'bg-[#A9C8A5]/30 border-[#27845A] text-[#174D38]';
                } else if (isSelected) {
                  styleClass = 'bg-rose-50 border-rose-300 text-rose-900';
                } else {
                  styleClass = 'bg-white border-[#E8EFE6] text-[#556B5E] opacity-75';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span>{option}</span>
                  {isAnswered && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#27845A] shrink-0" />
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 space-y-2">
              <p className="text-xs font-bold text-[#174D38]">
                {selectedOption === currentQ.correctIndex
                  ? 'Correct!'
                  : 'Not quite — here is why:'}
              </p>
              <p className="text-sm text-[#465E51] leading-relaxed">
                {currentQ.explanation}
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-sm font-semibold cursor-pointer"
                >
                  {currentIndex + 1 < total ? 'Next Question' : 'View Results'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8EFE6]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#A9C8A5]/30 text-[#174D38] flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#174D38]">
                  Quiz Complete: {liveScore} / {total} (
                  {Math.round((liveScore / total) * 100)}%)
                </h2>
                <p className="text-xs text-[#465E51] mt-0.5">
                  {liveScore >= 7
                    ? 'Great work! +75 Eco Points added and weekly quiz challenge completed.'
                    : 'Good effort! +25 Eco Points logged. Score 70%+ to complete the weekly challenge.'}
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#174D38] text-white text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('rewards')}
                className="px-4 py-2.5 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] text-[#174D38] text-sm font-semibold cursor-pointer"
              >
                EcoRewards
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold text-[#174D38]">
              Question-by-Question Breakdown
            </h3>
            {RECYCLING_QUIZ_QUESTIONS.map((q, idx) => {
              const userAns = answers[idx];
              const correct = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl bg-[#F7F8F1] border border-[#E8EFE6] space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1E3028]">
                      {idx + 1}. {q.question}
                    </p>
                    <span
                      className={`text-[11px] font-bold shrink-0 ${
                        correct ? 'text-[#27845A]' : 'text-rose-700'
                      }`}
                    >
                      {correct ? 'Correct' : 'Missed'}
                    </span>
                  </div>
                  <p className="text-xs text-[#465E51]">
                    Correct answer: <strong>{q.options[q.correctIndex]}</strong>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
