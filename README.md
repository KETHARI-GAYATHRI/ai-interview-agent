# AI Interview Agent

> **An AI-powered adaptive technical interview platform that simulates a real-world technical interview, evaluates candidate answers in real-time, dynamically adapts difficulty, and generates an executive hiring report.**

---

## 📌 Project Purpose

Traditional technical interview preparation platforms offer static question banks without personalized evaluation or adaptive questioning. 

**AI Interview Agent** solves this problem by behaving like an experienced engineering interviewer:
1. Understands the candidate's target role, experience, and skills.
2. Generates relevant, non-repetitive technical questions.
3. Evaluates answers across **Technical Correctness**, **Conceptual Understanding**, and **Communication Clarity**.
4. Applies an **Agentic Decision Policy** to adapt subsequent question difficulty (Easy ↔ Medium ↔ Hard).
5. Produces a comprehensive final interview report with scores, strengths, areas for improvement, and a hiring recommendation.

---

## 🚀 Key Features

* **AI Generated Questions**: Tailored to candidate skills (Java, Python, SQL, REST APIs, React, AI, DSA, OOP, DBMS, System Design).
* **Intelligent Multi-Rubric Evaluation**: Quantitative scoring (0–10) with concept extraction (`correctConcepts`, `missingConcepts`, `incorrectConcepts`, `idealAnswer`, `improvementSuggestion`).
* **Adaptive Agentic Reasoning Loop**:
  * **Score ≥ 8**: Escalate difficulty (Easy → Medium → Hard) to probe architectural depth and edge cases.
  * **Score 5–7**: Maintain difficulty to explore practical scenarios.
  * **Score < 5**: Downshift difficulty to reinforce core fundamentals.
* **Audio Speech Synthesis & Dictation**: Built-in text-to-speech (TTS) for questions and microphone voice input for answers.
* **Executive Hiring Report**: Synthesizes transcripts, granular scores, strengths, weaknesses, curated study topics, and hiring recommendations (`Strong Hire`, `Hire`, `Consider`, `Needs More Preparation`).
* **Built-in Interview Prep Guide**: Complete cheatsheet with 30 interview questions and answers, whiteboard architecture, and design justifications for candidate demonstrations.

---

## 🛠 Technology Stack

### Frontend
* **React 19** with **Vite**
* **TypeScript**
* **Tailwind CSS v4**
* **Lucide Icons**
* **Motion** (Animations & Transitions)
* **Canvas-Confetti**

### Backend
* **Python 3.11+** with **FastAPI** / **Uvicorn** / **Pydantic**
* **Express & Node.js** (Self-contained full-stack container integration)
* **REST API** with JSON request/response

### AI Engine
* **Google Gemini API** (`gemini-3.7-flash`) via official `@google/genai` and `google-genai` SDKs
* Server-side secure API key storage (`.env`)

---

## 🏗 Architecture & Agentic Workflow

```
Candidate Setup
      ↓
[POST /api/interview/start] → Gemini LLM generates Question 1
      ↓
Candidate Submits Answer
      ↓
[POST /api/interview/evaluate] → Gemini LLM evaluates (Tech, Conc, Comm)
      ↓
Agent Policy Engine decides next action (Escalate / Maintain / Reinforce)
      ↓
[POST /api/interview/next-question] → Gemini LLM generates Question N
      ↓
(Repeat until question limit reached)
      ↓
[POST /api/interview/report] → Gemini LLM synthesizes Executive Report
```

---

## 📂 Project Structure

```
├── backend/                        # Python FastAPI Backend
│   ├── main.py                     # FastAPI application entry point & CORS
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # Backend environment configuration
│   ├── routes/
│   │   └── interview.py            # API router (/api/interview/*)
│   ├── services/
│   │   ├── gemini_service.py       # Google Gemini SDK integration
│   │   ├── interview_service.py    # Session management & state machine
│   │   └── evaluation_service.py   # Adaptive difficulty policy engine
│   ├── models/
│   │   └── schemas.py              # Pydantic request/response models
│   └── prompts/
│       ├── interviewer_prompt.py   # Prompts for question generation
│       └── evaluator_prompt.py     # Prompts for rubric scoring & reports
│
├── src/                            # React Frontend
│   ├── components/
│   │   ├── Navbar.tsx              # Brand, session status & modal toggles
│   │   ├── ProgressBar.tsx         # Progress bar with difficulty badge
│   │   ├── QuestionCard.tsx        # Question UI with TTS speech reader
│   │   ├── AnswerBox.tsx           # Text input with voice dictation
│   │   ├── EvaluationCard.tsx      # Scores, concept tags & Agentic Decision
│   │   ├── AgentReasoningModal.tsx # Agentic loop architecture visualizer
│   │   └── InterviewGuideModal.tsx # 30 Interview Q&As & talking points
│   ├── pages/
│   │   ├── Home.tsx                # Landing page with demo triggers
│   │   ├── Setup.tsx               # Candidate configuration form
│   │   ├── Interview.tsx           # Live interactive interview screen
│   │   └── Report.tsx              # Comprehensive final report & PDF export
│   ├── services/
│   │   └── api.ts                  # Frontend API client
│   ├── types.ts                    # TypeScript shared interfaces
│   ├── App.tsx                     # Main application router & state
│   └── main.tsx                    # React DOM entry point
│
├── server.ts                       # Full-Stack Express server with Gemini SDK
├── package.json                    # Node.js dependencies and build scripts
└── metadata.json                   # AI Studio applet metadata
```

---

## ⚡ How to Run Locally

### 1. Prerequisites
* Node.js 18+ and npm
* (Optional) Python 3.11+ and pip (for running FastAPI directly)
* Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY="your_actual_gemini_api_key"
```

### 3. Run the Full-Stack Application (Node / Express + React)
```bash
# Install dependencies
npm install

# Start the full-stack development server
npm run dev
```
Open your browser at `http://localhost:3000`.

### 4. Running the Python FastAPI Backend (Alternative Mode)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start FastAPI with Uvicorn
uvicorn main:app --reload --port 8000
```

---

## 📡 API Endpoints

### 1. `POST /api/interview/start`
**Request:**
```json
{
  "candidateName": "Gayathri",
  "role": "Junior Software Engineer",
  "experience": "Fresher",
  "skills": ["Java", "Python", "SQL", "AI"],
  "totalQuestions": 5
}
```
**Response:**
```json
{
  "sessionId": "sess_a8b9c1d2",
  "questionNumber": 1,
  "question": "Explain the four pillars of Object-Oriented Programming (OOP) with real-world examples.",
  "difficulty": "easy",
  "category": "Java / OOP"
}
```

### 2. `POST /api/interview/evaluate`
**Request:**
```json
{
  "sessionId": "sess_a8b9c1d2",
  "question": "Explain the four pillars of OOP...",
  "answer": "The four pillars are Encapsulation, Inheritance, Polymorphism, and Abstraction..."
}
```
**Response:**
```json
{
  "evaluation": {
    "technicalScore": 8,
    "conceptualScore": 8,
    "communicationScore": 7,
    "overallScore": 8,
    "correctConcepts": ["Encapsulation", "Inheritance"],
    "missingConcepts": ["Polymorphism dynamic dispatch"],
    "incorrectConcepts": [],
    "feedback": "Good understanding of OOP fundamentals.",
    "idealAnswer": "OOP has four major pillars...",
    "improvementSuggestion": "Explain polymorphism with a code example."
  },
  "nextDifficulty": "medium"
}
```

### 3. `POST /api/interview/next-question`
**Request:**
```json
{ "sessionId": "sess_a8b9c1d2" }
```

### 4. `POST /api/interview/report`
**Request:**
```json
{ "sessionId": "sess_a8b9c1d2" }
```

---

## 🔮 Future Improvements

1. **Audio Live API Integration**: Bidirectional real-time voice streaming with Gemini Live API (`gemini-3.1-flash-live-preview`).
2. **Coding Sandbox**: Embedded Monaco editor with live code execution and syntax-checking for algorithm questions.
3. **Database Persistence**: Cloud Firestore or PostgreSQL integration for historic candidate cohort tracking.
4. **Resume Parser**: PDF resume upload for automated role and skill extraction.
