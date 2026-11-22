from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Scholarship, User
from backend.app.security.auth import get_current_optional_user
from backend.app.services.evaluator import evaluate_scheme

class EvaluationPayload(BaseModel):
    scheme_ids: Optional[List[int]] = None
    profile_override: Optional[Dict[str, Any]] = None
    education_level: Optional[str] = None
    caste_category: Optional[str] = None
    state: Optional[str] = None
    gender: Optional[str] = None
    academic_score: Optional[float] = None
    family_income: Optional[float] = None

router = APIRouter(prefix="/eligibility", tags=["Eligibility Evaluation"])

@router.post("/evaluate")
def evaluate_eligibility(
    req: EvaluationPayload,
    current_user: User = Depends(get_current_optional_user),
    db: Session = Depends(get_db)
):
    profile: Dict[str, Any] = {}
    if current_user and current_user.profile:
        p = current_user.profile
        profile = {
            "gender": p.gender,
            "state": p.state,
            "education_level": p.education_level,
            "academic_score": p.academic_score,
            "family_income": p.family_income,
            "caste_category": p.caste_category
        }

    # Merge profile_override
    if req.profile_override:
        profile.update(req.profile_override)

    # Merge top-level fields if provided
    for field in ["education_level", "caste_category", "state", "gender", "academic_score", "family_income"]:
        val = getattr(req, field, None)
        if val is not None:
            profile[field] = val

    query = db.query(Scholarship).filter(Scholarship.verification_status == "verified")
    if req.scheme_ids and len(req.scheme_ids) > 0:
        query = query.filter(Scholarship.id.in_(req.scheme_ids))

    schemes = query.all()
    results = [evaluate_scheme(scheme, profile) for scheme in schemes]

    # Sort results: PASS first, then UNKNOWN, then FAIL
    order = {"PASS": 0, "UNKNOWN": 1, "FAIL": 2}
    results.sort(key=lambda x: (order.get(x["status"], 3), -x["match_score"]))

    summary = {
        "total_evaluated": len(results),
        "eligible_count": sum(1 for r in results if r["status"] == "PASS"),
        "unknown_count": sum(1 for r in results if r["status"] == "UNKNOWN"),
        "ineligible_count": sum(1 for r in results if r["status"] == "FAIL"),
    }

    return {
        "success": True,
        "summary": summary,
        "results": results,
        "data": results
    }

@router.post("/evaluate-scheme/{scheme_id}")
def evaluate_single_scheme(
    scheme_id: int,
    current_user: User = Depends(get_current_optional_user),
    db: Session = Depends(get_db)
):
    scheme = db.query(Scholarship).filter(Scholarship.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scholarship scheme not found")

    profile: Dict[str, Any] = {}
    if current_user and current_user.profile:
        p = current_user.profile
        profile = {
            "gender": p.gender,
            "state": p.state,
            "education_level": p.education_level,
            "academic_score": p.academic_score,
            "family_income": p.family_income,
            "caste_category": p.caste_category
        }

    return evaluate_scheme(scheme, profile)
