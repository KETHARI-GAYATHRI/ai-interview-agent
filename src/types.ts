export type Difficulty = 'easy' | 'medium' | 'hard';

export type AgentAction = 'increase_difficulty' | 'maintain_difficulty' | 'decrease_difficulty' | 'ask_followup';

export type HiringRecommendation = 'Strong Hire' | 'Hire' | 'Consider' | 'Needs More Preparation';

export interface InterviewSetup {
  candidateName: string;
  role: string;
  experience: string;
  skills: string[];
  totalQuestions: number;
}

export interface EvaluationResult {
  technicalScore: number;
  conceptualScore: number;
  communicationScore: number;
  overallScore: number;
  correctConcepts: string[];
  missingConcepts: string[];
  incorrectConcepts: string[];
  feedback: string;
  idealAnswer: string;
  improvementSuggestion: string;
}

export interface AgentDecision {
  previousScore: number;
  reasoning: string;
  action: AgentAction;
  targetDifficulty: Difficulty;
  nextFocusTopic: string;
}

export interface QuestionHistoryItem {
  questionNumber: number;
  question: string;
  difficulty: Difficulty;
  category: string;
  answer?: string;
  evaluation?: EvaluationResult;
  agentDecision?: AgentDecision;
  submittedAt?: string;
}

export interface InterviewSession {
  sessionId: string;
  candidate: InterviewSetup;
  currentQuestionNumber: number;
  currentQuestion: string;
  currentDifficulty: Difficulty;
  currentCategory: string;
  history: QuestionHistoryItem[];
  isCompleted: boolean;
  finalReport?: FinalReport;
  createdAt: string;
}

export interface FinalReport {
  candidateName: string;
  role: string;
  experience: string;
  overallScore: number;
  technicalScore: number;
  conceptualScore: number;
  communicationScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendedTopics: string[];
  finalFeedback: string;
  recommendation: HiringRecommendation;
  summaryMetrics: {
    totalQuestions: number;
    easyCount: number;
    mediumCount: number;
    hardCount: number;
    highestScore: number;
    lowestScore: number;
    averageScore: number;
  };
}

export interface StartInterviewResponse {
  sessionId: string;
  questionNumber: number;
  question: string;
  difficulty: Difficulty;
  category: string;
}

export interface EvaluateAnswerResponse {
  evaluation: EvaluationResult;
  agentDecision: AgentDecision;
  nextDifficulty: Difficulty;
  isLastQuestion: boolean;
}

export interface NextQuestionResponse {
  questionNumber: number;
  question: string;
  difficulty: Difficulty;
  category: string;
  agentDecision?: AgentDecision;
}
