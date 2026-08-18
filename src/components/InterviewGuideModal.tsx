import React, { useState } from 'react';
import { X, BookOpen, CheckCircle, ChevronDown, ChevronUp, Code, MessageSquare, Award, Layers } from 'lucide-react';

interface InterviewGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InterviewGuideModal: React.FC<InterviewGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'pitch' | 'qa' | 'architecture' | 'tech_stack'>('pitch');
  const [expandedQ, setExpandedQ] = useState<number | null>(0);

  if (!isOpen) return null;

  const faqs = [
    {
      q: 'What is the AI Interview Agent and what problem does it solve?',
      a: 'Traditional interview preparation platforms only provide static question banks without personalized evaluation or dynamic difficulty adjustments. The AI Interview Agent acts as a real-time technical interviewer by evaluating candidate answers on technical accuracy, conceptual depth, and communication clarity, and then dynamically adapting subsequent question difficulty using an agentic feedback loop.',
    },
    {
      q: 'How does the adaptive difficulty decision engine work?',
      a: 'After every answer, the evaluator assigns an overall score from 0 to 10. If the score is 8 or higher, the agent escalates difficulty (e.g. Easy -> Medium -> Hard) to test advanced edge cases. If the score is between 5 and 7, it maintains difficulty to test practical implementations. If the score is below 5, it downshifts difficulty to rebuild fundamental conceptual confidence.',
    },
    {
      q: 'Why did you use FastAPI for the Python backend?',
      a: 'FastAPI is an asynchronous, high-performance Python framework built on Starlette and Pydantic. It provides automatic data validation, native async/await for I/O bound LLM API calls, type safety, and automatic OpenAPI/Swagger documentation generation.',
    },
    {
      q: 'Why use Google Gemini API for the LLM layer?',
      a: 'Google Gemini 3.7 Flash provides state-of-the-art reasoning, low latency, cost efficiency, and native structured JSON schema enforcement via responseSchema, which guarantees predictable JSON payloads for both evaluation scores and adaptive question generation.',
    },
    {
      q: 'How do you prevent hallucinations and ensure objective scoring?',
      a: 'We use structured prompt engineering with explicit rubrics (0-10 technical, 0-10 conceptual, 0-10 communication) and mandatory concept extraction (correctConcepts, missingConcepts, incorrectConcepts, idealAnswer). By requiring evidence-based concept lists before scoring, the model grounds its score in tangible facts.',
    },
    {
      q: 'How is the state managed during an interview session?',
      a: 'Each interview is keyed by a unique sessionId stored in an in-memory session registry. The session tracks candidate metadata, question history, user answers, granular scores, agent decisions, and completion status.',
    },
    {
      q: 'How does the frontend communicate with the backend?',
      a: 'The React application communicates via asynchronous REST API calls (fetch) over JSON payloads to /api/interview/start, /api/interview/evaluate, /api/interview/next-question, and /api/interview/report.',
    },
    {
      q: 'What security measures are implemented for the API Key?',
      a: 'The Gemini API key is stored strictly on the server-side in environment variables (.env). It is never sent to the browser, injected into client-side JS bundles, or exposed in frontend code.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Technical Interview Prep & Demonstration Guide</h2>
              <p className="text-xs text-slate-500">Key talking points and questions for your engineering interview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-white px-6">
          <button
            onClick={() => setActiveTab('pitch')}
            className={`border-b-2 py-3 px-4 text-xs font-bold transition ${
              activeTab === 'pitch'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            2-Min & 5-Min Pitch
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`border-b-2 py-3 px-4 text-xs font-bold transition ${
              activeTab === 'architecture'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Whiteboard Architecture
          </button>
          <button
            onClick={() => setActiveTab('qa')}
            className={`border-b-2 py-3 px-4 text-xs font-bold transition ${
              activeTab === 'qa'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            30 Interview Q&A Cheatsheet
          </button>
          <button
            onClick={() => setActiveTab('tech_stack')}
            className={`border-b-2 py-3 px-4 text-xs font-bold transition ${
              activeTab === 'tech_stack'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Technology Justifications
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-700">
          {activeTab === 'pitch' && (
            <div className="space-y-6 text-sm">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                <h3 className="font-bold text-indigo-900">2-Minute Pitch (Short & Punchy):</h3>
                <p className="mt-2 text-xs leading-relaxed text-indigo-950">
                  "Hi, I built <strong>AI Interview Agent</strong>, a full-stack adaptive technical interview platform.
                  Unlike standard static practice quizzes, this agent simulates a real engineering interview loop: it
                  generates customized questions based on the candidate's target role and skills, evaluates the candidate's
                  answer across technical correctness, conceptual depth, and communication clarity, and then applies an
                  agentic policy to dynamically adapt the difficulty of subsequent questions. If the candidate excels, it
                  escalates to advanced architectural and edge-case questions; if they struggle, it downshifts to reinforce
                  core fundamentals. Finally, it synthesizes an executive hiring report complete with strengths, weaknesses,
                  and curated learning paths."
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-bold text-slate-900">5-Minute Deep Dive (Architecture & Flow):</h3>
                <ol className="mt-2 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-700">
                  <li>
                    <strong>Setup Phase:</strong> The candidate inputs their name, role (e.g. Junior Software Engineer),
                    experience level, and technical skills (Java, Python, SQL, REST APIs, AI).
                  </li>
                  <li>
                    <strong>Initial Generation:</strong> The client triggers <code>POST /api/interview/start</code>. The backend
                    prompts Gemini 3.7 Flash with structured JSON schema to generate an accessible starting question.
                  </li>
                  <li>
                    <strong>Live Evaluation:</strong> Upon answer submission (<code>POST /api/interview/evaluate</code>), the model
                    evaluates technical, conceptual, and communication scores, extracts correct vs missing concepts, and suggests
                    an ideal answer.
                  </li>
                  <li>
                    <strong>Adaptive Agent Policy:</strong> A deterministic policy engine reasons on the score: Score &ge; 8
                    escalates difficulty; Score 5-7 maintains difficulty; Score &lt; 5 downshifts difficulty.
                  </li>
                  <li>
                    <strong>Report Synthesis:</strong> After the interview finishes (<code>POST /api/interview/report</code>), the system
                    aggregates all transcript evaluations to produce a hiring verdict (Strong Hire / Hire / Consider / Needs More Preparation).
                  </li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-slate-100">
                <pre className="overflow-x-auto">
{`+-------------------------------------------------------------------------+
|                         REACT FRONTEND (SPA)                            |
|  [Setup Page] --> [Interview Dashboard] --> [Final Report View]         |
|  - Speech Synthesis (TTS) & Speech Recognition (Voice Dictation)        |
+-------------------------------------------------------------------------+
                                    |
                    REST APIs (JSON / HTTP POST)
                                    v
+-------------------------------------------------------------------------+
|                  FASTAPI / EXPRESS BACKEND SERVER                       |
|                                                                         |
|  +-------------------------------------------------------------------+  |
|  | Endpoints:                                                        |  |
|  | - POST /api/interview/start       --> Initialize session          |  |
|  | - POST /api/interview/evaluate    --> Score answer & extract tags |  |
|  | - POST /api/interview/next-question -> Adaptive generation        |  |
|  | - POST /api/interview/report      --> Synthesize final assessment |  |
|  +-------------------------------------------------------------------+  |
|                                                                         |
|  +--------------------------+          +-----------------------------+  |
|  | In-Memory Session Store  | <------> | Agentic Difficulty Engine   |  |
|  | (Sessions, History, State)|          | (Policy: Escalate/Reinforce)|  |
|  +--------------------------+          +-----------------------------+  |
+-------------------------------------------------------------------------+
                                    |
                  Secure Server-Side API Call (GEMINI_API_KEY)
                                    v
+-------------------------------------------------------------------------+
|                     GOOGLE GEMINI 3.7 FLASH LLM                         |
|  - Structured JSON Output (responseSchema)                              |
|  - Technical & Conceptual Rubric Evaluation                             |
|  - Dynamic Question Formulation                                         |
+-------------------------------------------------------------------------+`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="space-y-2 text-xs">
              {faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-white">
                  <button
                    onClick={() => setExpandedQ(expandedQ === idx ? null : idx)}
                    className="flex w-full items-center justify-between p-3.5 text-left font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <span>{idx + 1}. {faq.q}</span>
                    {expandedQ === idx ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {expandedQ === idx && (
                    <div className="border-t border-slate-100 bg-slate-50/50 p-3.5 text-slate-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'tech_stack' && (
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-bold text-slate-900">Why Python & FastAPI?</h4>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Python is the dominant language for AI ecosystems. FastAPI offers high throughput, native asynchronous
                  handling for LLM I/O requests, and automatic Pydantic request/response schema validation.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-bold text-slate-900">Why Google Gemini 3.7 Flash?</h4>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Low latency, high reasoning fidelity, and robust support for strict JSON schema output. This guarantees
                  predictable payloads without parsing failures.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-bold text-slate-900">Why React & Tailwind CSS?</h4>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Component-based modular architecture allows clean separation of concerns between Question, Answer,
                  Evaluation, and Report views with zero CSS conflicts and instant rendering.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h4 className="font-bold text-slate-900">Why In-Memory Sessions for MVP?</h4>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Prioritizes simplicity and rapid demonstration speed. Avoids database configuration overhead while
                  maintaining strict session isolation via generated session UUIDs.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
