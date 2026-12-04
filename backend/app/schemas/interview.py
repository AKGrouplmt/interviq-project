
from pydantic import BaseModel, Field
from typing import Literal


class InterviewRequest(BaseModel):
    role: str = Field(min_length=2, max_length=100)
    difficulty: Literal["Easy", "Medium", "Hard"]
    previous_questions: list[str] = Field(default_factory=list)


class EvaluationRequest(BaseModel):
    role: str = Field(min_length=2, max_length=100)
    question: str
    answer: str = Field(min_length=1, max_length=10000)
