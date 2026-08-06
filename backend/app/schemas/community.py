"""
Community Forum Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

# Forward declaration or direct schema imports
from app.schemas.user import UserResponse

class TagResponse(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    count: int

    class Config:
        from_attributes = True

class AnswerCreate(BaseModel):
    body: str = Field(..., min_length=5)
    images: Optional[List[str]] = Field(default_factory=list)

class AnswerResponse(BaseModel):
    id: uuid.UUID
    question_id: uuid.UUID
    user_id: uuid.UUID
    body: str
    upvotes: int
    is_accepted: bool
    is_expert_answer: bool
    images: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class QuestionCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=500)
    body: str = Field(..., min_length=10)
    language: str = "hi"
    crop_context: Optional[str] = None
    state_context: Optional[str] = None
    images: Optional[List[str]] = Field(default_factory=list)
    tags: Optional[List[str]] = Field(default_factory=list)

class QuestionUpdate(BaseModel):
    title: Optional[str] = None
    body: Optional[str] = None
    crop_context: Optional[str] = None
    state_context: Optional[str] = None
    images: Optional[List[str]] = None
    tags: Optional[List[str]] = None

class QuestionResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    body: str
    language: str
    crop_context: Optional[str] = None
    state_context: Optional[str] = None
    images: Optional[List[str]] = None
    views: int
    upvotes: int
    answers_count: int
    is_answered: bool
    is_pinned: bool
    created_at: datetime
    updated_at: datetime
    user: Optional[UserResponse] = None
    tags: List[TagResponse] = Field(default_factory=list)
    answers: List[AnswerResponse] = Field(default_factory=list)

    class Config:
        from_attributes = True
