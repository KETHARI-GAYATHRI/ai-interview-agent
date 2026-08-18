import {
  InterviewSetup,
  StartInterviewResponse,
  EvaluateAnswerResponse,
  NextQuestionResponse,
  FinalReport,
} from '../types';

const API_BASE = '/api/interview';

export async function startInterview(setup: InterviewSetup): Promise<StartInterviewResponse> {
  const res = await fetch(`${API_BASE}/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(setup),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to start interview: ${res.statusText}`);
  }

  return res.json();
}

export async function evaluateAnswer(
  sessionId: string,
  question: string,
  answer: string
): Promise<EvaluateAnswerResponse> {
  const res = await fetch(`${API_BASE}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, question, answer }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to evaluate answer: ${res.statusText}`);
  }

  return res.json();
}

export async function getNextQuestion(sessionId: string): Promise<NextQuestionResponse> {
  const res = await fetch(`${API_BASE}/next-question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to fetch next question: ${res.statusText}`);
  }

  return res.json();
}

export async function getFinalReport(sessionId: string): Promise<FinalReport> {
  const res = await fetch(`${API_BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to generate report: ${res.statusText}`);
  }

  return res.json();
}

export async function checkHealth(): Promise<{ status: string; hasGeminiKey: boolean }> {
  try {
    const res = await fetch('/api/health');
    return await res.json();
  } catch (err) {
    return { status: 'offline', hasGeminiKey: false };
  }
}
