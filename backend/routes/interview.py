from fastapi import APIRouter, HTTPException
from models.schemas import (
    StartInterviewRequest,
    StartInterviewResponse,
    EvaluateAnswerRequest,
    EvaluateAnswerResponse,
    NextQuestionRequest,
    NextQuestionResponse,
    ReportRequest,
    FinalReportResponse
)
from services.interview_service import interview_service

router = APIRouter(prefix="/api/interview", tags=["Interview"])

@router.post("/start", response_model=StartInterviewResponse)
def start_interview(request: StartInterviewRequest):
    try:
        return interview_service.start_interview(request)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/evaluate", response_model=EvaluateAnswerResponse)
def evaluate_answer(request: EvaluateAnswerRequest):
    try:
        res = interview_service.evaluate_answer(
            session_id=request.sessionId,
            question=request.question,
            answer=request.answer
        )
        return res
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/next-question", response_model=NextQuestionResponse)
def get_next_question(request: NextQuestionRequest):
    try:
        return interview_service.get_next_question(request.sessionId)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/report", response_model=FinalReportResponse)
def get_final_report(request: ReportRequest):
    try:
        return interview_service.generate_report(request.sessionId)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
