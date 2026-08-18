import React from 'react';
import { Difficulty } from '../types';

interface ProgressBarProps {
  currentQuestion: number;
  totalQuestions: number;
  difficulty: Difficulty;
  category: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  currentQuestion,
  totalQuestions,
  difficulty,
  category,
}) => {
  const percentage = Math.min(100, Math.round((currentQuestion / totalQuestions) * 100));

  const difficultyColors = {
    easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    hard: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const difficultyLabels = {
    easy: 'Easy / Fundamental',
    medium: 'Medium / Practical',
    hard: 'Hard / Advanced System',
  };

  return (
    <div id="interview-progress-bar" className="w-full space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <div className="flex items-center space-x-2">
          <span className="text-slate-500">Progress:</span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-800">
            Question {currentQuestion} of {totalQuestions}
          </span>
          <span className="hidden text-slate-400 sm:inline">•</span>
          <span className="hidden rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 ring-1 ring-inset ring-indigo-700/10 sm:inline">
            {category}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-slate-500">Adaptive Difficulty:</span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${difficultyColors[difficulty]}`}
          >
            {difficultyLabels[difficulty]}
          </span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-indigo-600 transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
