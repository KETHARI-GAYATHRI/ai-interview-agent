import React from 'react';
import { X, Brain, Zap, FileText, ArrowRight, CheckCircle2, Sparkles, Sliders } from 'lucide-react';

export type FeatureType = 'question-generation' | 'answer-evaluation' | 'report';

interface FeatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureType: FeatureType | null;
  onStartInterview: () => void;
}

export const FeatureModal: React.FC<FeatureModalProps> = ({
  isOpen,
  onClose,
  featureType,
  onStartInterview,
}) => {
  if (!isOpen || !featureType) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {featureType === 'question-generation' && (
          <div className="space-y-5">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Feature Spotlight
                </span>
                <h2 className="text-xl font-bold text-slate-900">AI Generated Technical Questions</h2>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              The AI Interview Agent dynamically constructs targeted interview questions tailored to your exact target role (e.g. <em>Junior Software Engineer</em>, <em>Backend Developer</em>) and selected tech stack (Java, Python, SQL, REST APIs, AI/LLMs).
            </p>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                How It Works:
              </h4>
              <ul className="space-y-2 text-xs text-indigo-950">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span><strong>Zero Repetition:</strong> Gemini ensures no duplicated questions across the interview session.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span><strong>Skill Calibration:</strong> Calibrates question depth based on candidate's experience level (Fresher to Senior).</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <span><strong>Adaptive Feedback Loop:</strong> If you excel, subsequent questions test edge cases and system architecture; if you struggle, questions reinforce foundational concepts.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <strong className="text-slate-900">Example Generated Question:</strong>
              <p className="mt-1 font-mono text-[11px] text-indigo-800 bg-white p-2 rounded border border-slate-200">
                "Explain the four pillars of Object-Oriented Programming (OOP) with real-world examples and describe how Java HashMap handles memory collisions."
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onClose();
                  onStartInterview();
                }}
                className="flex items-center space-x-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <span>Launch Question Generator Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {featureType === 'answer-evaluation' && (
          <div className="space-y-5">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  Feature Spotlight
                </span>
                <h2 className="text-xl font-bold text-slate-900">Intelligent Answer Evaluation</h2>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              When you submit an answer—via typing or voice input—the AI Agent performs an instant, multi-dimensional technical evaluation with automated scoring and constructive feedback.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <span className="text-xs font-bold text-slate-700">Technical Accuracy</span>
                <p className="mt-1 text-[11px] text-slate-500">Syntax, API correctness, mechanics</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <span className="text-xs font-bold text-slate-700">Conceptual Depth</span>
                <p className="mt-1 text-[11px] text-slate-500">Architecture, trade-offs, principles</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <span className="text-xs font-bold text-slate-700">Communication</span>
                <p className="mt-1 text-[11px] text-slate-500">Clarity, structure, terminology</p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 space-y-2 text-xs text-emerald-950">
              <h4 className="font-bold uppercase tracking-wider text-emerald-900">What you get after every response:</h4>
              <ul className="space-y-1.5 list-disc list-inside">
                <li><strong>Extracted Concepts:</strong> What you got correct vs. what was omitted.</li>
                <li><strong>Benchmark Ideal Answer:</strong> An exemplary answer written for reference.</li>
                <li><strong>Actionable Suggestion:</strong> Concrete advice on how to improve.</li>
                <li><strong>Agent Decision Explanation:</strong> Why difficulty is increasing or decreasing.</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onClose();
                  onStartInterview();
                }}
                className="flex items-center space-x-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                <span>Try Live Evaluation Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {featureType === 'report' && (
          <div className="space-y-5">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">
                  Feature Spotlight
                </span>
                <h2 className="text-xl font-bold text-slate-900">Personalized Interview Report</h2>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              At the end of your interview session, the agent aggregates your entire transcript and generates a comprehensive engineering evaluation report with clear hiring recommendations (<em>Strong Hire</em>, <em>Hire</em>, <em>Consider</em>, or <em>Needs More Prep</em>).
            </p>

            <div className="rounded-xl border border-purple-100 bg-purple-50/60 p-4 space-y-2 text-xs text-purple-950">
              <h4 className="font-bold uppercase tracking-wider text-purple-900">Report Components:</h4>
              <ul className="space-y-1.5 list-disc list-inside">
                <li>Quantitative Score Breakdown (Technical, Conceptual, Communication, Overall).</li>
                <li>Identified Core Strengths & Areas for Improvement.</li>
                <li>Curated Recommended Study Topics based on your answers.</li>
                <li>Complete Auditable Question-by-Question Transcript.</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onClose();
                  onStartInterview();
                }}
                className="flex items-center space-x-2 rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-purple-700"
              >
                <span>Start Interview & Get Report</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
