"""
Community Forum API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, delete, update
from typing import Optional, List
import uuid

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.community import CommunityQuestion, CommunityAnswer, CommunityTag, question_tags
from app.models.user import User
from app.schemas.community import (
    QuestionResponse, QuestionCreate, QuestionUpdate,
    AnswerResponse, AnswerCreate, TagResponse
)

router = APIRouter()

def _slugify(text: str) -> str:
    """Helper to convert a tag name into a URL slug."""
    import re
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    return text.strip("-")

async def _get_or_create_tags(db: AsyncSession, tag_names: List[str]) -> List[CommunityTag]:
    """Helper to resolve tags, creating new ones if they don't exist yet."""
    out_tags = []
    for name in tag_names:
        name_clean = name.strip()
        if not name_clean:
            continue
        slug = _slugify(name_clean)
        
        stmt = select(CommunityTag).where(CommunityTag.slug == slug)
        res = await db.execute(stmt)
        tag = res.scalar_one_or_none()
        
        if not tag:
            tag = CommunityTag(
                id=uuid.uuid4(),
                name=name_clean,
                slug=slug,
                count=1
            )
            db.add(tag)
        else:
            tag.count += 1
            
        out_tags.append(tag)
    await db.commit()
    return out_tags

@router.get("/questions", response_model=List[QuestionResponse])
async def list_questions(
    db: DBSession,
    crop_context: Optional[str] = Query(None),
    state_context: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    """
    List all questions with optional filters for crop context, state location, or search query.
    """
    stmt = select(CommunityQuestion)
    filters = []
    
    if crop_context:
        filters.append(CommunityQuestion.crop_context.ilike(f"%{crop_context}%"))
    if state_context:
        filters.append(CommunityQuestion.state_context.ilike(f"%{state_context}%"))
    if search:
        filters.append(
            or_(
                CommunityQuestion.title.ilike(f"%{search}%"),
                CommunityQuestion.body.ilike(f"%{search}%")
            )
        )
        
    if filters:
        stmt = stmt.where(and_(*filters))
        
    stmt = stmt.order_by(CommunityQuestion.is_pinned.desc(), CommunityQuestion.created_at.desc())
    result = await db.execute(stmt)
    questions = result.scalars().all()
    
    # Preload user & tags to satisfy schemas
    for q in questions:
        user_res = await db.execute(select(User).where(User.id == q.user_id))
        q.user = user_res.scalar_one_or_none()
        
        # Load tags
        tag_stmt = select(CommunityTag).join(
            question_tags, CommunityTag.id == question_tags.c.tag_id
        ).where(question_tags.c.question_id == q.id)
        tag_res = await db.execute(tag_stmt)
        q.tags = list(tag_res.scalars().all())
        
        # Load answers
        ans_stmt = select(CommunityAnswer).where(CommunityAnswer.question_id == q.id)
        ans_res = await db.execute(ans_stmt)
        q.answers = list(ans_res.scalars().all())
        for a in q.answers:
            a_user_res = await db.execute(select(User).where(User.id == a.user_id))
            a.user = a_user_res.scalar_one_or_none()
            
    return questions

@router.post("/questions", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
async def create_question(
    payload: QuestionCreate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Publish a new community forum question, with tags and context.
    """
    resolved_tags = []
    if payload.tags:
        resolved_tags = await _get_or_create_tags(db, payload.tags)
        
    question = CommunityQuestion(
        id=uuid.uuid4(),
        user_id=current_user.id,
        title=payload.title,
        body=payload.body,
        language=payload.language,
        crop_context=payload.crop_context,
        state_context=payload.state_context,
        images=payload.images,
        tags=resolved_tags
    )
    
    db.add(question)
    await db.commit()
    await db.refresh(question)
    
    question.user = current_user
    return question

@router.get("/questions/{question_id}", response_model=QuestionResponse)
async def get_question_details(question_id: uuid.UUID, db: DBSession):
    """
    Fetch a single question with all answers and author profiles.
    """
    stmt = select(CommunityQuestion).where(CommunityQuestion.id == question_id)
    result = await db.execute(stmt)
    q = result.scalar_one_or_none()
    
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
        
    # Increment views
    q.views += 1
    await db.commit()
    
    # Preload properties
    user_res = await db.execute(select(User).where(User.id == q.user_id))
    q.user = user_res.scalar_one_or_none()
    
    tag_stmt = select(CommunityTag).join(
        question_tags, CommunityTag.id == question_tags.c.tag_id
    ).where(question_tags.c.question_id == q.id)
    tag_res = await db.execute(tag_stmt)
    q.tags = list(tag_res.scalars().all())
    
    ans_stmt = select(CommunityAnswer).where(
        CommunityAnswer.question_id == q.id
    ).order_by(CommunityAnswer.upvotes.desc())
    ans_res = await db.execute(ans_stmt)
    q.answers = list(ans_res.scalars().all())
    for a in q.answers:
        a_user_res = await db.execute(select(User).where(User.id == a.user_id))
        a.user = a_user_res.scalar_one_or_none()
        
    return q

@router.put("/questions/{question_id}", response_model=QuestionResponse)
async def edit_question(
    question_id: uuid.UUID,
    payload: QuestionUpdate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Modify an existing question (owner only).
    """
    stmt = select(CommunityQuestion).where(
        and_(CommunityQuestion.id == question_id, CommunityQuestion.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    q = result.scalar_one_or_none()
    
    if not q:
        raise HTTPException(status_code=404, detail="Question not found or access denied")
        
    update_data = payload.model_dump(exclude_unset=True)
    
    # Handle tags separately
    if "tags" in update_data:
        tag_names = update_data.pop("tags")
        q.tags = await _get_or_create_tags(db, tag_names) if tag_names else []
        
    for key, val in update_data.items():
        setattr(q, key, val)
        
    await db.commit()
    await db.refresh(q)
    
    # Reload dependencies
    user_res = await db.execute(select(User).where(User.id == q.user_id))
    q.user = user_res.scalar_one_or_none()
    
    return q

@router.delete("/questions/{question_id}", status_code=status.HTTP_200_OK)
async def delete_question(question_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Remove a question from the forum.
    """
    stmt = delete(CommunityQuestion).where(
        and_(CommunityQuestion.id == question_id, CommunityQuestion.user_id == current_user.id)
    )
    result = await db.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Question not found or access denied")
    await db.commit()
    return {"message": "Question deleted successfully"}

# --- ANSWERS ---

@router.post("/questions/{question_id}/answers", response_model=AnswerResponse, status_code=status.HTTP_201_CREATED)
async def create_answer(
    question_id: uuid.UUID,
    payload: AnswerCreate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Publish an answer/response to a question.
    """
    # Verify question exists
    stmt = select(CommunityQuestion).where(CommunityQuestion.id == question_id)
    result = await db.execute(stmt)
    q = result.scalar_one_or_none()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
        
    answer = CommunityAnswer(
        id=uuid.uuid4(),
        question_id=question_id,
        user_id=current_user.id,
        body=payload.body,
        images=payload.images,
        is_expert_answer=current_user.is_admin # Admins count as experts
    )
    
    # Increment answers count
    q.answers_count += 1
    
    db.add(answer)
    await db.commit()
    await db.refresh(answer)
    
    answer.user = current_user
    return answer

@router.post("/questions/{question_id}/upvote")
async def upvote_question(question_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Upvote a forum question.
    """
    stmt = select(CommunityQuestion).where(CommunityQuestion.id == question_id)
    res = await db.execute(stmt)
    q = res.scalar_one_or_none()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
        
    q.upvotes += 1
    await db.commit()
    return {"message": "Question upvoted successfully", "upvotes": q.upvotes}

@router.post("/answers/{answer_id}/upvote")
async def upvote_answer(answer_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Upvote an answer.
    """
    stmt = select(CommunityAnswer).where(CommunityAnswer.id == answer_id)
    res = await db.execute(stmt)
    a = res.scalar_one_or_none()
    if not a:
        raise HTTPException(status_code=404, detail="Answer not found")
        
    a.upvotes += 1
    await db.commit()
    return {"message": "Answer upvoted successfully", "upvotes": a.upvotes}

@router.post("/answers/{answer_id}/accept", response_model=AnswerResponse)
async def accept_answer(answer_id: uuid.UUID, current_user: CurrentUser, db: DBSession):
    """
    Accept an answer (question author only).
    """
    # Find answer and its question
    stmt = select(CommunityAnswer).where(CommunityAnswer.id == answer_id)
    res = await db.execute(stmt)
    a = res.scalar_one_or_none()
    if not a:
        raise HTTPException(status_code=404, detail="Answer not found")
        
    q_stmt = select(CommunityQuestion).where(CommunityQuestion.id == a.question_id)
    q_res = await db.execute(q_stmt)
    q = q_res.scalar_one()
    
    if q.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the question author can accept answers")
        
    # Unaccept all other answers for this question
    await db.execute(
        update(CommunityAnswer)
        .where(CommunityAnswer.question_id == q.id)
        .values(is_accepted=False)
    )
    
    # Accept this answer
    a.is_accepted = True
    q.is_answered = True
    
    await db.commit()
    await db.refresh(a)
    
    user_res = await db.execute(select(User).where(User.id == a.user_id))
    a.user = user_res.scalar_one_or_none()
    return a
