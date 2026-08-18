import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import {
  Difficulty,
  EvaluationResult,
  AgentDecision,
  InterviewSession,
  FinalReport,
  HiringRecommendation,
} from './src/types';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Gemini SDK with User-Agent as per guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const MODEL_NAME = 'gemini-3.7-flash';

// In-Memory storage for interview sessions
const sessions = new Map<string, InterviewSession>();

function generateId(): string {
  return 'sess_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

// Fallback question bank by skill and difficulty in case of offline/fallback
const FALLBACK_QUESTIONS: Record<string, Record<Difficulty, Array<{ question: string; category: string }>>> = {
  Java: {
    easy: [
      { question: 'Explain the four pillars of Object-Oriented Programming (OOP) with real-world examples.', category: 'Java / OOP' },
      { question: 'What is the difference between equals() and == in Java?', category: 'Java' },
    ],
    medium: [
      { question: 'Explain the difference between method overloading and method overriding in Java with examples.', category: 'Java / OOP' },
      { question: 'How does the Java Garbage Collector manage memory in the Heap?', category: 'Java Core' },
    ],
    hard: [
      { question: 'How does HashMap handle collisions internally in Java 8+, and what is its time complexity in the worst case?', category: 'Java Collections' },
      { question: 'Explain the difference between synchronized blocks, ReentrantLock, and volatile keyword for thread safety.', category: 'Java Concurrency' },
    ],
  },
  Python: {
    easy: [
      { question: 'What are mutable vs immutable data types in Python? Give two examples of each.', category: 'Python Core' },
      { question: 'Explain the difference between lists and tuples in Python.', category: 'Python Core' },
    ],
    medium: [
      { question: 'How do Python decorators work behind the scenes? Provide an example of creating a logging decorator.', category: 'Python Advanced' },
      { question: 'Explain Python generators and the yield statement compared to normal functions.', category: 'Python Core' },
    ],
    hard: [
      { question: 'Explain Python’s Global Interpreter Lock (GIL) and how it affects multi-threaded CPU-bound programs.', category: 'Python Internals' },
      { question: 'How do Python metaclasses and the __new__ vs __init__ lifecycle methods work?', category: 'Python Advanced' },
    ],
  },
  SQL: {
    easy: [
      { question: 'What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN in SQL?', category: 'Database / SQL' },
      { question: 'Explain Primary Key vs Unique Key vs Foreign Key in relational databases.', category: 'Database / DBMS' },
    ],
    medium: [
      { question: 'Explain database indexing (B-Tree). When does an index speed up queries and when can it slow down operations?', category: 'Database / DBMS' },
      { question: 'What is database Normalization (1NF, 2NF, 3NF) and why is it important?', category: 'Database / DBMS' },
    ],
    hard: [
      { question: 'Explain ACID properties in relational databases and how transaction isolation levels (Read Committed, Serializable) prevent anomalies like Phantom Reads.', category: 'Database / DBMS' },
      { question: 'How would you optimize a slow SQL query scanning millions of rows involving multiple joins and aggregations?', category: 'Database / SQL' },
    ],
  },
  AI: {
    easy: [
      { question: 'What is the difference between Traditional Machine Learning, Deep Learning, and Generative AI?', category: 'AI / GenAI' },
      { question: 'What is Prompt Engineering and how does Few-Shot Prompting improve LLM accuracy?', category: 'AI / Prompting' },
    ],
    medium: [
      { question: 'Explain how Retrieval-Augmented Generation (RAG) works and how it helps prevent LLM hallucinations.', category: 'AI / LLMs' },
      { question: 'What is an AI Agent? Explain the core loop: Perception, Reasoning, Tool Calling/Action, and Execution.', category: 'AI / Agentic AI' },
    ],
    hard: [
      { question: 'Describe the Transformer architecture: Self-Attention mechanism, Query-Key-Value vectors, and Multi-Head Attention.', category: 'AI / Deep Learning' },
      { question: 'How do multi-agent systems coordinate using planning, reflection, and state machines to solve complex workflows?', category: 'AI / Agentic AI' },
    ],
  },
  General: {
    easy: [
      { question: 'What is a REST API and what are the standard HTTP methods (GET, POST, PUT, DELETE)?', category: 'Backend / REST' },
      { question: 'Explain the difference between Stack and Queue data structures with their standard time complexities.', category: 'Computer Science / DSA' },
    ],
    medium: [
      { question: 'Explain the difference between synchronous and asynchronous programming in backend services.', category: 'Backend Architecture' },
      { question: 'How do cookies, sessions, and JWT tokens differ for user authentication in web applications?', category: 'Security / Web' },
    ],
    hard: [
      { question: 'How would you design a scalable rate-limiting algorithm (like Token Bucket or Leaky Bucket) for a high-throughput API gateway?', category: 'System Design / Scalability' },
      { question: 'Explain the CAP Theorem and how distributed databases make trade-offs between Consistency, Availability, and Partition Tolerance.', category: 'Distributed Systems' },
    ],
  },
};

function getFallbackQuestion(skills: string[], difficulty: Difficulty, existingQuestions: string[]): { question: string; category: string } {
  const relevantSkill = skills.find(s => FALLBACK_QUESTIONS[s]) || 'General';
  const pool = FALLBACK_QUESTIONS[relevantSkill]?.[difficulty] || FALLBACK_QUESTIONS['General'][difficulty];
  const unused = pool.filter(q => !existingQuestions.includes(q.question));
  if (unused.length > 0) return unused[0];
  return pool[0];
}

// Adaptive reasoning rule engine
function decideNextStep(score: number, currentDifficulty: Difficulty, category: string): AgentDecision {
  if (score >= 8) {
    let targetDifficulty: Difficulty = currentDifficulty;
    if (currentDifficulty === 'easy') targetDifficulty = 'medium';
    else if (currentDifficulty === 'medium') targetDifficulty = 'hard';
    else targetDifficulty = 'hard';

    return {
      previousScore: score,
      action: 'increase_difficulty',
      targetDifficulty,
      reasoning: `Candidate demonstrated strong technical mastery (Score: ${score}/10). Escalating difficulty to ${targetDifficulty} to evaluate advanced depth and edge-case reasoning.`,
      nextFocusTopic: `Advanced application and deep-dive concepts in ${category}`,
    };
  } else if (score >= 5) {
    return {
      previousScore: score,
      action: 'maintain_difficulty',
      targetDifficulty: currentDifficulty,
      reasoning: `Candidate demonstrated solid baseline understanding with minor gaps (Score: ${score}/10). Maintaining ${currentDifficulty} difficulty to explore adjacent practical scenarios.`,
      nextFocusTopic: `Practical real-world implementation of ${category}`,
    };
  } else {
    let targetDifficulty: Difficulty = currentDifficulty;
    if (currentDifficulty === 'hard') targetDifficulty = 'medium';
    else if (currentDifficulty === 'medium') targetDifficulty = 'easy';
    else targetDifficulty = 'easy';

    return {
      previousScore: score,
      action: 'decrease_difficulty',
      targetDifficulty,
      reasoning: `Candidate struggled with core nuances (Score: ${score}/10). Adjusting difficulty to ${targetDifficulty} to reinforce fundamentals and assess core concepts.`,
      nextFocusTopic: `Fundamental principles and clear definitions in ${category}`,
    };
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Health Check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'AI Interview Agent Backend',
      timestamp: new Date().toISOString(),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // API Route: 1. Start Interview
  app.post('/api/interview/start', async (req: Request, res: Response) => {
    try {
      const { candidateName, role, experience, skills, totalQuestions } = req.body;

      if (!candidateName || !role || !skills || !Array.isArray(skills) || skills.length === 0) {
        return res.status(400).json({ error: 'Please provide candidateName, role, experience, and at least one skill.' });
      }

      const qTotal = Math.max(1, Math.min(10, parseInt(totalQuestions, 10) || 5));
      const sessionId = generateId();
      const initialDifficulty: Difficulty = experience?.toLowerCase().includes('senior') ? 'medium' : 'easy';

      let questionText = '';
      let category = skills[0] || 'Computer Science';

      if (process.env.GEMINI_API_KEY) {
        try {
          const prompt = `You are a professional technical interviewer conducting an adaptive technical interview.
Candidate Profile:
- Name: ${candidateName}
- Target Role: ${role}
- Experience Level: ${experience || 'Fresher'}
- Technical Skills: ${skills.join(', ')}
- Starting Question: 1 of ${qTotal}
- Starting Difficulty: ${initialDifficulty}

Task:
Generate Question 1 for this candidate.
Guidelines:
1. Start with an accessible, fundamental technical question tailored to their skills and target role.
2. The question must test clear conceptual understanding or code fundamentals.
3. Be concise and professional.
4. Output JSON strictly adhering to the schema.

Return JSON in this format:
{
  "question": "The interview question text",
  "category": "The specific topic category (e.g., Java / OOP, Python, SQL, REST APIs, AI / ML)"
}`;

          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
                required: ['question', 'category'],
              },
            },
          });

          if (response.text) {
            const parsed = JSON.parse(response.text);
            questionText = parsed.question;
            category = parsed.category || skills[0];
          }
        } catch (apiErr) {
          console.warn('Gemini API question generation fallback:', apiErr);
        }
      }

      if (!questionText) {
        const fallback = getFallbackQuestion(skills, initialDifficulty, []);
        questionText = fallback.question;
        category = fallback.category;
      }

      const newSession: InterviewSession = {
        sessionId,
        candidate: {
          candidateName,
          role,
          experience: experience || 'Fresher',
          skills,
          totalQuestions: qTotal,
        },
        currentQuestionNumber: 1,
        currentQuestion: questionText,
        currentDifficulty: initialDifficulty,
        currentCategory: category,
        history: [
          {
            questionNumber: 1,
            question: questionText,
            difficulty: initialDifficulty,
            category,
          },
        ],
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };

      sessions.set(sessionId, newSession);

      return res.json({
        sessionId,
        questionNumber: 1,
        question: questionText,
        difficulty: initialDifficulty,
        category,
      });
    } catch (err: any) {
      console.error('Error in /api/interview/start:', err);
      return res.status(500).json({ error: err.message || 'Internal server error while starting interview' });
    }
  });

  // API Route: 2. Evaluate Answer
  app.post('/api/interview/evaluate', async (req: Request, res: Response) => {
    try {
      const { sessionId, question, answer } = req.body;

      if (!sessionId || !answer || typeof answer !== 'string') {
        return res.status(400).json({ error: 'Please provide sessionId and a non-empty candidate answer.' });
      }

      const session = sessions.get(sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Interview session not found. Please start a new interview.' });
      }

      const currentQ = session.currentQuestion;
      const currentDiff = session.currentDifficulty;
      const currentCat = session.currentCategory;

      let evaluation: EvaluationResult = {
        technicalScore: 7,
        conceptualScore: 7,
        communicationScore: 7,
        overallScore: 7,
        correctConcepts: ['General conceptual clarity'],
        missingConcepts: ['Specific technical depth and edge-cases'],
        incorrectConcepts: [],
        feedback: 'Your answer addressed the main question satisfactorily. Providing concrete syntax or step-by-step examples will make it stronger.',
        idealAnswer: `A comprehensive answer explains the underlying mechanism, syntax or architecture, and practical trade-offs.`,
        improvementSuggestion: 'Include real-world examples and structure your explanation with clear technical definitions.',
      };

      if (process.env.GEMINI_API_KEY && answer.trim().length > 3) {
        try {
          const prompt = `You are a senior technical interviewer evaluating a candidate's answer.
Candidate Profile:
- Name: ${session.candidate.candidateName}
- Target Role: ${session.candidate.role}
- Experience: ${session.candidate.experience}
- Skill: ${session.candidate.skills.join(', ')}

Interview Question (Difficulty: ${currentDiff}, Category: ${currentCat}):
"${question || currentQ}"

Candidate's Answer:
"${answer}"

Evaluation Rubric:
1. Technical correctness (0-10): Accuracy of syntax, APIs, mechanics, algorithms.
2. Conceptual understanding (0-10): Grasp of core principles, trade-offs, architecture.
3. Communication clarity (0-10): Structure, conciseness, articulation.
4. Overall score (0-10): Weighted combination of technical, conceptual, and communication.

Provide:
- correctConcepts: string array of technical points the candidate got right.
- missingConcepts: string array of important points or edge cases they omitted.
- incorrectConcepts: string array of any misconceptions or factually wrong statements (empty if none).
- feedback: 2-3 sentences of constructive, objective critique.
- idealAnswer: A crisp, professional benchmark answer.
- improvementSuggestion: 1 actionable tip for how to improve this answer.`;

          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  technicalScore: { type: Type.NUMBER },
                  conceptualScore: { type: Type.NUMBER },
                  communicationScore: { type: Type.NUMBER },
                  overallScore: { type: Type.NUMBER },
                  correctConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missingConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                  incorrectConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                  feedback: { type: Type.STRING },
                  idealAnswer: { type: Type.STRING },
                  improvementSuggestion: { type: Type.STRING },
                },
                required: [
                  'technicalScore',
                  'conceptualScore',
                  'communicationScore',
                  'overallScore',
                  'correctConcepts',
                  'missingConcepts',
                  'feedback',
                  'idealAnswer',
                  'improvementSuggestion',
                ],
              },
            },
          });

          if (response.text) {
            const parsed = JSON.parse(response.text);
            evaluation = {
              technicalScore: Math.min(10, Math.max(0, Math.round(parsed.technicalScore || 7))),
              conceptualScore: Math.min(10, Math.max(0, Math.round(parsed.conceptualScore || 7))),
              communicationScore: Math.min(10, Math.max(0, Math.round(parsed.communicationScore || 7))),
              overallScore: Math.min(10, Math.max(0, Math.round(parsed.overallScore || 7))),
              correctConcepts: Array.isArray(parsed.correctConcepts) ? parsed.correctConcepts : [],
              missingConcepts: Array.isArray(parsed.missingConcepts) ? parsed.missingConcepts : [],
              incorrectConcepts: Array.isArray(parsed.incorrectConcepts) ? parsed.incorrectConcepts : [],
              feedback: parsed.feedback || '',
              idealAnswer: parsed.idealAnswer || '',
              improvementSuggestion: parsed.improvementSuggestion || '',
            };
          }
        } catch (evalErr) {
          console.warn('Gemini API evaluation fallback:', evalErr);
          // Calculate heuristic score based on answer quality
          const wordCount = answer.trim().split(/\s+/).length;
          const score = Math.min(9, Math.max(4, Math.floor(wordCount / 10) + 4));
          evaluation.technicalScore = score;
          evaluation.conceptualScore = score;
          evaluation.communicationScore = Math.min(10, score + 1);
          evaluation.overallScore = score;
          evaluation.feedback = `Good attempt with ${wordCount} words. Keep articulating key definitions with concrete code examples.`;
        }
      }

      // Compute Agent Decision for next difficulty & reasoning
      const agentDecision = decideNextStep(evaluation.overallScore, currentDiff, currentCat);

      // Record into history
      const historyItem = session.history.find(h => h.questionNumber === session.currentQuestionNumber);
      if (historyItem) {
        historyItem.answer = answer;
        historyItem.evaluation = evaluation;
        historyItem.agentDecision = agentDecision;
        historyItem.submittedAt = new Date().toISOString();
      }

      const isLastQuestion = session.currentQuestionNumber >= session.candidate.totalQuestions;
      if (isLastQuestion) {
        session.isCompleted = true;
      }

      return res.json({
        evaluation,
        agentDecision,
        nextDifficulty: agentDecision.targetDifficulty,
        isLastQuestion,
      });
    } catch (err: any) {
      console.error('Error in /api/interview/evaluate:', err);
      return res.status(500).json({ error: err.message || 'Internal server error during evaluation' });
    }
  });

  // API Route: 3. Next Question
  app.post('/api/interview/next-question', async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({ error: 'Please provide sessionId.' });
      }

      const session = sessions.get(sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Interview session not found.' });
      }

      if (session.currentQuestionNumber >= session.candidate.totalQuestions) {
        session.isCompleted = true;
        return res.status(400).json({ error: 'All questions have been completed. Please request the final report.' });
      }

      const lastHistory = session.history[session.history.length - 1];
      const agentDecision = lastHistory?.agentDecision || decideNextStep(7, session.currentDifficulty, session.currentCategory);
      const nextDiff = agentDecision.targetDifficulty;
      const nextQNum = session.currentQuestionNumber + 1;

      // Select next skill / category in round-robin or based on decision
      const skills = session.candidate.skills;
      const nextSkill = skills[(nextQNum - 1) % skills.length] || 'Computer Science';

      let nextQuestionText = '';
      let nextCategory = nextSkill;

      if (process.env.GEMINI_API_KEY) {
        try {
          const previousQuestionsSummary = session.history
            .map(h => `Q${h.questionNumber} (${h.category}, ${h.difficulty}): "${h.question}" | Score: ${h.evaluation?.overallScore ?? 'N/A'}`)
            .join('\n');

          const prompt = `You are a professional technical interviewer conducting an adaptive technical interview.
Candidate Profile:
- Name: ${session.candidate.candidateName}
- Target Role: ${session.candidate.role}
- Experience Level: ${session.candidate.experience}
- Technical Skills: ${skills.join(', ')}

Interview History So Far:
${previousQuestionsSummary}

Agent Decision for Question ${nextQNum}:
- Target Difficulty: ${nextDiff}
- Agent Action: ${agentDecision.action}
- Agent Reasoning: "${agentDecision.reasoning}"
- Next Focus Topic: "${agentDecision.nextFocusTopic}"

Task:
Generate Question ${nextQNum} of ${session.candidate.totalQuestions}.
Guidelines:
1. Do NOT repeat previous questions or identical concepts.
2. If the agent action was 'increase_difficulty', ask a more advanced conceptual/system/algorithmic question.
3. If the agent action was 'decrease_difficulty', ask a clean fundamental question to rebuild confidence.
4. If 'ask_followup', ask a targeted follow-up digging deeper into the prior topic.
5. Focus on the target skill: ${nextSkill}.
6. Keep the question crisp and interview-ready.

Return JSON in this format:
{
  "question": "The interview question text",
  "category": "Topic category name (e.g. ${nextSkill})"
}`;

          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
                required: ['question', 'category'],
              },
            },
          });

          if (response.text) {
            const parsed = JSON.parse(response.text);
            nextQuestionText = parsed.question;
            nextCategory = parsed.category || nextSkill;
          }
        } catch (apiErr) {
          console.warn('Gemini API next-question generation fallback:', apiErr);
        }
      }

      if (!nextQuestionText) {
        const existingQs = session.history.map(h => h.question);
        const fallback = getFallbackQuestion(skills, nextDiff, existingQs);
        nextQuestionText = fallback.question;
        nextCategory = fallback.category;
      }

      session.currentQuestionNumber = nextQNum;
      session.currentQuestion = nextQuestionText;
      session.currentDifficulty = nextDiff;
      session.currentCategory = nextCategory;

      session.history.push({
        questionNumber: nextQNum,
        question: nextQuestionText,
        difficulty: nextDiff,
        category: nextCategory,
      });

      return res.json({
        questionNumber: nextQNum,
        question: nextQuestionText,
        difficulty: nextDiff,
        category: nextCategory,
        agentDecision,
      });
    } catch (err: any) {
      console.error('Error in /api/interview/next-question:', err);
      return res.status(500).json({ error: err.message || 'Internal server error generating next question' });
    }
  });

  // API Route: 4. Final Report
  app.post('/api/interview/report', async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({ error: 'Please provide sessionId.' });
      }

      const session = sessions.get(sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Interview session not found.' });
      }

      // Calculate aggregated metrics
      const evaluatedItems = session.history.filter(h => h.evaluation);
      const totalEvaluated = evaluatedItems.length || 1;

      const techSum = evaluatedItems.reduce((acc, h) => acc + (h.evaluation?.technicalScore || 0), 0);
      const concSum = evaluatedItems.reduce((acc, h) => acc + (h.evaluation?.conceptualScore || 0), 0);
      const commSum = evaluatedItems.reduce((acc, h) => acc + (h.evaluation?.communicationScore || 0), 0);
      const overallSum = evaluatedItems.reduce((acc, h) => acc + (h.evaluation?.overallScore || 0), 0);

      const avgTech = Number((techSum / totalEvaluated).toFixed(1));
      const avgConc = Number((concSum / totalEvaluated).toFixed(1));
      const avgComm = Number((commSum / totalEvaluated).toFixed(1));
      const avgOverall = Number((overallSum / totalEvaluated).toFixed(1));

      const scores = evaluatedItems.map(h => h.evaluation?.overallScore || 0);
      const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
      const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

      let recommendation: HiringRecommendation = 'Consider';
      if (avgOverall >= 8.5) recommendation = 'Strong Hire';
      else if (avgOverall >= 7.0) recommendation = 'Hire';
      else if (avgOverall >= 5.0) recommendation = 'Consider';
      else recommendation = 'Needs More Preparation';

      let finalReport: FinalReport = {
        candidateName: session.candidate.candidateName,
        role: session.candidate.role,
        experience: session.candidate.experience,
        overallScore: avgOverall,
        technicalScore: avgTech,
        conceptualScore: avgConc,
        communicationScore: avgComm,
        strengths: [
          'Strong core knowledge in primary technical skills',
          'Clear logical communication during fundamental explanations',
          'Good problem-solving articulation',
        ],
        weaknesses: [
          'Edge case handling and concurrency nuances',
          'System-level scalability considerations',
        ],
        recommendedTopics: [
          'Advanced system architecture & scaling patterns',
          'Database optimization & indexing strategies',
          'Mock interview code challenges with timing constraints',
        ],
        finalFeedback: `The candidate showed good potential for the ${session.candidate.role} role with an overall score of ${avgOverall}/10.`,
        recommendation,
        summaryMetrics: {
          totalQuestions: session.history.length,
          easyCount: session.history.filter(h => h.difficulty === 'easy').length,
          mediumCount: session.history.filter(h => h.difficulty === 'medium').length,
          hardCount: session.history.filter(h => h.difficulty === 'hard').length,
          highestScore,
          lowestScore,
          averageScore: avgOverall,
        },
      };

      if (process.env.GEMINI_API_KEY && evaluatedItems.length > 0) {
        try {
          const auditTranscript = session.history
            .map(
              (h, i) => `Question ${i + 1} [${h.difficulty}, ${h.category}]: "${h.question}"
Candidate Answer: "${h.answer || 'No answer provided'}"
Score: Overall ${h.evaluation?.overallScore}/10 (Tech: ${h.evaluation?.technicalScore}, Conc: ${h.evaluation?.conceptualScore}, Comm: ${h.evaluation?.communicationScore})
Feedback: "${h.evaluation?.feedback || ''}"
Correct: ${h.evaluation?.correctConcepts?.join(', ') || 'None'}
Missing: ${h.evaluation?.missingConcepts?.join(', ') || 'None'}
`
            )
            .join('\n---\n');

          const prompt = `You are a Lead Engineering Interview Evaluator synthesizing a final technical interview report.
Candidate Profile:
- Name: ${session.candidate.candidateName}
- Target Role: ${session.candidate.role}
- Experience Level: ${session.candidate.experience}
- Skills: ${session.candidate.skills.join(', ')}

Complete Interview Transcript & Evaluation Breakdown:
${auditTranscript}

Summary Quantitative Scores:
- Overall Average: ${avgOverall} / 10
- Technical Average: ${avgTech} / 10
- Conceptual Average: ${avgConc} / 10
- Communication Average: ${avgComm} / 10

Task:
Generate a thorough, constructive, professional interview report.
1. Identify 3-4 concrete candidate strengths (backed by their actual responses).
2. Identify 2-3 specific areas for improvement / weaknesses.
3. List 3-4 targeted recommended learning topics for this role.
4. Provide a 2-3 sentence final executive hiring feedback summary.
5. Provide a recommendation strictly chosen from: "Strong Hire", "Hire", "Consider", "Needs More Preparation".`;

          const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  recommendedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
                  finalFeedback: { type: Type.STRING },
                  recommendation: {
                    type: Type.STRING,
                    description: 'One of: Strong Hire, Hire, Consider, Needs More Preparation',
                  },
                },
                required: ['strengths', 'weaknesses', 'recommendedTopics', 'finalFeedback', 'recommendation'],
              },
            },
          });

          if (response.text) {
            const parsed = JSON.parse(response.text);
            finalReport.strengths = Array.isArray(parsed.strengths) ? parsed.strengths : finalReport.strengths;
            finalReport.weaknesses = Array.isArray(parsed.weaknesses) ? parsed.weaknesses : finalReport.weaknesses;
            finalReport.recommendedTopics = Array.isArray(parsed.recommendedTopics) ? parsed.recommendedTopics : finalReport.recommendedTopics;
            finalReport.finalFeedback = parsed.finalFeedback || finalReport.finalFeedback;
            if (['Strong Hire', 'Hire', 'Consider', 'Needs More Preparation'].includes(parsed.recommendation)) {
              finalReport.recommendation = parsed.recommendation as HiringRecommendation;
            }
          }
        } catch (reportErr) {
          console.warn('Gemini API report generation fallback:', reportErr);
        }
      }

      session.finalReport = finalReport;
      session.isCompleted = true;

      return res.json(finalReport);
    } catch (err: any) {
      console.error('Error in /api/interview/report:', err);
      return res.status(500).json({ error: err.message || 'Internal server error generating report' });
    }
  });

  // Vite middleware for development & static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Interview Agent server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
