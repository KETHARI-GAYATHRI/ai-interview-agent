import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Setup } from './pages/Setup';
import { Interview } from './pages/Interview';
import { Report } from './pages/Report';
import { AgentReasoningModal } from './components/AgentReasoningModal';
import { InterviewGuideModal } from './components/InterviewGuideModal';
import { FeatureModal, FeatureType } from './components/FeatureModal';
import { InterviewSetup, InterviewSession, FinalReport } from './types';
import { startInterview, checkHealth } from './services/api';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const [currentStep, setCurrentStep] = useState<'home' | 'setup' | 'interview' | 'report'>('home');
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [finalReport, setFinalReport] = useState<FinalReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<FeatureType | null>(null);

  useEffect(() => {
    // Check server health silently
    checkHealth().catch(() => {});
  }, []);

  const handleStartSetup = () => {
    setErrorBanner(null);
    setSelectedFeature(null);
    setCurrentStep('setup');
  };

  const handleQuickDemo = async () => {
    const demoSetup: InterviewSetup = {
      candidateName: 'Gayathri',
      role: 'Junior Software Engineer',
      experience: 'Fresher',
      skills: ['Java', 'Python', 'SQL', 'REST API', 'React', 'AI'],
      totalQuestions: 5,
    };
    handleStartInterview(demoSetup);
  };

  const handleStartInterview = async (setup: InterviewSetup) => {
    setIsLoading(true);
    setErrorBanner(null);
    setSelectedFeature(null);

    try {
      const response = await startInterview(setup);

      const newSession: InterviewSession = {
        sessionId: response.sessionId,
        candidate: setup,
        currentQuestionNumber: response.questionNumber,
        currentQuestion: response.question,
        currentDifficulty: response.difficulty,
        currentCategory: response.category,
        history: [
          {
            questionNumber: response.questionNumber,
            question: response.question,
            difficulty: response.difficulty,
            category: response.category,
          },
        ],
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };

      setSession(newSession);
      setCurrentStep('interview');
    } catch (err: any) {
      console.error('Failed to start interview:', err);
      setErrorBanner(err.message || 'Failed to start interview. Please check your inputs and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInterviewComplete = (report: FinalReport) => {
    setFinalReport(report);
    setCurrentStep('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setSession(null);
    setFinalReport(null);
    setErrorBanner(null);
    setSelectedFeature(null);
    setCurrentStep('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Navigation */}
      <Navbar
        currentStep={currentStep}
        candidateName={session?.candidate.candidateName}
        role={session?.candidate.role}
        onReset={handleReset}
        onOpenAgentLogic={() => setIsAgentModalOpen(true)}
        onOpenGuide={() => setIsGuideModalOpen(true)}
      />

      {/* Global Error Banner */}
      {errorBanner && (
        <div className="bg-red-500 text-white px-4 py-2.5 text-center text-xs font-semibold flex items-center justify-center space-x-2">
          <AlertCircle className="h-4 w-4" />
          <span>{errorBanner}</span>
          <button onClick={() => setErrorBanner(null)} className="ml-4 underline hover:text-red-100">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {currentStep === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Home
                onStart={handleStartSetup}
                onQuickDemo={handleQuickDemo}
                onOpenAgentLogic={() => setIsAgentModalOpen(true)}
                onSelectFeature={(feature) => setSelectedFeature(feature)}
              />
            </motion.div>
          )}

          {currentStep === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Setup
                onStartInterview={handleStartInterview}
                isLoading={isLoading}
              />
            </motion.div>
          )}

          {currentStep === 'interview' && session && (
            <motion.div
              key="interview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Interview
                session={session}
                onComplete={handleInterviewComplete}
                onUpdateSession={(updater) => setSession((prev) => (prev ? updater(prev) : prev))}
              />
            </motion.div>
          )}

          {currentStep === 'report' && finalReport && session && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Report
                report={finalReport}
                history={session.history}
                onRestart={handleReset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Feature Information Modal */}
      <FeatureModal
        isOpen={Boolean(selectedFeature)}
        onClose={() => setSelectedFeature(null)}
        featureType={selectedFeature}
        onStartInterview={handleStartSetup}
      />

      {/* Modals */}
      <AgentReasoningModal
        isOpen={isAgentModalOpen}
        onClose={() => setIsAgentModalOpen(false)}
      />

      <InterviewGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <span>AI Interview Agent &bull; Adaptive Engineering Interview Platform</span>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsAgentModalOpen(true)}
              className="text-indigo-600 hover:underline cursor-pointer"
            >
              Agent Architecture
            </button>
            <span>&bull;</span>
            <button
              onClick={() => setIsGuideModalOpen(true)}
              className="text-emerald-600 hover:underline cursor-pointer"
            >
              Interview Prep Cheatsheet
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

