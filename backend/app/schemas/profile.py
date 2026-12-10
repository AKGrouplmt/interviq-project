
from pydantic import BaseModel, Field
from typing import Optional


class EducationItem(BaseModel):
    qualification: str = ""
    institution: str = ""
    graduation_year: str = ""
    grade: str = ""


class ExperienceItem(BaseModel):
    job_title: str = ""
    company: str = ""
    duration: str = ""
    description: str = ""


class ProfileUpdateRequest(BaseModel):
    phone: str = Field(default="", max_length=20)
    location: str = Field(default="", max_length=150)
    headline: str = Field(default="", max_length=200)
    summary: str = Field(default="", max_length=2000)

    skills: list[str] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    experience: list[ExperienceItem] = Field(default_factory=list)

    linkedin_url: str = Field(default="", max_length=300)
    github_url: str = Field(default="", max_length=300)
    portfolio_url: str = Field(default="", max_length=300)
