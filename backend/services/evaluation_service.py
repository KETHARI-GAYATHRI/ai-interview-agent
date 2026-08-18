from typing import Dict, Any, List
from models.schemas import Difficulty, AgentDecisionDetail, AgentAction

def decide_next_difficulty(score: int, current_difficulty: Difficulty, category: str) -> AgentDecisionDetail:
    if score >= 8:
        target_diff: Difficulty = "medium" if current_difficulty == "easy" else "hard"
        return AgentDecisionDetail(
            previousScore=score,
            action="increase_difficulty",
            targetDifficulty=target_diff,
            reasoning=f"Candidate demonstrated high technical precision ({score}/10). Escalating difficulty to {target_diff} to probe advanced conceptual depth.",
            nextFocusTopic=f"Advanced patterns and optimization in {category}"
        )
    elif score >= 5:
        return AgentDecisionDetail(
            previousScore=score,
            action="maintain_difficulty",
            targetDifficulty=current_difficulty,
            reasoning=f"Candidate showed solid fundamental grasp with minor gaps ({score}/10). Maintaining {current_difficulty} level to test practical application.",
            nextFocusTopic=f"Practical scenarios and implementations in {category}"
        )
    else:
        target_diff: Difficulty = "easy" if current_difficulty in ["easy", "medium"] else "medium"
        return AgentDecisionDetail(
            previousScore=score,
            action="decrease_difficulty",
            targetDifficulty=target_diff,
            reasoning=f"Candidate experienced difficulty with core concepts ({score}/10). Adjusting difficulty to {target_diff} to reinforce fundamentals.",
            nextFocusTopic=f"Core definitions and baseline mechanics in {category}"
        )
