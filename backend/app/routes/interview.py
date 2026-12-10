
import logging
import re

from datetime import datetime, timezone, timedelta

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Depends

from app.schemas.interview import InterviewRequest, EvaluationRequest
from app.schemas.interview_session import (
    InterviewSessionCreate,
    InterviewAnswerSubmit
)
from app.services.ai_service import (
    generate_question,
    evaluate_answer,
    generate_final_report
) 
from app.database.connection import interviews_collection
from app.routes.auth import get_current_user


router = APIRouter(prefix="/api/interview", tags=["Interview"])

logger = logging.getLogger(__name__)

TOTAL_INTERVIEW_QUESTIONS = 5


# --------------------------------------------------
# SCORE EXTRACTION
# --------------------------------------------------

def extract_score(evaluation):
    """Extract a score between 0 and 10 from AI feedback."""

    if not isinstance(evaluation, str):
        return None

    patterns = [
        r"score\s*out\s*of\s*10\s*[*\s]*[:\-]\s*(\d+(?:\.\d+)?)",
        r"(\d+(?:\.\d+)?)\s*/\s*10"
    ]

    for pattern in patterns:
        match = re.search(pattern, evaluation, re.IGNORECASE)

        if match:
            score = float(match.group(1))

            if 0 <= score <= 10:
                return score

    return None


# --------------------------------------------------
# GET OWNED SESSION
# --------------------------------------------------

def get_owned_session(interview_id, current_user):

    if not ObjectId.is_valid(interview_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid interview ID."
        )

    session = interviews_collection.find_one({
        "_id": ObjectId(interview_id),
        "user_id": str(current_user["_id"])
    })

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Interview session not found."
        )

    return session


# --------------------------------------------------
# CHECK INTERVIEW DEADLINE
# --------------------------------------------------

def ensure_session_not_expired(session, interview_id, current_user):

    if session.get("status") == "expired":
        raise HTTPException(
            status_code=409,
            detail="Your interview has expired."
        )

    if session.get("status") != "in_progress":
        return

    deadline = session.get("deadline")

    # Older sessions may not have a deadline.
    if not deadline:
        return

    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)

    if datetime.now(timezone.utc) >= deadline:

        interviews_collection.update_one(
            {
                "_id": ObjectId(interview_id),
                "user_id": str(current_user["_id"])
            },
            {
                "$set": {
                    "status": "expired"
                }
            }
        )

        raise HTTPException(
            status_code=409,
            detail="Your interview time has expired."
        )


# --------------------------------------------------
# GENERATE INTERVIEW QUESTION
# --------------------------------------------------

@router.post("/question")
def get_question(data: InterviewRequest):

    try:
        question = generate_question(
            data.role,
            data.difficulty,
            data.previous_questions
        )

        return {
            "success": True,
            "question": question
        }

    except Exception:
        logger.exception("Interview question generation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate interview question. Check backend logs."
        )


# --------------------------------------------------
# EVALUATE ANSWER
# --------------------------------------------------

@router.post("/evaluate")
def evaluate(data: EvaluationRequest):

    try:
        result = evaluate_answer(
            data.question,
            data.answer,
            data.role
        )

        return {
            "success": True,
            "evaluation": result
        }

    except Exception:
        logger.exception("Answer evaluation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to evaluate answer. Check backend logs."
        )


# --------------------------------------------------
# CREATE INTERVIEW SESSION
# --------------------------------------------------

@router.post("/sessions")
def create_interview_session(
    data: InterviewSessionCreate,
    current_user=Depends(get_current_user)
):

    now = datetime.now(timezone.utc)

    deadline = now + timedelta(
        minutes=data.duration_minutes
    )

    session = {
        "user_id": str(current_user["_id"]),
        "candidate_name": current_user["name"],
        "candidate_email": current_user["email"],

        "role": data.role,
        "experience": data.experience,
        "difficulty": data.difficulty,
        "interview_type": data.interview_type,

        "resume_name": data.resume_name,

        "total_questions": data.question_count,
        "duration_minutes": data.duration_minutes,

        "questions": [
            {
                "question": data.question,
                "answer": None,
                "evaluation": None
            }
        ],

        "score": None,
        "status": "in_progress",

        "created_at": now,
        "deadline": deadline,
        "completed_at": None
    }

    result = interviews_collection.insert_one(session)

    return {
        "success": True,
        "message": "Interview session created.",
        "interview_id": str(result.inserted_id),
        "total_questions": data.question_count,
        "duration_minutes": data.duration_minutes,
        "deadline": deadline
    }


# --------------------------------------------------
# GET ALL USER INTERVIEW SESSIONS
# --------------------------------------------------

@router.get("/sessions")
def get_my_interview_sessions(
    current_user=Depends(get_current_user)
):

    records = interviews_collection.find({
        "user_id": str(current_user["_id"])
    }).sort("created_at", -1)

    sessions = []

    for record in records:

        sessions.append({
            "id": str(record["_id"]),

            "role": record.get("role", ""),
            "experience": record.get("experience", ""),
            "difficulty": record.get("difficulty", ""),
            "interview_type": record.get("interview_type", ""),

            "resume_name": record.get("resume_name"),

            "score": record.get("score"),
            "status": record.get("status", "unknown"),

            "total_questions": record.get("total_questions", 5),
            "duration_minutes": record.get("duration_minutes", 60),

            "questions": record.get("questions", []),

            "created_at": record.get("created_at"),
            "deadline": record.get("deadline"),
            "completed_at": record.get("completed_at")
        })

    return {
        "success": True,
        "total": len(sessions),
        "sessions": sessions
    }


# --------------------------------------------------
# GET ONE INTERVIEW SESSION
# Used for interview recovery after refresh
# --------------------------------------------------

@router.get("/sessions/{interview_id}")
def get_interview_session(
    interview_id: str,
    current_user=Depends(get_current_user)
):

    session = get_owned_session(
        interview_id,
        current_user
    )

    ensure_session_not_expired(
        session,
        interview_id,
        current_user
    )

    deadline = session.get("deadline")

    if deadline and deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)

    return {
        "success": True,
        "session": {
            "id": str(session["_id"]),

            "role": session.get("role", ""),
            "experience": session.get("experience", ""),
            "difficulty": session.get("difficulty", ""),
            "interview_type": session.get("interview_type", ""),

            "resume_name": session.get("resume_name"),

            "total_questions": session.get("total_questions", 5),
            "duration_minutes": session.get("duration_minutes", 60),

            "questions": session.get("questions", []),

            "score": session.get("score"),
            "status": session.get("status", "unknown"),

            "created_at": session.get("created_at"),
            "deadline": deadline,
            "completed_at": session.get("completed_at")
        }
    }


# --------------------------------------------------
# SUBMIT INTERVIEW ANSWER
# --------------------------------------------------

@router.post("/sessions/{interview_id}/answer")
def submit_interview_answer(
    interview_id: str,
    data: InterviewAnswerSubmit,
    current_user=Depends(get_current_user)
):

    session = get_owned_session(
        interview_id,
        current_user
    )

    ensure_session_not_expired(
        session,
        interview_id,
        current_user
    )

    if session.get("status") == "completed":
        raise HTTPException(
            status_code=409,
            detail="This interview has already been completed."
        )

    questions = session.get("questions", [])

    if not questions:
        raise HTTPException(
            status_code=400,
            detail="No interview question found."
        )

    question_index = len(questions) - 1
    current_question = questions[question_index]

    if current_question.get("answer"):
        raise HTTPException(
            status_code=409,
            detail="This question has already been answered. Get the next question."
        )

    try:
        evaluation = evaluate_answer(
            current_question["question"],
            data.answer,
            session["role"]
        )

    except Exception:
        logger.exception("Interview answer evaluation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to evaluate answer. Check backend logs."
        )

    question_score = extract_score(evaluation)

    scores = []

    for item in questions:

        if item.get("evaluation"):

            old_score = extract_score(item["evaluation"])

            if old_score is not None:
                scores.append(old_score)

    if question_score is not None:
        scores.append(question_score)

    average_score = (
        round(sum(scores) / len(scores), 1)
        if scores else None
    )

    total_questions = session.get(
        "total_questions",
        TOTAL_INTERVIEW_QUESTIONS
    )

    answered_count = sum(
        1 for item in questions if item.get("answer")
    ) + 1

    is_completed = answered_count >= total_questions

    completed_at = (
        datetime.now(timezone.utc)
        if is_completed else None
    )

    update_fields = {
        f"questions.{question_index}.answer": data.answer,
        f"questions.{question_index}.evaluation": evaluation,

        "score": average_score,

        "status": "completed" if is_completed else "in_progress",
        "completed_at": completed_at
    }

    interviews_collection.update_one(
        {
            "_id": ObjectId(interview_id),
            "user_id": str(current_user["_id"])
        },
        {
            "$set": update_fields
        }
    )

    return {
        "success": True,
        "message": "Answer evaluated and saved.",

        "evaluation": evaluation,
        "question_score": question_score,
        "score": average_score,

        "question_index": question_index + 1,
        "answered_count": answered_count,
        "total_questions": total_questions,

        "is_completed": is_completed,
        "status": "completed" if is_completed else "in_progress"
    }


# --------------------------------------------------
# GENERATE NEXT INTERVIEW QUESTION
# --------------------------------------------------

@router.post("/sessions/{interview_id}/next-question")
def get_next_interview_question(
    interview_id: str,
    current_user=Depends(get_current_user)
):

    session = get_owned_session(
        interview_id,
        current_user
    )

    ensure_session_not_expired(
        session,
        interview_id,
        current_user
    )

    if session.get("status") == "completed":
        raise HTTPException(
            status_code=409,
            detail="This interview has already been completed."
        )

    questions = session.get("questions", [])

    total_questions = session.get(
        "total_questions",
        TOTAL_INTERVIEW_QUESTIONS
    )

    if not questions or not questions[-1].get("answer"):
        raise HTTPException(
            status_code=400,
            detail="Please submit your current answer before continuing."
        )

    if len(questions) >= total_questions:
        raise HTTPException(
            status_code=409,
            detail="All interview questions have been completed."
        )

    previous_questions = [
        item["question"] for item in questions
    ]

    try:
        question = generate_question(
            session["role"],
            session["difficulty"],
            previous_questions
        )

    except Exception:
        logger.exception("Next interview question generation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate the next question. Check backend logs."
        )

    interviews_collection.update_one(
        {
            "_id": ObjectId(interview_id),
            "user_id": str(current_user["_id"])
        },
        {
            "$push": {
                "questions": {
                    "question": question,
                    "answer": None,
                    "evaluation": None
                }
            }
        }
    )

    return {
        "success": True,
        "question": question,
        "question_index": len(questions) + 1,
        "total_questions": total_questions
    }


# --------------------------------------------------
# GENERATE FINAL INTERVIEW REPORT
# --------------------------------------------------

@router.get("/sessions/{interview_id}/report")
def get_final_interview_report(
    interview_id: str,
    current_user=Depends(get_current_user)
):
    session = get_owned_session(interview_id, current_user)

    if session.get("status") != "completed":
        raise HTTPException(
            status_code=409,
            detail="Complete your interview before generating the final report."
        )

    # Return an already generated report if available.
    saved_report = session.get("final_report")

    if saved_report:
        return {
            "success": True,
            "report": saved_report
        }

    questions = session.get("questions", [])

    answered_questions = []

    for index, item in enumerate(questions, start=1):
        if not item.get("answer") or not item.get("evaluation"):
            continue

        answered_questions.append({
            "question_number": index,
            "question": item.get("question", ""),
            "answer": item.get("answer", ""),
            "evaluation": item.get("evaluation", ""),
            "score": extract_score(item.get("evaluation"))
        })

    if not answered_questions:
        raise HTTPException(
            status_code=400,
            detail="No evaluated answers found for this interview."
        )

    # Calculate the average from actual available question scores.
    available_scores = [
        item["score"]
        for item in answered_questions
        if item["score"] is not None
    ]

    overall_score = (
        round(sum(available_scores) / len(available_scores), 1)
        if available_scores else None
    )

    try:
        ai_analysis = generate_final_report(
            role=session.get("role", ""),
            experience=session.get("experience", ""),
            difficulty=session.get("difficulty", ""),
            interview_type=session.get("interview_type", ""),
            questions=answered_questions
        )

    except Exception:
        logger.exception("Final interview report generation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate the final report. Check backend logs."
        )

    report = {
        "interview_id": interview_id,
        "candidate_name": session.get("candidate_name", ""),
        "role": session.get("role", ""),
        "experience": session.get("experience", ""),
        "difficulty": session.get("difficulty", ""),
        "interview_type": session.get("interview_type", ""),
        "overall_score": overall_score,
        "score_out_of": 10,
        "answered_questions": len(answered_questions),
        "total_questions": session.get("total_questions", 5),
        "question_analysis": answered_questions,
        "overall_summary": ai_analysis["overall_summary"],
        "technical_analysis": ai_analysis["technical_analysis"],
        "communication_analysis": ai_analysis["communication_analysis"],
        "strengths": ai_analysis["strengths"],
        "weaknesses": ai_analysis["weaknesses"],
        "recommendations": ai_analysis["recommendations"],
        "created_at": datetime.now(timezone.utc)
    }

    # Save the report so it does not need to be regenerated.
    interviews_collection.update_one(
        {
            "_id": ObjectId(interview_id),
            "user_id": str(current_user["_id"])
        },
        {
            "$set": {
                "final_report": report
            }
        }
    )

    return {
        "success": True,
        "report": report
    }
