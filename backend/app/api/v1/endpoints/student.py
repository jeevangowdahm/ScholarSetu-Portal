from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import User, StudentProfile, SavedScholarship, ScholarshipApplication, VaultDocument, Scholarship
from backend.app.security.auth import get_current_user
from backend.app.schemas.models import ProfileUpdateRequest
from backend.app.services.evaluator import evaluate_scheme

router = APIRouter(prefix="/student", tags=["Student Workspace"])

@router.get("/profile")
def get_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return {
        "success": True,
        "profile": user.profile
    }

@router.put("/profile")
def update_profile(req: ProfileUpdateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = user.profile
    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)

    for field, val in req.model_dump(exclude_unset=True).items():
        setattr(profile, field, val)

    db.commit()
    db.refresh(profile)
    return {
        "success": True,
        "message": "Profile updated successfully",
        "profile": profile
    }

@router.get("/dashboard")
def get_dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    saved_count = db.query(SavedScholarship).filter(SavedScholarship.user_id == user.id).count()
    app_count = db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user.id).count()
    doc_count = db.query(VaultDocument).filter(VaultDocument.user_id == user.id).count()

    # Calculate match count based on student profile
    profile_dict = {}
    if user.profile:
        profile_dict = {
            "gender": user.profile.gender,
            "state": user.profile.state,
            "education_level": user.profile.education_level,
            "academic_score": user.profile.academic_score,
            "family_income": user.profile.family_income,
            "caste_category": user.profile.caste_category
        }

    all_schemes = db.query(Scholarship).filter(Scholarship.verification_status == "verified").all()
    evaluations = [evaluate_scheme(s, profile_dict) for s in all_schemes]

    eligible_schemes = [e for e in evaluations if e["status"] == "PASS"]
    potential_matches = [e for e in evaluations if e["status"] == "UNKNOWN"]

    upcoming_deadlines = db.query(Scholarship).filter(
        Scholarship.verification_status == "verified"
    ).limit(4).all()

    recent_applications = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.user_id == user.id
    ).order_by(ScholarshipApplication.updated_at.desc()).limit(5).all()

    # Profile completion percentage calculation
    fields = [
        user.profile.dob if user.profile else None,
        user.profile.gender if user.profile else None,
        user.profile.state if user.profile else None,
        user.profile.education_level if user.profile else None,
        user.profile.academic_score if user.profile else None,
        user.profile.family_income if user.profile else None,
        user.profile.caste_category if user.profile else None
    ]
    completed_fields = sum(1 for f in fields if f is not None)
    profile_completion_pct = int((completed_fields / len(fields)) * 100)

    return {
        "success": True,
        "metrics": {
            "eligible_count": len(eligible_schemes),
            "potential_count": len(potential_matches),
            "saved_count": saved_count,
            "application_count": app_count,
            "vault_count": doc_count,
            "profile_completion_pct": profile_completion_pct
        },
        "recommendations": eligible_schemes[:4],
        "upcoming_deadlines": upcoming_deadlines,
        "recent_applications": recent_applications
    }
