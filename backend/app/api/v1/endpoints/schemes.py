import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from backend.app.core.database import get_db
from backend.app.models.entities import Scholarship, ScholarshipSource
from backend.app.schemas.models import CompareRequest

router = APIRouter(prefix="/schemes", tags=["Scholarships"])

@router.get("")
@router.get("/")
def list_scholarships(
    q: Optional[str] = Query(None, description="Search keyword for name, provider, or category"),
    level: Optional[str] = Query(None, description="Education level filter"),
    category: Optional[str] = Query(None, description="Category filter"),
    state: Optional[str] = Query(None, description="State domicile filter"),
    gender: Optional[str] = Query(None, description="Gender filter"),
    is_dbt: Optional[bool] = Query(None, description="Direct Benefit Transfer filter"),
    min_marks: Optional[float] = Query(None, description="Minimum marks filter"),
    max_income: Optional[float] = Query(None, description="Maximum income filter"),
    status: Optional[str] = Query(None, description="Verification status filter"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Scholarship)

    if status and status != "All":
        query = query.filter(Scholarship.verification_status == status)

    if q:
        search_filter = or_(
            Scholarship.name.ilike(f"%{q}%"),
            Scholarship.description.ilike(f"%{q}%"),
            Scholarship.ministry.ilike(f"%{q}%"),
            Scholarship.category.ilike(f"%{q}%")
        )
        query = query.filter(search_filter)

    if level and level != "All" and level != "all":
        query = query.filter(or_(Scholarship.level.ilike(f"%{level}%"), Scholarship.levels_json.ilike(f"%{level}%")))

    if category and category != "All" and category != "all":
        query = query.filter(or_(Scholarship.category.ilike(f"%{category}%"), Scholarship.categories_json.ilike(f"%{category}%")))

    if state and state != "All" and state != "all" and state != "All India":
        query = query.filter(or_(Scholarship.state == state, Scholarship.state == "All India", Scholarship.state == "all"))

    if gender and gender != "All" and gender != "all" and gender != "All Genders":
        query = query.filter(or_(Scholarship.gender == gender, Scholarship.gender == "All", Scholarship.gender == "Any"))

    if is_dbt is not None:
        query = query.filter(Scholarship.is_dbt == is_dbt)

    if min_marks is not None:
        query = query.filter(Scholarship.min_marks <= min_marks)

    if max_income is not None:
        query = query.filter(Scholarship.max_income >= max_income)

    total_count = query.count()
    offset = (page - 1) * limit
    results = query.offset(offset).limit(limit).all()

    return {
        "success": True,
        "count": len(results),
        "total": total_count,
        "page": page,
        "limit": limit,
        "data": results,
        "items": results
    }

@router.get("/filter-options")
def get_filter_options(db: Session = Depends(get_db)):
    return {
        "levels": ["All Levels", "School", "Higher Secondary", "Undergraduate", "Postgraduate", "PhD/Doctoral"],
        "categories": ["All Categories", "General", "OBC", "SC", "ST", "EWS", "Minority"],
        "states": ["All India", "National", "Karnataka", "Maharashtra", "Delhi", "Uttar Pradesh", "Tamil Nadu", "Bihar", "Rajasthan", "West Bengal"],
        "genders": ["All Genders", "Any", "Female", "Male", "Transgender"]
    }

@router.post("/compare")
def compare_scholarships(req: CompareRequest, db: Session = Depends(get_db)):
    schemes = db.query(Scholarship).filter(Scholarship.id.in_(req.scheme_ids)).all()
    if len(schemes) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least 2 valid scholarships must be selected for comparison"
        )
    return {
        "success": True,
        "data": {
            "schemes": schemes,
            "attributes": [
                "name", "ministry", "category", "level", "state", "benefit_amount",
                "max_income", "min_marks", "is_dbt", "deadline", "official_url", "guideline_clause_locator"
            ]
        },
        "schemes": schemes
    }

@router.get("/verification-audit")
def get_verification_audit(db: Session = Depends(get_db)):
    schemes = db.query(Scholarship).all()
    total_schemes = len(schemes)
    
    verified_schemes = [s for s in schemes if getattr(s, 'verification_status', '') and getattr(s, 'verification_status', '').startswith('verified')]
    schemes_with_doc_url = [s for s in schemes if (getattr(s, 'primary_source_doc_url', None) or getattr(s, 'official_url', None))]
    schemes_with_clause = [s for s in schemes if getattr(s, 'guideline_clause_locator', None) and getattr(s, 'guideline_clause_locator', None) != "None"]
    
    sources = db.query(ScholarshipSource).all()
    schemes_with_sources = set(src.scheme_id for src in sources)
    
    audit_items = []
    stale_or_incomplete = []
    
    for s in schemes:
        v_status = getattr(s, 'verification_status', 'verified')
        item = {
            "id": s.id,
            "code": s.code,
            "name": s.name,
            "ministry": s.ministry,
            "academic_cycle": getattr(s, 'academic_cycle', 'AY 2025-26'),
            "official_url": s.official_url,
            "primary_source_doc_url": getattr(s, 'primary_source_doc_url', ''),
            "guideline_clause_locator": getattr(s, 'guideline_clause_locator', ''),
            "verified_on": getattr(s, 'verified_on', 'November 2026'),
            "last_source_review": getattr(s, 'last_source_review', '2026-11-22'),
            "verification_status": v_status,
            "has_multi_source_records": s.id in schemes_with_sources,
            "sources_count": sum(1 for src in sources if src.scheme_id == s.id),
            "is_dbt": s.is_dbt
        }
        audit_items.append(item)
        if not v_status.startswith("verified") or not s.official_url or not getattr(s, 'guideline_clause_locator', None):
            stale_or_incomplete.append(item)
            
    return {
        "success": True,
        "audit_timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "summary": {
            "total_schemes": total_schemes,
            "verified_count": len(verified_schemes),
            "verification_rate_pct": round((len(verified_schemes) / total_schemes * 100) if total_schemes else 0, 1),
            "with_official_url_count": len(schemes_with_doc_url),
            "with_clause_locator_count": len(schemes_with_clause),
            "with_multi_source_backup_count": len(schemes_with_sources),
            "unverified_or_incomplete_count": len(stale_or_incomplete),
            "academic_cycles_covered": list(set(getattr(s, 'academic_cycle', 'AY 2025-26') for s in schemes if getattr(s, 'academic_cycle', None)))
        },
        "flagged_schemes": stale_or_incomplete,
        "schemes": audit_items
    }

@router.get("/{scheme_id}")
def get_scholarship_detail(scheme_id: int, db: Session = Depends(get_db)):
    scheme = db.query(Scholarship).filter(Scholarship.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scholarship scheme not found")
    
    sources = db.query(ScholarshipSource).filter(ScholarshipSource.scheme_id == scheme_id).all()
    scheme_dict = {c.name: getattr(scheme, c.name) for c in scheme.__table__.columns}
    scheme_dict["sources"] = sources
    return {
        "success": True,
        "data": scheme_dict,
        **scheme_dict
    }
