
import logging
from fastapi import APIRouter, HTTPException

from app.schemas.interview import InterviewRequest, EvaluationRequest
from app.services.ai_service import generate_question, evaluate_answer

router = APIRouter(prefix="/api/interview", tags=["Interview"])

logger = logging.getLogger(__name__)


@router.post("/question")
def get_question(data: InterviewRequest):
    try:
        question = generate_question(
            data.role,
            data.difficulty,
            data.previous_questions
        )
        return {"success": True, "question": question}

    except Exception as e:
        logger.exception("Interview question generation failed")
        raise HTTPException(
            status_code=500,
            detail="Unable to generate interview question. Check backend logs."
        )


@router.post("/evaluate")
def evaluate(data: EvaluationRequest):
    try:
        result = evaluate_answer(
            data.question,
            data.answer,
            data.role
        )
        return {"success": True, "evaluation": result}

    except Exception as e:
        logger.exception("Answer evaluation failed")
        raise HTTPException(
            status_code=500,
            detail="Unable to evaluate answer. Check backend logs."
        )
