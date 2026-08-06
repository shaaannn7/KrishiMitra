"""
Document Vault API Router
"""
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, delete
from typing import Optional, List
import uuid
import os
import shutil

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.notification import Document, DocumentTypeEnum
from app.schemas.document import DocumentResponse, DocumentUploadResponse

router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "static" / "documents"

@router.get("/", response_model=List[DocumentResponse])
async def list_documents(current_user: CurrentUser, db: DBSession):
    """
    List all uploaded documents in the farmer's secure vault (Aadhaar, Soil Cards, etc.).
    """
    stmt = select(Document).where(Document.user_id == current_user.id).order_by(Document.uploaded_at.desc())
    res = await db.execute(stmt)
    return list(res.scalars().all())

@router.post("/", response_model=DocumentUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    current_user: CurrentUser,
    db: DBSession,
    document_type: DocumentTypeEnum = Form(...),
    notes: Optional[str] = Form(None),
    is_encrypted: bool = Form(True),
    file: UploadFile = File(...)
):
    """
    Upload a document into the secure vault. Saves file locally and creates metadata.
    """
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename or "")[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save the file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save document file: {str(e)}"
        )
        
    file_size = os.path.getsize(file_path)
    file_url = f"/static/documents/{unique_filename}"
    
    document = Document(
        id=uuid.uuid4(),
        user_id=current_user.id,
        document_type=document_type.value,
        file_url=file_url,
        file_name=file.filename,
        file_size_bytes=file_size,
        mime_type=file.content_type,
        notes=notes,
        is_encrypted=is_encrypted
    )
    
    db.add(document)
    await db.commit()
    await db.refresh(document)
    
    return document

@router.get("/{document_id}")
async def download_document(
    document_id: uuid.UUID,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Retrieve and download an uploaded file from the vault.
    """
    stmt = select(Document).where(
        and_(Document.id == document_id, Document.user_id == current_user.id)
    )
    res = await db.execute(stmt)
    doc = res.scalar_one_or_none()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    # Extract local file name from file_url
    filename = os.path.basename(doc.file_url)
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Physical document file missing on server")
        
    return FileResponse(
        path=file_path,
        filename=doc.file_name,
        media_type=doc.mime_type
    )

@router.delete("/{document_id}", status_code=status.HTTP_200_OK)
async def delete_document(
    document_id: uuid.UUID,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Delete a document and remove its physical file from vault storage.
    """
    stmt = select(Document).where(
        and_(Document.id == document_id, Document.user_id == current_user.id)
    )
    res = await db.execute(stmt)
    doc = res.scalar_one_or_none()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    # Delete metadata
    await db.delete(doc)
    await db.commit()
    
    # Try deleting physical file
    filename = os.path.basename(doc.file_url)
    file_path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception as e:
            # Log error but don't fail response
            pass
            
    return {"message": "Document deleted successfully"}
