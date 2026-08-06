"""
Document Pydantic Schemas
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

from app.models.notification import DocumentTypeEnum

class DocumentCreate(BaseModel):
    document_type: DocumentTypeEnum
    notes: Optional[str] = None
    is_encrypted: bool = True

class DocumentResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    document_type: DocumentTypeEnum
    file_url: str
    file_name: str
    file_size_bytes: Optional[int] = None
    mime_type: Optional[str] = None
    notes: Optional[str] = None
    is_encrypted: bool
    uploaded_at: datetime

    class Config:
        from_attributes = True

class DocumentUploadResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    document_type: DocumentTypeEnum
    file_url: str
    file_name: str
    file_size_bytes: Optional[int] = None
    mime_type: Optional[str] = None
    uploaded_at: datetime

    class Config:
        from_attributes = True
