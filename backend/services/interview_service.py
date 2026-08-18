import uuid
from typing import Dict, Any, Optional, List
from models.schemas import (
    StartInterviewRequest,
    StartInterviewResponse,
    EvaluationDetail,
    AgentDecisionDetail,
    Difficulty,
    FinalReportResponse,
    SummaryMetrics
)
from prompts.interviewer_prompt import get_first_question_prompt, get_next_question_prompt
from prompts.evaluator_prompt import get_evaluator_prompt, get_final_report_prompt
from services.gemini_service import gemini_service
from services.evaluation_service import decide_next_difficulty

# In-memory session store
sessions_db: Dict[str, Dict[str, Any]] = {}

class InterviewService:
    def start_interview(self, req: StartInterviewRequest) -> StartInterviewResponse:
        session_id = f"sess_{uuid.uuid4().hex[:8]}"
        initial_diff: Difficulty = "medium" if "senior" in req.experience.lower() else "easy"
        category = req.skills[0] if req.skills else "General"

        # AI prompt for first question
        prompt = get_first_question_prompt(
            candidate_name=req.candidateName,
            role=req.role,
            experience=req.experience,
            skills=req.skills,
            difficulty=initial_diff
        )

        ai_res = gemini_service.generate_json(prompt)
        question_text = ""
        if ai_res and "question" in ai_res:
            question_text = ai_res["question"]
            category = ai_res.get("category", category)
        else:
            question_text = f"Explain the core fundamentals and architecture of {category} with an example."

        session_data = {
            "sessionId": session_id,
            "candidate": req.dict(),
            "currentQuestionNumber": 1,
            "currentQuestion": question_text,
            "currentDifficulty": initial_diff,
            "currentCategory": category,
            "history": [
                {
                    "questionNumber": 1,
                    "question": question_text,
                    "difficulty": initial_diff,
                    "category": category,
                }
            ],
            "isCompleted": False
        }
        sessions_db[session_id] = session_data

        return StartInterviewResponse(
            sessionId=session_id,
            questionNumber=1,
            question=question_text,
            difficulty=initial_diff,
            category=category
        )

    def evaluate_answer(self, session_id: str, question: str, answer: str) -> Dict[str, Any]:
        session = sessions_db.get(session_id)
        if not session:
            raise ValueError("Session not found")

        cand = session["candidate"]
        curr_diff = session["currentDifficulty"]
        curr_cat = session["currentCategory"]

        prompt = get_evaluator_prompt(
            candidate_name=cand["candidateName"],
            role=cand["role"],
            experience=cand["experience"],
            skills=cand["skills"],
            difficulty=curr_diff,
            category=curr_cat,
            question=question or session["currentQuestion"],
            answer=answer
        )

        ai_res = gemini_service.generate_json(prompt)
        if ai_res and "overallScore" in ai_res:
            eval_detail = EvaluationDetail(
                technicalScore=int(ai_res.get("technicalScore", 7)),
                conceptualScore=int(ai_res.get("conceptualScore", 7)),
                communicationScore=int(ai_res.get("communicationScore", 7)),
                overallScore=int(ai_res.get("overallScore", 7)),
                correctConcepts=ai_res.get("correctConcepts", []),
                missingConcepts=ai_res.get("missingConcepts", []),
                incorrectConcepts=ai_res.get("incorrectConcepts", []),
                feedback=ai_res.get("feedback", "Good effort."),
                idealAnswer=ai_res.get("idealAnswer", "A comprehensive technical answer."),
                improvementSuggestion=ai_res.get("improvementSuggestion", "Provide more depth.")
            )
        else:
            eval_detail = EvaluationDetail(
                technicalScore=7,
                conceptualScore=7,
                communicationScore=8,
                overallScore=7,
                correctConcepts=["Clear conceptual baseline"],
                missingConcepts=["Deeper technical edge-case coverage"],
                incorrectConcepts=[],
                feedback="Clear structure in your response. Adding code examples will increase clarity.",
                idealAnswer="Comprehensive explanation covering principles and trade-offs.",
                improvementSuggestion="Structure your response using definition, use case, and code syntax."
            )

        agent_decision = decide_next_difficulty(eval_detail.overallScore, curr_diff, curr_cat)

        # Update history
        for h in session["history"]:
            if h["questionNumber"] == session["currentQuestionNumber"]:
                h["answer"] = answer
                h["evaluation"] = eval_detail.dict()
                h["agentDecision"] = agent_decision.dict()
                break

        is_last = session["currentQuestionNumber"] >= cand["totalQuestions"]
        if is_last:
            session["isCompleted"] = True

        return {
            "evaluation": eval_detail,
            "agentDecision": agent_decision,
            "nextDifficulty": agent_decision.targetDifficulty,
            "isLastQuestion": is_last
        }

    def get_next_question(self, session_id: str) -> Dict[str, Any]:
        session = sessions_db.get(session_id)
        if not session:
            raise ValueError("Session not found")

        cand = session["candidate"]
        curr_q_num = session["currentQuestionNumber"]
        if curr_q_num >= cand["totalQuestions"]:
            session["isCompleted"] = True
            raise ValueError("All interview questions already completed")

        next_q_num = curr_q_num + 1
        last_item = session["history"][-1]
        agent_dec = last_item.get("agentDecision", {})
        next_diff: Difficulty = agent_dec.get("targetDifficulty", session["currentDifficulty"])

        skills = cand["skills"]
        target_skill = skills[(next_q_num - 1) % len(skills)] if skills else "Computer Science"

        history_summary = "\n".join([
            f"Q{h['questionNumber']} ({h.get('category', 'Topic')} - {h.get('difficulty', 'easy')}): {h.get('question')} | Score: {h.get('evaluation', {}).get('overallScore', 'N/A')}"
            for h in session["history"]
        ])

        prompt = get_next_question_prompt(
            candidate_name=cand["candidateName"],
            role=cand["role"],
            experience=cand["experience"],
            skills=skills,
            question_number=next_q_num,
            total_questions=cand["totalQuestions"],
            difficulty=next_diff,
            agent_action=agent_dec.get("action", "maintain_difficulty"),
            agent_reasoning=agent_dec.get("reasoning", "Progressing to next assessment topic."),
            next_focus_topic=agent_dec.get("nextFocusTopic", target_skill),
            history_summary=history_summary,
            target_skill=target_skill
        )

        ai_res = gemini_service.generate_json(prompt)
        if ai_res and "question" in ai_res:
            next_q_text = ai_res["question"]
            next_cat = ai_res.get("category", target_skill)
        else:
            next_q_text = f"Explain the implementation details and performance considerations for {target_skill}."
            next_cat = target_skill

        session["currentQuestionNumber"] = next_q_num
        session["currentQuestion"] = next_q_text
        session["currentDifficulty"] = next_diff
        session["currentCategory"] = next_cat
        session["history"].append({
            "questionNumber": next_q_num,
            "question": next_q_text,
            "difficulty": next_diff,
            "category": next_cat
        })

        return {
            "questionNumber": next_q_num,
            "question": next_q_text,
            "difficulty": next_diff,
            "category": next_cat,
            "agentDecision": agent_dec
        }

    def generate_report(self, session_id: str) -> FinalReportResponse:
        session = sessions_db.get(session_id)
        if not session:
            raise ValueError("Session not found")

        cand = session["candidate"]
        history = session["history"]
        evaluated = [h for h in history if "evaluation" in h]
        total_eval = len(evaluated) or 1

        avg_tech = sum(h["evaluation"]["technicalScore"] for h in evaluated) / total_eval
        avg_conc = sum(h["evaluation"]["conceptualScore"] for h in evaluated) / total_eval
        avg_comm = sum(h["evaluation"]["communicationScore"] for h in evaluated) / total_eval
        avg_overall = sum(h["evaluation"]["overallScore"] for h in evaluated) / total_eval

        scores = [h["evaluation"]["overallScore"] for h in evaluated]
        highest = max(scores) if scores else 0
        lowest = min(scores) if scores else 0

        recommendation = "Consider"
        if avg_overall >= 8.5:
            recommendation = "Strong Hire"
        elif avg_overall >= 7.0:
            recommendation = "Hire"
        elif avg_overall >= 5.0:
            recommendation = "Consider"
        else:
            recommendation = "Needs More Preparation"

        summary_metrics = SummaryMetrics(
            totalQuestions=len(history),
            easyCount=len([h for h in history if h.get("difficulty") == "easy"]),
            mediumCount=len([h for h in history if h.get("difficulty") == "medium"]),
            hardCount=len([h for h in history if h.get("difficulty") == "hard"]),
            highestScore=highest,
            lowestScore=lowest,
            averageScore=round(avg_overall, 1)
        )

        transcript = "\n---\n".join([
            f"Q{h['questionNumber']}: {h.get('question')}\nAnswer: {h.get('answer', '')}\nScore: {h.get('evaluation', {}).get('overallScore', 'N/A')}/10"
            for h in history
        ])

        prompt = get_final_report_prompt(
            candidate_name=cand["candidateName"],
            role=cand["role"],
            experience=cand["experience"],
            skills=cand["skills"],
            transcript=transcript,
            avg_overall=round(avg_overall, 1),
            avg_tech=round(avg_tech, 1),
            avg_conc=round(avg_conc, 1),
            avg_comm=round(avg_comm, 1)
        )

        ai_res = gemini_service.generate_json(prompt)
        strengths = ai_res.get("strengths", ["Solid foundational knowledge in core skills", "Clear technical articulation"]) if ai_res else ["Good fundamental technical grounding"]
        weaknesses = ai_res.get("weaknesses", ["Edge case and distributed systems trade-offs"]) if ai_res else ["Advanced scenario deep-dives"]
        recommended = ai_res.get("recommendedTopics", ["System design patterns", "Performance optimization"]) if ai_res else ["Advanced algorithms and optimization"]
        feedback = ai_res.get("finalFeedback", f"Candidate demonstrated good potential for {cand['role']}.") if ai_res else f"Solid performance throughout the interview."
        if ai_res and ai_res.get("recommendation") in ["Strong Hire", "Hire", "Consider", "Needs More Preparation"]:
            recommendation = ai_res["recommendation"]

        return FinalReportResponse(
            candidateName=cand["candidateName"],
            role=cand["role"],
            experience=cand["experience"],
            overallScore=round(avg_overall, 1),
            technicalScore=round(avg_tech, 1),
            conceptualScore=round(avg_conc, 1),
            communicationScore=round(avg_comm, 1),
            strengths=strengths,
            weaknesses=weaknesses,
            recommendedTopics=recommended,
            finalFeedback=feedback,
            recommendation=recommendation,
            summaryMetrics=summary_metrics
        )

interview_service = InterviewService()
