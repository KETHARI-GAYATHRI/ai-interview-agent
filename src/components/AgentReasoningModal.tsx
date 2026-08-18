import React from 'react';
import { X, Cpu, ArrowDown, CheckCircle, RefreshCw, Zap, Sliders } from 'lucide-react';

interface AgentReasoningModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AgentReasoningModal: React.FC<AgentReasoningModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Agentic AI Architecture & Reasoning Loop</h2>
            <p className="text-xs text-slate-500">
              How the AI Interview Agent observes, evaluates, and dynamically adapts difficulty
            </p>
          </div>
        </div>

        {/* The 6-Step Loop Visualizer */}
        <div className="mt-6 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            The Continuous Agentic Control Loop
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">1</span>
                <span>Goal Definition</span>
              </div>
              <p className="mt-1 text-slate-600">
                Interviewer sets candidate role (e.g. Junior Software Engineer), experience, and technical skill domain.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">2</span>
                <span>Observe Answer</span>
              </div>
              <p className="mt-1 text-slate-600">
                Captures candidate's natural language response and formats context for LLM evaluation.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">3</span>
                <span>Evaluate Answer</span>
              </div>
              <p className="mt-1 text-slate-600">
                Gemini LLM scores Technical (0-10), Conceptual (0-10), and Communication (0-10) with concept extraction.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">4</span>
                <span>Reason via Policy</span>
              </div>
              <p className="mt-1 text-slate-600">
                Agent evaluates score against transition thresholds to decide if the candidate needs escalation or reinforcement.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">5</span>
                <span>Decide Next Action</span>
              </div>
              <p className="mt-1 text-slate-600">
                Selects target difficulty (Easy / Medium / Hard) and formulates next skill topic focus.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center space-x-2 font-bold text-slate-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">6</span>
                <span>Generate Adaptive Question</span>
              </div>
              <p className="mt-1 text-slate-600">
                Gemini generates a fresh, non-repeating question calibrated to the new difficulty and reasoning context.
              </p>
            </div>
          </div>
        </div>

        {/* Adaptive Rules Policy Table */}
        <div className="mt-6 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Decision Policy State Transitions
          </h3>

          <div className="overflow-hidden rounded-xl border border-slate-200 text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 font-semibold text-slate-700">
                <tr>
                  <th className="p-3">Candidate Score</th>
                  <th className="p-3">Agent Policy Action</th>
                  <th className="p-3">Difficulty Shift</th>
                  <th className="p-3">Interviewer Objective</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr className="bg-emerald-50/40">
                  <td className="p-3 font-bold text-emerald-800">Score &ge; 8 / 10</td>
                  <td className="p-3 font-semibold text-slate-900">Escalate Difficulty</td>
                  <td className="p-3 text-emerald-700 font-medium">Easy &rarr; Medium &rarr; Hard</td>
                  <td className="p-3">Test edge-cases, system-level design, and deep internal mechanics</td>
                </tr>
                <tr className="bg-amber-50/40">
                  <td className="p-3 font-bold text-amber-800">Score 5 &ndash; 7 / 10</td>
                  <td className="p-3 font-semibold text-slate-900">Maintain Level</td>
                  <td className="p-3 text-amber-700 font-medium">Same Difficulty</td>
                  <td className="p-3">Explore practical scenarios and adjacent domain questions</td>
                </tr>
                <tr className="bg-rose-50/40">
                  <td className="p-3 font-bold text-rose-800">Score &lt; 5 / 10</td>
                  <td className="p-3 font-semibold text-slate-900">Reinforce Fundamentals</td>
                  <td className="p-3 text-rose-700 font-medium">Hard &rarr; Medium &rarr; Easy</td>
                  <td className="p-3">Re-anchor on basic principles and foundational definitions</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Close Diagram
          </button>
        </div>
      </div>
    </div>
  );
};
