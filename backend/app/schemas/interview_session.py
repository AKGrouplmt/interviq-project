
from typing import Literal, Optional

from pydantic import BaseModel, Field


class InterviewSessionCreate(BaseModel):
    role: str = Field(min_length=2, max_length=100)
    experience: str = Field(min_length=1, max_length=50)
    difficulty: Literal["Easy", "Medium", "Hard"]
    interview_type: Literal["Technical", "HR", "Mixed"]

    question: str = Field(min_length=1, max_length=5000)
    question_count: Literal[5, 10, 15] = 5
    duration_minutes: Literal[60, 90, 120] = 60

    resume_name: Optional[str] = Field(
        default=None,
        max_length=255
    )


class InterviewAnswerSubmit(BaseModel):
    answer: str = Field(min_length=1, max_length=10000)
