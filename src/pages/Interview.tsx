import React, { useState } from 'react';
import { ProgressBar } from '../components/ProgressBar';
import { QuestionCard } from '../components/QuestionCard';
import { AnswerBox } from '../components/AnswerBox';
import { EvaluationCard } from '../components/EvaluationCard';
import {
  InterviewSession,
  EvaluationResult,
  AgentDecision,
  Difficulty,
} from '../types';
import { evaluateAnswer, getNextQuestion, getFinalReport } from '../services/api';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface InterviewPageProps {
  session: InterviewSession;
  onComplete: (report: any) => void;
  onUpdateSession: (updater: (prev: InterviewSession) => InterviewSession) => void;
}

export const Interview: React.FC<InterviewPageProps> = ({
  session,
  onComplete,
  onUpdateSession,
}) => {
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isLoadingNext, setIsLoadingNext] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<EvaluationResult | null>(null);
  const [currentAgentDecision, setCurrentAgentDecision] = useState<AgentDecision | null>(null);
  const [isLastQuestion, setIsLastQuestion] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmitAnswer = async (answerText: string) => {
    setIsEvaluating(true);
    setErrorMessage(null);

    try {
      const result = await evaluateAnswer(
        session.sessionId,
        session.currentQuestion,
        answerText
      );

      setCurrentEvaluation(result.evaluation);
      setCurrentAgentDecision(result.agentDecision);
      setIsLastQuestion(result.isLastQuestion);

      onUpdateSession((prev) => {
        const updatedHistory = [...prev.history];
        const currentItem = updatedHistory.find((h) => h.questionNumber === prev.currentQuestionNumber);
        if (currentItem) {
          currentItem.answer = answerText;
          currentItem.evaluation = result.evaluation;
          currentItem.agentDecision = result.agentDecision;
        }
        return {
          ...prev,
          history: updatedHistory,
          isCompleted: result.isLastQuestion,
        };
      });
    } catch (err: any) {
      console.error('Answer evaluation failed:', err);
      setErrorMessage(err.message || 'Failed to evaluate answer. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = async () => {
    setIsLoadingNext(true);
    setErrorMessage(null);

    try {
      if (isLastQuestion || session.currentQuestionNumber >= session.candidate.totalQuestions) {
        // Request final report
        const report = await getFinalReport(session.sessionId);
        onComplete(report);
      } else {
        // Fetch next adaptive question
        const nextQ = await getNextQuestion(session.sessionId);

        // Reset current evaluation view to allow answering next question
        setCurrentEvaluation(null);
        setCurrentAgentDecision(null);

        onUpdateSession((prev) => ({
          ...prev,
          currentQuestionNumber: nextQ.questionNumber,
          currentQuestion: nextQ.question,
          currentDifficulty: nextQ.difficulty,
          currentCategory: nextQ.category,
          history: [
            ...prev.history,
            {
              questionNumber: nextQ.questionNumber,
              question: nextQ.question,
              difficulty: nextQ.difficulty,
              category: nextQ.category,
            },
          ],
        }));

        // Scroll to top of question card
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      console.error('Failed to get next question / report:', err);
      setErrorMessage(err.message || 'Failed to proceed to next step. Please try again.');
    } finally {
      setIsLoadingNext(false);
    }
  };

  return (
    <div id="live-interview-dashboard" className="mx-auto max-w-4xl space-y-6 py-6 sm:py-8">
      {/* Progress & Category Pill */}
      <ProgressBar
        currentQuestion={session.currentQuestionNumber}
        totalQuestions={session.candidate.totalQuestions}
        difficulty={session.currentDifficulty}
        category={session.currentCategory}
      />

      {/* Error alert if any */}
      {errorMessage && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="font-bold underline hover:text-red-950"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Question Card */}
      <QuestionCard
        questionNumber={session.currentQuestionNumber}
        totalQuestions={session.candidate.totalQuestions}
        question={session.currentQuestion}
        category={session.currentCategory}
        difficulty={session.currentDifficulty}
        candidateName={session.candidate.candidateName}
        role={session.candidate.role}
      />

      {/* Answer Input Box (Shown if not yet evaluated for current question) */}
      {!currentEvaluation && (
        <AnswerBox
          onSubmit={handleSubmitAnswer}
          isLoading={isEvaluating}
          disabled={isEvaluating}
        />
      )}

      {/* Evaluation Feedback & Agentic Decision Box (Shown after submission) */}
      {currentEvaluation && (
        <EvaluationCard
          evaluation={currentEvaluation}
          agentDecision={currentAgentDecision || undefined}
          isLastQuestion={isLastQuestion}
          onNextQuestion={handleNextQuestion}
          isLoadingNext={isLoadingNext}
        />
      )}
    </div>
  );
};
