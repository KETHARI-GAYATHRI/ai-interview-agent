def get_evaluator_prompt(
    candidate_name: str,
    role: str,
    experience: str,
    skills: list[str],
    difficulty: str,
    category: str,
    question: str,
    answer: str,
) -> str:
    return f"""You are a senior technical interviewer evaluating a candidate's answer.

Candidate Profile:
- Name: {candidate_name}
- Target Role: {role}
- Experience: {experience}
- Skills: {', '.join(skills)}

Interview Question (Difficulty: {difficulty}, Category: {category}):
"{question}"

Candidate's Answer:
"{answer}"

Evaluation Rubric:
1. Technical correctness (0-10): Accuracy of syntax, APIs, mechanics, algorithms.
2. Conceptual understanding (0-10): Grasp of core principles, trade-offs, architecture.
3. Communication clarity (0-10): Structure, conciseness, articulation.
4. Overall score (0-10): Weighted combination of technical, conceptual, and communication.

Return JSON in this format:
{{
  "technicalScore": 8,
  "conceptualScore": 8,
  "communicationScore": 7,
  "overallScore": 8,
  "correctConcepts": ["Point 1", "Point 2"],
  "missingConcepts": ["Missing point 1"],
  "incorrectConcepts": [],
  "feedback": "2-3 sentences of constructive critique.",
  "idealAnswer": "A comprehensive benchmark answer.",
  "improvementSuggestion": "Actionable tip for how to improve."
}}"""

def get_final_report_prompt(
    candidate_name: str,
    role: str,
    experience: str,
    skills: list[str],
    transcript: str,
    avg_overall: float,
    avg_tech: float,
    avg_conc: float,
    avg_comm: float,
) -> str:
    return f"""You are a Lead Engineering Interview Evaluator synthesizing a final technical interview report.

Candidate Profile:
- Name: {candidate_name}
- Target Role: {role}
- Experience Level: {experience}
- Skills: {', '.join(skills)}

Complete Interview Transcript & Evaluation Breakdown:
{transcript}

Summary Quantitative Scores:
- Overall Average: {avg_overall} / 10
- Technical Average: {avg_tech} / 10
- Conceptual Average: {avg_conc} / 10
- Communication Average: {avg_comm} / 10

Task:
Generate a thorough, constructive, professional interview report.
1. Identify 3-4 concrete candidate strengths.
2. Identify 2-3 specific areas for improvement.
3. List 3-4 targeted recommended learning topics for this role.
4. Provide a 2-3 sentence final executive hiring feedback summary.
5. Provide a recommendation strictly chosen from: "Strong Hire", "Hire", "Consider", "Needs More Preparation".

Return JSON in this format:
{{
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "weaknesses": ["Area 1", "Area 2"],
  "recommendedTopics": ["Topic 1", "Topic 2", "Topic 3"],
  "finalFeedback": "Executive summary feedback...",
  "recommendation": "Hire"
}}"""
