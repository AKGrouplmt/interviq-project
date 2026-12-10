
from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.database.connection import users_collection
from app.routes.auth import get_current_user
from app.schemas.profile import ProfileUpdateRequest


router = APIRouter(
    prefix="/api/profile",
    tags=["User Profile"]
)


def calculate_profile_completion(profile):

    return bool(
        profile.get("phone", "").strip()
        and profile.get("location", "").strip()
        and profile.get("skills")
        and profile.get("education")
    )


@router.get("/")
def get_profile(current_user=Depends(get_current_user)):

    profile = current_user.get("profile", {})

    return {
        "success": True,
        "profile": {
            "name": current_user.get("name", ""),
            "email": current_user.get("email", ""),
            **profile
        },
        "profile_completed": current_user.get(
            "profile_completed", False
        )
    }


@router.put("/")
def update_profile(
    data: ProfileUpdateRequest,
    current_user=Depends(get_current_user)
):

    profile_data = data.dict()

    # Remove empty skills
    profile_data["skills"] = [
        skill.strip()
        for skill in profile_data["skills"]
        if skill.strip()
    ]

    # Convert nested models into dictionaries
    profile_data["education"] = [
        item.dict() for item in data.education
    ]

    profile_data["experience"] = [
        item.dict() for item in data.experience
    ]

    profile_completed = calculate_profile_completion(
        profile_data
    )

    users_collection.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "profile": profile_data,
                "profile_completed": profile_completed,
                "profile_updated_at": datetime.now(timezone.utc)
            }
        }
    )

    return {
        "success": True,
        "message": "Profile updated successfully.",
        "profile_completed": profile_completed,
        "profile": profile_data
    }
