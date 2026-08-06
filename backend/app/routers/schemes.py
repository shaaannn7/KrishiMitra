"""
Government Schemes API Router
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from typing import Optional, List, Dict, Any
import uuid
from datetime import datetime

from app.database import get_db
from app.core.dependencies import DBSession, CurrentUser
from app.models.scheme import GovernmentScheme, UserSchemeApplication, SchemeCategoryEnum
from app.schemas.scheme import (
    GovernmentSchemeResponse, SchemeEligibilityCheck,
    UserSchemeApplicationCreate, UserSchemeApplicationResponse
)

router = APIRouter()

MOCK_SCHEMES = [
    {
        "name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "hindi_name": "प्रधानमंत्री किसान सम्मान निधि",
        "description": "An initiative by the Government of India that provides up to ₹6,000 per year in three equal installments as minimum income support to all small and marginal farmers.",
        "benefits": "₹6,000 per year paid in three equal installments of ₹2,000 directly into the bank accounts of farmers.",
        "application_process": "Register online at pmkisan.gov.in portal or via local Common Service Centres (CSCs). Required documents: Aadhaar card, bank account, landholding document.",
        "eligibility_criteria": {
            "max_farm_size_acres": 5.0,
            "min_farm_size_acres": 0.0,
            "allowed_states": [], # Empty means all states (central)
            "excluded_categories": ["Institutional land holders", "Income tax payers"]
        },
        "required_documents": ["Aadhaar Card", "Land Possession Certificate / Land Records", "Bank Passbook"],
        "official_url": "https://pmkisan.gov.in/",
        "ministry": "Ministry of Agriculture and Farmers Welfare",
        "state": None, # Central
        "category": SchemeCategoryEnum.subsidy,
        "benefit_amount": "₹6,000 / year"
    },
    {
        "name": "PM Kisan Urja Suraksha evam Utthaan Mahabhiyan (PM-KUSUM)",
        "hindi_name": "पीएम-कुसुम योजना",
        "description": "Scheme to provide solar water pumps and set up solar power plants on barren lands to increase farmer income and promote green energy.",
        "benefits": "Up to 60% subsidy on solar water pump installation for irrigation purposes.",
        "application_process": "Apply via state-specific solar agency portals or regional agricultural departments.",
        "eligibility_criteria": {
            "max_farm_size_acres": 15.0,
            "min_farm_size_acres": 1.0,
            "allowed_states": [],
            "excluded_categories": []
        },
        "required_documents": ["Aadhaar Card", "Land Records", "Irrigation Declaration", "Bank Account Details"],
        "official_url": "https://mnre.gov.in/pm-kusum-scheme/",
        "ministry": "Ministry of New and Renewable Energy",
        "state": None,
        "category": SchemeCategoryEnum.equipment,
        "benefit_amount": "60% Solar Pump Subsidy"
    },
    {
        "name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
        "hindi_name": "प्रधानमंत्री फसल बीमा योजना",
        "description": "Government-sponsored crop insurance scheme that integrates multiple stakeholders to protect farmers from natural disasters.",
        "benefits": "Comprehensive insurance coverage against crop failure due to drought, pests, floods, landslides, and storms, with low premium rates (1.5% to 5%).",
        "application_process": "Enroll through bank accounts linked with Kisan Credit Card (KCC) or register online on PMFBY portal.",
        "eligibility_criteria": {
            "max_farm_size_acres": 100.0,
            "min_farm_size_acres": 0.0,
            "allowed_states": [],
            "excluded_categories": []
        },
        "required_documents": ["Aadhaar Card", "Kisan Credit Card / Bank Passbook", "Sowing Certificate", "Land Rent Agreement (if tenant)"],
        "official_url": "https://pmfby.gov.in/",
        "ministry": "Ministry of Agriculture and Farmers Welfare",
        "state": None,
        "category": SchemeCategoryEnum.insurance,
        "benefit_amount": "Varies by crop damage percentage"
    }
]

async def seed_schemes_if_empty(db: AsyncSession) -> None:
    try:
        check_stmt = select(func.count()).select_from(GovernmentScheme)
        res = await db.execute(check_stmt)
        count = res.scalar()
        if count and count > 0:
            return
            
        logger.info("Seeding default government schemes database...")
        new_schemes = []
        for mock in MOCK_SCHEMES:
            new_schemes.append(
                GovernmentScheme(
                    id=uuid.uuid4(),
                    name=mock["name"],
                    hindi_name=mock["hindi_name"],
                    description=mock["description"],
                    benefits=mock["benefits"],
                    application_process=mock["application_process"],
                    eligibility_criteria=mock["eligibility_criteria"],
                    required_documents=mock["required_documents"],
                    official_url=mock["official_url"],
                    ministry=mock["ministry"],
                    state=mock["state"],
                    category=mock["category"],
                    benefit_amount=mock["benefit_amount"],
                    is_active=True
                )
            )
        db.add_all(new_schemes)
        await db.commit()
    except Exception as e:
        logger.error(f"Error seeding schemes: {e}")
        await db.rollback()

from loguru import logger

@router.get("/list", response_model=List[GovernmentSchemeResponse])
async def list_schemes(
    db: DBSession,
    category: Optional[SchemeCategoryEnum] = Query(None),
    state: Optional[str] = Query(None)
):
    """
    List all active government schemes. Filter by category or state (central if state is empty).
    """
    await seed_schemes_if_empty(db)
    
    stmt = select(GovernmentScheme).where(GovernmentScheme.is_active == True)
    filters = []
    
    if category:
        filters.append(GovernmentScheme.category == category)
    if state:
        # Match central schemes (state is null) OR state-specific schemes
        filters.append(
            (GovernmentScheme.state == None) | (GovernmentScheme.state.ilike(f"%{state}%"))
        )
        
    if filters:
        stmt = stmt.where(and_(*filters))
        
    result = await db.execute(stmt)
    return list(result.scalars().all())

@router.get("/categories", response_model=List[str])
async def get_scheme_categories():
    """
    Get all government scheme category options.
    """
    return [category.value for category in SchemeCategoryEnum]

@router.post("/check-eligibility", response_model=List[GovernmentSchemeResponse])
async def check_scheme_eligibility(
    payload: SchemeEligibilityCheck,
    db: DBSession
):
    """
    Process farmer demographics and farm dimensions to match eligible welfare schemes.
    """
    await seed_schemes_if_empty(db)
    
    stmt = select(GovernmentScheme).where(GovernmentScheme.is_active == True)
    result = await db.execute(stmt)
    all_schemes = result.scalars().all()
    
    eligible = []
    farm_size = payload.farm_size_acres
    state = payload.state
    
    for s in all_schemes:
        criteria = s.eligibility_criteria or {}
        
        # Check 1: State restriction
        allowed_states = criteria.get("allowed_states", [])
        if allowed_states and state:
            if state.strip().lower() not in [x.lower() for x in allowed_states]:
                continue
                
        # Check 2: Farm size limits
        max_size = criteria.get("max_farm_size_acres")
        min_size = criteria.get("min_farm_size_acres")
        
        if farm_size is not None:
            if max_size is not None and farm_size > max_size:
                continue
            if min_size is not None and farm_size < min_size:
                continue
                
        eligible.append(s)
        
    return eligible

@router.get("/my-applications", response_model=List[UserSchemeApplicationResponse])
async def get_my_scheme_applications(current_user: CurrentUser, db: DBSession):
    """
    List government schemes that the farmer is interested in or has applied to.
    """
    stmt = select(UserSchemeApplication).where(
        UserSchemeApplication.user_id == current_user.id
    ).order_by(UserSchemeApplication.created_at.desc())
    
    result = await db.execute(stmt)
    apps = result.scalars().all()
    
    # Pre-load scheme objects
    out = []
    for app in apps:
        scheme_stmt = select(GovernmentScheme).where(GovernmentScheme.id == app.scheme_id)
        scheme_res = await db.execute(scheme_stmt)
        app.scheme = scheme_res.scalar_one_or_none()
        out.append(app)
        
    return out

@router.post("/apply", response_model=UserSchemeApplicationResponse, status_code=status.HTTP_201_CREATED)
async def mark_interest_or_apply(
    payload: UserSchemeApplicationCreate,
    current_user: CurrentUser,
    db: DBSession
):
    """
    Record that a farmer has applied or marked interest in a government scheme.
    """
    # Verify scheme exists
    scheme_stmt = select(GovernmentScheme).where(
        and_(GovernmentScheme.id == payload.scheme_id, GovernmentScheme.is_active == True)
    )
    scheme_res = await db.execute(scheme_stmt)
    scheme = scheme_res.scalar_one_or_none()
    
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found or is inactive")
        
    # Check if already applied
    dup_stmt = select(UserSchemeApplication).where(
        and_(
            UserSchemeApplication.user_id == current_user.id,
            UserSchemeApplication.scheme_id == payload.scheme_id
        )
    )
    dup_res = await db.execute(dup_stmt)
    existing_app = dup_res.scalar_one_or_none()
    
    if existing_app:
        # Update existing
        existing_app.status = payload.status
        existing_app.notes = payload.notes
        if payload.status == "applied" and not existing_app.applied_at:
            existing_app.applied_at = datetime.now()
        await db.commit()
        await db.refresh(existing_app)
        existing_app.scheme = scheme
        return existing_app
        
    # Create new record
    app = UserSchemeApplication(
        id=uuid.uuid4(),
        user_id=current_user.id,
        scheme_id=payload.scheme_id,
        status=payload.status,
        notes=payload.notes,
        applied_at=datetime.now() if payload.status == "applied" else None
    )
    db.add(app)
    await db.commit()
    await db.refresh(app)
    
    app.scheme = scheme
    return app

@router.get("/{scheme_id}", response_model=GovernmentSchemeResponse)
async def get_scheme_details(scheme_id: uuid.UUID, db: DBSession):
    """
    Get detailed information about a single government scheme.
    """
    stmt = select(GovernmentScheme).where(GovernmentScheme.id == scheme_id)
    result = await db.execute(stmt)
    scheme = result.scalar_one_or_none()
    if not scheme:
        raise HTTPException(status_code=404, detail="Government scheme not found")
    return scheme
