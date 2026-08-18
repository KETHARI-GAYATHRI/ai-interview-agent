import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  RotateCcw,
  Printer,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Bot,
  Sparkles,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import { FinalReport, QuestionHistoryItem, HiringRecommendation } from '../types';

interface ReportProps {
  report: FinalReport;
  history: QuestionHistoryItem[];
  onRestart: () => void;
}

export const Report: React.FC<ReportProps> = ({ report, history, onRestart }) => {
  const [expandedQ, setExpandedQ] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Launch celebratory confetti if overall score is 7.0 or higher
    if (report.overallScore >= 7.0) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [report.overallScore]);

  const getRecommendationStyle = (rec: HiringRecommendation) => {
    switch (rec) {
      case 'Strong Hire':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300 ring-emerald-600/30';
      case 'Hire':
        return 'bg-teal-100 text-teal-900 border-teal-300 ring-teal-600/30';
      case 'Consider':
        return 'bg-amber-100 text-amber-900 border-amber-300 ring-amber-600/30';
      default:
        return 'bg-slate-100 text-slate-900 border-slate-300 ring-slate-600/30';
    }
  };

  const handleCopySummary = () => {
    const summaryText = `AI Technical Interview Report
Candidate: ${report.candidateName}
Role: ${report.role} (${report.experience})
Overall Score: ${report.overallScore}/10
Technical: ${report.technicalScore}/10 | Conceptual: ${report.conceptualScore}/10 | Communication: ${report.communicationScore}/10
Recommendation: ${report.recommendation}

Strengths:
${report.strengths.map((s) => `• ${s}`).join('\n')}

Areas to Improve:
${report.weaknesses.map((w) => `• ${w}`).join('\n')}

Recommended Topics:
${report.recommendedTopics.map((t) => `• ${t}`).join('\n')}

Final AI Feedback:
${report.finalFeedback}`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="final-report-page" className="mx-auto max-w-4xl space-y-8 py-6 sm:py-10">
      {/* Report Header Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Sparkles className="h-4 w-4" />
              <span>Executive Assessment</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              AI Interview Report
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
              <span>Candidate: <strong className="text-slate-900">{report.candidateName}</strong></span>
              <span>•</span>
              <span>Role: <strong className="text-slate-900">{report.role}</strong></span>
              <span>•</span>
              <span>Experience: <strong className="text-slate-900">{report.experience}</strong></span>
            </div>
          </div>

          <div className="flex flex-col items-end space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Hiring Verdict</span>
            <span
              className={`inline-flex items-center rounded-xl border px-4 py-2 text-sm font-black shadow-sm ring-1 ${getRecommendationStyle(
                report.recommendation
              )}`}
            >
              <Award className="mr-1.5 h-4 w-4" />
              {report.recommendation}
            </span>
          </div>
        </div>

        {/* 4 Score Metric Tiles */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Overall Score</span>
            <div className="mt-1 text-3xl font-black text-indigo-900">{report.overallScore}</div>
            <span className="text-[11px] text-indigo-600">out of 10.0</span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Technical</span>
            <div className="mt-1 text-3xl font-bold text-slate-900">{report.technicalScore}</div>
            <span className="text-[11px] text-slate-400">out of 10.0</span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Conceptual</span>
            <div className="mt-1 text-3xl font-bold text-slate-900">{report.conceptualScore}</div>
            <span className="text-[11px] text-slate-400">out of 10.0</span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Communication</span>
            <div className="mt-1 text-3xl font-bold text-slate-900">{report.communicationScore}</div>
            <span className="text-[11px] text-slate-400">out of 10.0</span>
          </div>
        </div>

        {/* Final AI Executive Feedback */}
        <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-5">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Bot className="h-4 w-4 text-indigo-600" />
            <span>Final AI Feedback</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-800 font-medium">
            "{report.finalFeedback}"
          </p>
        </div>
      </div>

      {/* Strengths & Areas to Improve Grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {/* Strengths */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex items-center space-x-2 border-b border-emerald-100 pb-3 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>Demonstrated Strengths</span>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
            {report.strengths.map((s, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500"></span>
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas to Improve */}
        <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <div className="flex items-center space-x-2 border-b border-amber-100 pb-3 text-sm font-bold text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <span>Areas for Improvement</span>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
            {report.weaknesses.map((w, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500"></span>
                <span className="leading-relaxed">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommended Learning Topics */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
        <div className="flex items-center space-x-2 border-b border-indigo-100 pb-3 text-sm font-bold text-indigo-900">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          <span>Recommended Learning Topics & Preparation Plan</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {report.recommendedTopics.map((topic, idx) => (
            <span
              key={idx}
              className="inline-flex items-center rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-1.5 text-xs font-semibold text-indigo-900 shadow-sm"
            >
              📚 {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Detailed Question-by-Question Audit Accordion */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="space-y-0.5">
            <h3 className="text-base font-bold text-slate-900">Detailed Question Audit & Transcript</h3>
            <p className="text-xs text-slate-500">
              Complete review of questions, answers, granular rubric scores, and agent adaptations
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">{history.length} Questions</span>
        </div>

        <div className="mt-4 space-y-3">
          {history.map((item, idx) => {
            const isExpanded = expandedQ === idx;
            return (
              <div key={idx} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setExpandedQ(isExpanded ? null : idx)}
                  className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-100/70"
                >
                  <div className="flex items-center space-x-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-800">
                      {item.questionNumber}
                    </span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 border">
                          {item.difficulty}
                        </span>
                        <span className="text-xs font-semibold text-slate-900 line-clamp-1">
                          {item.category}: "{item.question}"
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {item.evaluation && (
                      <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
                        {item.evaluation.overallScore}/10
                      </span>
                    )}
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200/80 bg-white p-5 text-xs space-y-3">
                    <div>
                      <strong className="text-slate-900">Candidate Answer:</strong>
                      <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-700 font-mono">
                        {item.answer || 'No answer submitted.'}
                      </p>
                    </div>

                    {item.evaluation && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-lg bg-slate-50 p-2 border">
                            <span className="text-[10px] text-slate-500">Technical</span>
                            <div className="font-bold text-slate-900">{item.evaluation.technicalScore}/10</div>
                          </div>
                          <div className="rounded-lg bg-slate-50 p-2 border">
                            <span className="text-[10px] text-slate-500">Conceptual</span>
                            <div className="font-bold text-slate-900">{item.evaluation.conceptualScore}/10</div>
                          </div>
                          <div className="rounded-lg bg-slate-50 p-2 border">
                            <span className="text-[10px] text-slate-500">Communication</span>
                            <div className="font-bold text-slate-900">{item.evaluation.communicationScore}/10</div>
                          </div>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3 text-slate-700">
                          <strong className="text-slate-900">Feedback: </strong>
                          {item.evaluation.feedback}
                        </div>

                        {item.agentDecision && (
                          <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-2.5 text-indigo-950">
                            <strong className="text-indigo-900">Agent Adaptation: </strong>
                            {item.agentDecision.reasoning}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">
        <button
          id="report-restart-btn"
          type="button"
          onClick={onRestart}
          className="flex items-center space-x-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Restart New Interview</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            id="report-copy-btn"
            type="button"
            onClick={handleCopySummary}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
          </button>

          <button
            id="report-print-btn"
            type="button"
            onClick={handlePrint}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
