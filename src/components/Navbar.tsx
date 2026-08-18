import React from 'react';
import { Bot, Sparkles, BookOpen, RotateCcw, Cpu, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  currentStep: 'home' | 'setup' | 'interview' | 'report';
  candidateName?: string;
  role?: string;
  onReset: () => void;
  onOpenAgentLogic: () => void;
  onOpenGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentStep,
  candidateName,
  role,
  onReset,
  onOpenAgentLogic,
  onOpenGuide,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div
          id="navbar-brand"
          onClick={onReset}
          className="flex cursor-pointer items-center space-x-3 transition-opacity hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm ring-1 ring-slate-800">
            <Bot className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">AI Interview Agent</span>
              <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                MVP
              </span>
            </div>
            <p className="text-xs text-slate-500">Adaptive Technical Demonstration</p>
          </div>
        </div>

        {/* Step Indicator / Candidate context */}
        {candidateName && currentStep !== 'home' && currentStep !== 'setup' && (
          <div className="hidden items-center space-x-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 md:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Candidate: <strong className="text-slate-900">{candidateName}</strong></span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-600">{role}</span>
          </div>
        )}

        {/* Actions & Explanations */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            id="nav-agent-logic-btn"
            onClick={onOpenAgentLogic}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
            title="View Agentic Decision Loop Architecture"
          >
            <Cpu className="h-4 w-4 text-indigo-600" />
            <span className="hidden sm:inline">Agent Logic</span>
          </button>

          <button
            id="nav-interview-guide-btn"
            onClick={onOpenGuide}
            className="flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
            title="Open Interview Prep & Architecture Guide"
          >
            <BookOpen className="h-4 w-4 text-emerald-600" />
            <span className="hidden sm:inline">Interview Prep</span>
          </button>

          {currentStep !== 'home' && (
            <button
              id="nav-reset-btn"
              onClick={onReset}
              className="flex items-center space-x-1.5 rounded-lg border border-red-200 bg-red-50/60 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100/80"
              title="Reset and start new interview"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Restart</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
