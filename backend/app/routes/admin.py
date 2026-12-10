
from datetime import datetime, timezone


from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Body

from app.database.connection import (
    users_collection,
    interviews_collection
)
from app.routes.auth import require_admin, serialize_user


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)



@router.get("/dashboard")
def admin_dashboard(admin=Depends(require_admin)):

    total_users = users_collection.count_documents({
        "role": "user"
    })

    total_admins = users_collection.count_documents({
        "role": "admin"
    })

    total_interviews = interviews_collection.count_documents({})

    completed = interviews_collection.count_documents({
        "status": "completed"
    })

    in_progress = interviews_collection.count_documents({
        "status": "in_progress"
    })

    # Calculate average from interviews that have a numeric score.
    scored_interviews = list(
        interviews_collection.find(
            {"score": {"$type": "number"}},
            {"score": 1}
        )
    )

    scores = [item["score"] for item in scored_interviews]

    average_score = (
        round(sum(scores) / len(scores), 1)
        if scores else None
    )

    # Get the five most recent interviews.
    recent_records = interviews_collection.find(
        {},
        {
            "candidate_name": 1,
            "candidate_email": 1,
            "role": 1,
            "status": 1,
            "score": 1,
            "created_at": 1
        }
    ).sort("created_at", -1).limit(5)

    recent_interviews = []

    for record in recent_records:
        recent_interviews.append({
            "id": str(record["_id"]),
            "candidate_name": record.get("candidate_name", "Unknown"),
            "candidate_email": record.get("candidate_email", ""),
            "role": record.get("role", ""),
            "status": record.get("status", "unknown"),
            "score": record.get("score"),
            "created_at": record.get("created_at")
        })

    return {
        "success": True,
        "statistics": {
            "total_users": total_users,
            "total_admins": total_admins,
            "total_interviews": total_interviews,
            "completed_interviews": completed,
            "in_progress_interviews": in_progress,
            "average_score": average_score
        },
        "recent_interviews": recent_interviews
    }


    return {
        "success": True,
        "statistics": {
            "total_users": users_collection.count_documents({
                "role": "user"
            }),
            "total_admins": users_collection.count_documents({
                "role": "admin"
            }),
            "total_interviews": interviews_collection.count_documents({})
        }
    }


@router.get("/users")
def get_all_users(admin=Depends(require_admin)):

    users = users_collection.find(
        {},
        {"password": 0}
    ).sort("created_at", -1)

    return {
        "success": True,
        "users": [
            serialize_user(user)
            for user in users
        ]
    }


@router.patch("/users/{user_id}/status")
def update_user_status(
    user_id: str,
    is_active: bool = Body(..., embed=True),
    admin=Depends(require_admin)
):

    if not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid user ID."
        )

    target_user = users_collection.find_one({
        "_id": ObjectId(user_id)
    })

    if not target_user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    # Admin accounts cannot be changed through this endpoint.
    if target_user.get("role") != "user":
        raise HTTPException(
            status_code=403,
            detail="You cannot change an administrator account here."
        )

    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {
            "$set": {
                "is_active": is_active,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    updated_user = users_collection.find_one({
        "_id": ObjectId(user_id)
    })

    return {
        "success": True,
        "message": (
            "User activated successfully."
            if is_active
            else "User deactivated successfully."
        ),
        "user": serialize_user(updated_user)
    }

@router.get("/interviews")
def get_all_interviews(admin=Depends(require_admin)):

    records = interviews_collection.find(
        {}
    ).sort("created_at", -1)

    interviews = []

    for record in records:
        interviews.append({
            "id": str(record["_id"]),
            "user_id": record.get("user_id"),
            "candidate_name": record.get("candidate_name", "Unknown"),
            "candidate_email": record.get("candidate_email", ""),
            "role": record.get("role", ""),
            "experience": record.get("experience", ""),
            "difficulty": record.get("difficulty", ""),
            "interview_type": record.get("interview_type", ""),
            "score": record.get("score"),
            "status": record.get("status", "unknown"),
            "questions": record.get("questions", []),
            "created_at": record.get("created_at"),
            "completed_at": record.get("completed_at")
        })

    return {
        "success": True,
        "total": len(interviews),
        "interviews": interviews
    }

