import React, { useState } from 'react';
import { Bot, Volume2, VolumeX, Sparkles, HelpCircle } from 'lucide-react';
import { Difficulty } from '../types';

interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  question: string;
  category: string;
  difficulty: Difficulty;
  candidateName: string;
  role: string;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionNumber,
  totalQuestions,
  question,
  category,
  difficulty,
  candidateName,
  role,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeakQuestion = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(question);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const difficultyBadge = {
    easy: 'bg-emerald-100/70 text-emerald-800 border-emerald-300',
    medium: 'bg-amber-100/70 text-amber-800 border-amber-300',
    hard: 'bg-rose-100/70 text-rose-800 border-rose-300',
  };

  return (
    <div
      id="question-card"
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-indigo-400">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-semibold text-slate-900">AI Technical Interviewer</h3>
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                Active
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Evaluating for <span className="font-medium text-slate-700">{role}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {category}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${difficultyBadge[difficulty]}`}
          >
            {difficulty}
          </span>
          {'speechSynthesis' in window && (
            <button
              id="question-tts-btn"
              type="button"
              onClick={handleSpeakQuestion}
              className={`rounded-lg border p-2 text-xs transition ${
                isSpeaking
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
              title={isSpeaking ? 'Stop speech audio' : 'Listen to AI interviewer speak question'}
            >
              {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Main Question Body */}
      <div className="mt-6 space-y-3">
        <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Question {questionNumber} of {totalQuestions}</span>
        </div>
        <h2 className="text-xl font-bold leading-relaxed text-slate-900 sm:text-2xl sm:leading-snug">
          "{question}"
        </h2>
      </div>

      {/* Interviewer Tip */}
      <div className="mt-6 flex items-start space-x-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs text-slate-600">
        <HelpCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
        <div>
          <strong className="text-slate-800">Interviewer Tip: </strong>
          Structure your response with definitions, code mechanics, trade-offs, and concrete examples.
        </div>
      </div>
    </div>
  );
};
