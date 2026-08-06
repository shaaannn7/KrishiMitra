"""
AI Assistant API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from pydantic import BaseModel
from typing import Optional, List
import uuid

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.notification import ChatMessage
from app.services import ai_service

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    session_id: str
    language: Optional[str] = "hi"

class ChatResponse(BaseModel):
    session_id: str
    role: str = "assistant"
    content: str
    language: str

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    payload: ChatRequest,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Send a message to the AI Assistant with session memory context.
    """
    user_id = current_user.id
    session_id = payload.session_id
    message = payload.message
    lang = payload.language or "hi"
    
    # 1. Fetch conversation history for this session
    stmt = select(ChatMessage).where(
        and_(ChatMessage.user_id == user_id, ChatMessage.session_id == session_id)
    ).order_by(ChatMessage.created_at.asc())
    
    res = await db.execute(stmt)
    db_history = res.scalars().all()
    
    # Map to standard API message list format for service
    history_list = []
    for msg in db_history:
        history_list.append({"role": msg.role, "content": msg.content})
        
    # Limit to last 10 messages to keep context window clean
    history_list = history_list[-10:]
    
    # 2. Save user message to DB
    user_chat = ChatMessage(
        id=uuid.uuid4(),
        user_id=user_id,
        session_id=session_id,
        role="user",
        content=message,
        language=lang
    )
    db.add(user_chat)
    
    # 3. Call AI assistant service
    response_content = await ai_service.chat_with_assistant(history_list, message, lang)
    
    # 4. Save assistant response to DB
    assistant_chat = ChatMessage(
        id=uuid.uuid4(),
        user_id=user_id,
        session_id=session_id,
        role="assistant",
        content=response_content,
        language=lang
    )
    db.add(assistant_chat)
    
    await db.commit()
    
    return ChatResponse(
        session_id=session_id,
        content=response_content,
        language=lang
    )

@router.post("/voice", response_model=ChatResponse)
async def voice_endpoint(
    current_user: CurrentUser,
    db: DBSession,
    session_id: str = Form(...),
    language: str = Form("hi"),
    file: UploadFile = File(...)
):
    """
    Receive farm audio queries, transcribe voice content (mock), and respond.
    """
    # 1. Mock voice transcription
    # We will simulate that the user asked an organic pest control query based on language choice
    transcribed_query = "टमाटर में झुलसा रोग नियंत्रण कैसे करें?" if language == "hi" else "How to control early blight in tomatoes organically?"
    
    # 2. Use same logic as standard chat to execute response
    # Fetch history
    stmt = select(ChatMessage).where(
        and_(ChatMessage.user_id == current_user.id, ChatMessage.session_id == session_id)
    ).order_by(ChatMessage.created_at.asc())
    res = await db.execute(stmt)
    db_history = res.scalars().all()
    
    history_list = [{"role": msg.role, "content": msg.content} for msg in db_history][-10:]
    
    # Save user message (the transcribed speech)
    user_chat = ChatMessage(
        id=uuid.uuid4(),
        user_id=current_user.id,
        session_id=session_id,
        role="user",
        content=transcribed_query,
        language=language
    )
    db.add(user_chat)
    
    # Generate assistant reply
    response_content = await ai_service.chat_with_assistant(history_list, transcribed_query, language)
    
    # Save assistant response
    assistant_chat = ChatMessage(
        id=uuid.uuid4(),
        user_id=current_user.id,
        session_id=session_id,
        role="assistant",
        content=response_content,
        language=language
    )
    db.add(assistant_chat)
    await db.commit()
    
    # Prepend a mock indicator showing voice was processed
    enhanced_content = f"🎙️ [Voice Transcribed: '{transcribed_query}']\n\n{response_content}"
    
    return ChatResponse(
        session_id=session_id,
        content=enhanced_content,
        language=language
    )

@router.get("/history/{session_id}")
async def get_chat_history(
    session_id: str,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Get chat history for a specific session.
    """
    stmt = select(ChatMessage).where(
        and_(ChatMessage.user_id == current_user.id, ChatMessage.session_id == session_id)
    ).order_by(ChatMessage.created_at.asc())
    
    res = await db.execute(stmt)
    messages = res.scalars().all()
    
    return [
        {
            "id": str(msg.id),
            "sender": "user" if msg.role == "user" else "ai",
            "text": msg.content,
            "timestamp": msg.created_at.strftime("%I:%M %p") if msg.created_at else "Just now"
        } for msg in messages
    ]

