import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Cpu,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { EvaluationResult, AgentDecision, Difficulty } from '../types';

interface EvaluationCardProps {
  evaluation: EvaluationResult;
  agentDecision?: AgentDecision;
  isLastQuestion: boolean;
  onNextQuestion: () => void;
  isLoadingNext: boolean;
}

export const EvaluationCard: React.FC<EvaluationCardProps> = ({
  evaluation,
  agentDecision,
  isLastQuestion,
  onNextQuestion,
  isLoadingNext,
}) => {
  const [showIdealAnswer, setShowIdealAnswer] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 5) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getActionBadge = (action?: string) => {
    switch (action) {
      case 'increase_difficulty':
        return { label: 'Difficulty Escalated', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'decrease_difficulty':
        return { label: 'Fundamental Reinforcement', color: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'ask_followup':
        return { label: 'Deep Dive Follow-up', color: 'bg-purple-50 text-purple-700 border-purple-200' };
      default:
        return { label: 'Standard Progression', color: 'bg-slate-100 text-slate-700 border-slate-200' };
    }
  };

  const actionInfo = getActionBadge(agentDecision?.action);

  return (
    <div id="evaluation-card" className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {/* Header & Overall Score */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
            <h3 className="text-base font-bold text-slate-900">AI Evaluation & Performance Analysis</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Objective evaluation generated via Gemini LLM scoring rubric
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div
            className={`flex items-center space-x-2 rounded-xl border px-4 py-2 font-bold ${getScoreColor(
              evaluation.overallScore
            )}`}
          >
            <span className="text-xs uppercase tracking-wider">Overall Score</span>
            <span className="text-xl">{evaluation.overallScore}</span>
            <span className="text-xs opacity-70">/ 10</span>
          </div>
        </div>
      </div>

      {/* 4 Score Breakdown Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Technical</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">{evaluation.technicalScore}/10</div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${evaluation.technicalScore * 10}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Conceptual</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">{evaluation.conceptualScore}/10</div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${evaluation.conceptualScore * 10}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Communication</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">{evaluation.communicationScore}/10</div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${evaluation.communicationScore * 10}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Mastery</span>
          <div className="mt-1 text-2xl font-bold text-slate-900">{evaluation.overallScore >= 8 ? 'High' : evaluation.overallScore >= 5 ? 'Medium' : 'Needs Work'}</div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${evaluation.overallScore * 10}%` }}
            />
          </div>
        </div>
      </div>

      {/* Constructive Feedback */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Detailed Feedback</h4>
        <p className="mt-2 text-sm leading-relaxed text-slate-800">{evaluation.feedback}</p>
      </div>

      {/* Concepts Tag Section */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Correct Concepts */}
        <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Correct Concepts Demonstrated</span>
          </div>
          {evaluation.correctConcepts && evaluation.correctConcepts.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {evaluation.correctConcepts.map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">None identified</p>
          )}
        </div>

        {/* Missing Concepts */}
        <div className="space-y-2 rounded-xl border border-amber-100 bg-amber-50/40 p-4">
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-800">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Missing / Incomplete Areas</span>
          </div>
          {evaluation.missingConcepts && evaluation.missingConcepts.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {evaluation.missingConcepts.map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center rounded-md bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900"
                >
                  ⚠ {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">Comprehensive response</p>
          )}
        </div>
      </div>

      {/* Incorrect Concepts (if any) */}
      {evaluation.incorrectConcepts && evaluation.incorrectConcepts.length > 0 && (
        <div className="space-y-2 rounded-xl border border-rose-100 bg-rose-50/50 p-4">
          <div className="flex items-center space-x-2 text-xs font-bold text-rose-800">
            <XCircle className="h-4 w-4 text-rose-600" />
            <span>Technical Misconceptions Detected</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {evaluation.incorrectConcepts.map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center rounded-md bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-800"
              >
                ✗ {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Improvement Suggestion */}
      {evaluation.improvementSuggestion && (
        <div className="flex items-start space-x-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
          <Lightbulb className="mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-600" />
          <div className="text-xs">
            <span className="font-bold text-indigo-900">Actionable Suggestion: </span>
            <span className="text-indigo-950">{evaluation.improvementSuggestion}</span>
          </div>
        </div>
      )}

      {/* Ideal Answer Collapsible */}
      {evaluation.idealAnswer && (
        <div className="rounded-xl border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setShowIdealAnswer(!showIdealAnswer)}
            className="flex w-full items-center justify-between p-4 text-left text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <div className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <span>View Benchmark Ideal Answer</span>
            </div>
            {showIdealAnswer ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showIdealAnswer && (
            <div className="border-t border-slate-100 bg-slate-50/60 p-4 text-xs leading-relaxed text-slate-700">
              <p className="font-mono">{evaluation.idealAnswer}</p>
            </div>
          )}
        </div>
      )}

      {/* AGENTIC DECISION BOX (The Core Adaptive Intelligence Showcase!) */}
      {agentDecision && (
        <div
          id="agent-decision-box"
          className="relative overflow-hidden rounded-xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-3">
            <div className="flex items-center space-x-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Cpu className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                Agentic Decision Engine
              </span>
            </div>

            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-bold ${actionInfo.color}`}
            >
              {actionInfo.label} (Next: {agentDecision.targetDifficulty})
            </span>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            <div className="text-slate-700">
              <strong className="text-slate-900">Agent Reasoning: </strong>
              {agentDecision.reasoning}
            </div>
            <div className="text-slate-600">
              <strong className="text-slate-900">Next Focus Topic: </strong>
              <span className="font-medium text-indigo-700">{agentDecision.nextFocusTopic}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Button: Next Question or Final Report */}
      <div className="flex justify-end pt-2">
        <button
          id="next-question-btn"
          type="button"
          onClick={onNextQuestion}
          disabled={isLoadingNext}
          className="flex items-center space-x-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-50"
        >
          <span>{isLastQuestion ? 'Generate Final Interview Report' : 'Proceed to Next Question'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
