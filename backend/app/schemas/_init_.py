from pydantic import BaseModel, Field


class InterviewRequest(BaseModel):
    role: str = Field(min_length=2, max_length=100)
    difficulty: str
    previous_questions: list[str] = []


class EvaluationRequest(BaseModel):
    role: str
    question: str
    answer: str = Field(min_length=1, max_length=10000)