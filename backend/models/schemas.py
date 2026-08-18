from typing import List, Optional, Literal
from pydantic import BaseModel, Field

Difficulty = Literal["easy", "medium", "hard"]
AgentAction = Literal["increase_difficulty", "maintain_difficulty", "decrease_difficulty", "ask_followup"]
HiringRecommendation = Literal["Strong Hire", "Hire", "Consider", "Needs More Preparation"]

class StartInterviewRequest(BaseModel):
    candidateName: str = Field(..., description="Candidate's full name")
    role: str = Field(..., description="Target technical job role")
    experience: str = Field(..., description="Experience level (e.g. Fresher, 1-2 years)")
    skills: List[str] = Field(..., min_items=1, description="List of primary technical skills")
    totalQuestions: int = Field(5, ge=1, le=10, description="Total number of interview questions")

class StartInterviewResponse(BaseModel):
    sessionId: str
    questionNumber: int
    question: str
    difficulty: Difficulty
    category: str

class EvaluateAnswerRequest(BaseModel):
    sessionId: str
    question: str
    answer: str

class EvaluationDetail(BaseModel):
    technicalScore: int = Field(..., ge=0, le=10)
    conceptualScore: int = Field(..., ge=0, le=10)
    communicationScore: int = Field(..., ge=0, le=10)
    overallScore: int = Field(..., ge=0, le=10)
    correctConcepts: List[str] = []
    missingConcepts: List[str] = []
    incorrectConcepts: List[str] = []
    feedback: str
    idealAnswer: str
    improvementSuggestion: str

class AgentDecisionDetail(BaseModel):
    previousScore: int
    reasoning: str
    action: AgentAction
    targetDifficulty: Difficulty
    nextFocusTopic: str

class EvaluateAnswerResponse(BaseModel):
    evaluation: EvaluationDetail
    agentDecision: AgentDecisionDetail
    nextDifficulty: Difficulty
    isLastQuestion: bool

class NextQuestionRequest(BaseModel):
    sessionId: str

class NextQuestionResponse(BaseModel):
    questionNumber: int
    question: str
    difficulty: Difficulty
    category: str
    agentDecision: Optional[AgentDecisionDetail] = None

class ReportRequest(BaseModel):
    sessionId: str

class SummaryMetrics(BaseModel):
    totalQuestions: int
    easyCount: int
    mediumCount: int
    hardCount: int
    highestScore: int
    lowestScore: int
    averageScore: float

class FinalReportResponse(BaseModel):
    candidateName: str
    role: str
    experience: str
    overallScore: float
    technicalScore: float
    conceptualScore: float
    communicationScore: float
    strengths: List[str]
    weaknesses: List[str]
    recommendedTopics: List[str]
    finalFeedback: str
    recommendation: HiringRecommendation
    summaryMetrics: SummaryMetrics
