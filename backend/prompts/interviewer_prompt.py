def get_first_question_prompt(candidate_name: str, role: str, experience: str, skills: list[str], difficulty: str) -> str:
    return f"""You are a professional technical interviewer conducting an adaptive technical interview.

Candidate Profile:
- Name: {candidate_name}
- Target Role: {role}
- Experience Level: {experience}
- Technical Skills: {', '.join(skills)}
- Initial Question Difficulty: {difficulty}

Task:
Generate Question 1 for this candidate.
Guidelines:
1. Start with an accessible, fundamental technical question tailored to their skills and target role.
2. The question must test clear conceptual understanding or code fundamentals.
3. Be concise, objective, and professional.

Return JSON in this format:
{{
  "question": "The interview question text",
  "category": "Topic category name (e.g. {skills[0] if skills else 'Computer Science'})"
}}"""

def get_next_question_prompt(
    candidate_name: str,
    role: str,
    experience: str,
    skills: list[str],
    question_number: int,
    total_questions: int,
    difficulty: str,
    agent_action: str,
    agent_reasoning: str,
    next_focus_topic: str,
    history_summary: str,
    target_skill: str,
) -> str:
    return f"""You are a professional technical interviewer conducting an adaptive technical interview.

Candidate Profile:
- Name: {candidate_name}
- Target Role: {role}
- Experience Level: {experience}
- Technical Skills: {', '.join(skills)}

Interview History So Far:
{history_summary}

Agent Decision for Question {question_number}:
- Target Difficulty: {difficulty}
- Agent Action: {agent_action}
- Agent Reasoning: "{agent_reasoning}"
- Next Focus Topic: "{next_focus_topic}"

Task:
Generate Question {question_number} of {total_questions}.
Guidelines:
1. Do NOT repeat previous questions or identical concepts.
2. If the agent action was 'increase_difficulty', ask a more advanced conceptual/system/algorithmic question.
3. If the agent action was 'decrease_difficulty', ask a clean fundamental question to reinforce core concepts.
4. If 'ask_followup', ask a targeted follow-up digging deeper into the prior topic.
5. Focus on the target skill: {target_skill}.
6. Keep the question crisp and interview-ready.

Return JSON in this format:
{{
  "question": "The interview question text",
  "category": "Topic category name"
}}"""
