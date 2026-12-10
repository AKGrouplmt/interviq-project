
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt import InvalidTokenError

from app.database.connection import users_collection
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)

bearer_scheme = HTTPBearer(auto_error=False)


def serialize_user(user):

    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "is_active": user["is_active"]
    }


@router.post("/register")
def register(data: RegisterRequest):

    email = str(data.email).lower()

    existing_user = users_collection.find_one({
        "email": email
    })

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    user = {
        "name": data.name.strip(),
        "email": email,
        "password": hash_password(data.password),
        "role": "user",
        "is_active": True,
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = users_collection.insert_one(user)
    except Exception as error:
        # Handle a duplicate email even if two requests arrive together.
        from pymongo.errors import DuplicateKeyError

        if isinstance(error, DuplicateKeyError):
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists."
            )
        raise

    user["_id"] = result.inserted_id

    token = create_access_token(
        str(user["_id"]),
        user["role"]
    )

    return {
        "success": True,
        "message": "Registration successful.",
        "access_token": token,
        "token_type": "bearer",
        "user": serialize_user(user)
    }


@router.post("/login")
def login(data: LoginRequest):

    email = str(data.email).lower()

    user = users_collection.find_one({
        "email": email
    })

    if not user or not verify_password(
        data.password,
        user["password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=403,
            detail="Your account has been deactivated."
        )

    token = create_access_token(
        str(user["_id"]),
        user["role"]
    )

    return {
        "success": True,
        "message": "Login successful.",
        "access_token": token,
        "token_type": "bearer",
        "user": serialize_user(user)
    }


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    try:
        payload = decode_access_token(credentials.credentials)

        user_id = payload.get("sub")

        if not user_id or not ObjectId.is_valid(user_id):
            raise InvalidTokenError("Invalid user ID")

    except InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token."
        )

    user = users_collection.find_one({
        "_id": ObjectId(user_id)
    })

    if not user or not user.get("is_active", True):
        raise HTTPException(
            status_code=401,
            detail="User account not found or inactive."
        )

    return user


def require_admin(
    current_user=Depends(get_current_user)
):

    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required."
        )

    return current_user


@router.get("/me")
def get_profile(current_user=Depends(get_current_user)):

    return {
        "success": True,
        "user": serialize_user(current_user)
    }
