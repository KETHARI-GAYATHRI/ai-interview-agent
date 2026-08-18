import React from 'react';
import { ArrowRight, Sparkles, Brain, CheckCircle, FileText, Bot, ShieldCheck, Zap, Play } from 'lucide-react';
import { FeatureType } from '../components/FeatureModal';

interface HomeProps {
  onStart: () => void;
  onQuickDemo: () => void;
  onOpenAgentLogic: () => void;
  onSelectFeature: (feature: FeatureType) => void;
}

export const Home: React.FC<HomeProps> = ({ onStart, onQuickDemo, onOpenAgentLogic, onSelectFeature }) => {
  return (
    <div id="home-page" className="space-y-12 py-8 sm:py-12">
      {/* Hero Section */}
      <div className="mx-auto max-w-3xl text-center space-y-6">
        <div className="inline-flex items-center space-x-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-4 py-1.5 text-xs font-semibold text-indigo-800 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          <span>Next-Generation Adaptive Technical Interview Platform</span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight">
          AI Interview Agent
        </h1>

        <p className="text-lg leading-relaxed text-slate-600 sm:text-xl">
          "Practice technical interviews with an adaptive AI interviewer."
        </p>

        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-500">
          Experience realistic technical interviews tailored to your role. The agent analyzes your answers,
          measures conceptual depth and communication clarity, dynamically adjusts question difficulty,
          and delivers an in-depth hiring evaluation report.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            id="home-start-interview-btn"
            onClick={onStart}
            className="flex items-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-700 hover:shadow-lg cursor-pointer"
          >
            <span>Start Interview</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            id="home-quick-demo-btn"
            onClick={onQuickDemo}
            className="flex items-center space-x-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            title="Load Gayathri / Junior Software Engineer preset"
          >
            <Play className="h-4 w-4 text-emerald-600" />
            <span>Quick Demo Preset</span>
          </button>
        </div>
      </div>

      {/* 3 Core Interactive Feature Cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        {/* Card 1: AI Generated Questions */}
        <div
          id="feature-card-1"
          onClick={() => onSelectFeature('question-generation')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectFeature('question-generation');
            }
          }}
          className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-400 hover:shadow-md cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition">
            <Brain className="h-6 w-6" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
              1. AI Generated Questions
            </h3>
            <span className="text-xs text-indigo-500 font-semibold opacity-0 group-hover:opacity-100 transition">
              Learn more &rarr;
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Dynamically generates non-repetitive, role-specific questions tailored to your skills (Java, Python, SQL, REST APIs, OOP, DBMS, AI).
          </p>
        </div>

        {/* Card 2: Intelligent Answer Evaluation */}
        <div
          id="feature-card-2"
          onClick={() => onSelectFeature('answer-evaluation')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectFeature('answer-evaluation');
            }
          }}
          className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-md cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition">
            <Zap className="h-6 w-6" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition">
              2. Intelligent Answer Evaluation
            </h3>
            <span className="text-xs text-emerald-500 font-semibold opacity-0 group-hover:opacity-100 transition">
              Learn more &rarr;
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Evaluates technical accuracy, conceptual grasp, and communication clarity with detailed feedback, concept extraction, and ideal answers.
          </p>
        </div>

        {/* Card 3: Personalized Interview Report */}
        <div
          id="feature-card-3"
          onClick={() => onSelectFeature('report')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectFeature('report');
            }
          }}
          className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-purple-400 hover:shadow-md cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-purple-500/20"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition">
            <FileText className="h-6 w-6" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-purple-600 transition">
              3. Personalized Interview Report
            </h3>
            <span className="text-xs text-purple-500 font-semibold opacity-0 group-hover:opacity-100 transition">
              Learn more &rarr;
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Produces a comprehensive performance report with strengths, weaknesses, curated study topics, and an objective hiring verdict.
          </p>
        </div>
      </div>

      {/* Agentic Flow Highlight Banner */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Bot className="h-5 w-5 text-indigo-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Agentic Feedback Loop
              </span>
            </div>
            <h3 className="text-lg font-bold text-white sm:text-xl">
              Goal &rarr; Observe &rarr; Evaluate &rarr; Reason &rarr; Decide &rarr; Adapt
            </h3>
            <p className="text-xs text-slate-400">
              The agent continuously modifies difficulty (Easy &harr; Medium &harr; Hard) based on candidate performance.
            </p>
          </div>

          <button
            onClick={onOpenAgentLogic}
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            Explore Agent Architecture
          </button>
        </div>
      </div>
    </div>
  );
};

