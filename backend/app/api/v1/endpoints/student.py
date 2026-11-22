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

@router.get("/export")
def export_user_data(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Exports all personal records for the authenticated user as structured data."""
    saved = db.query(SavedScholarship).filter(SavedScholarship.user_id == user.id).all()
    apps = db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user.id).all()
    docs = db.query(VaultDocument).filter(VaultDocument.user_id == user.id).all()

    return {
        "success": True,
        "export_metadata": {
            "platform": "ScholarSetu AI",
            "export_format": "JSON",
            "version": "2.1",
            "exported_at": str(user.updated_at)
        },
        "user_account": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "phone": user.phone,
            "phone_verified": user.phone_verified,
            "mfa_enabled": user.mfa_enabled,
            "created_at": str(user.created_at)
        },
        "academic_profile": {
            "dob": user.profile.dob if user.profile else None,
            "gender": user.profile.gender if user.profile else None,
            "state": user.profile.state if user.profile else None,
            "district": user.profile.district if user.profile else None,
            "education_level": user.profile.education_level if user.profile else None,
            "current_course": user.profile.current_course if user.profile else None,
            "institution": user.profile.institution if user.profile else None,
            "academic_score": user.profile.academic_score if user.profile else None,
            "family_income": user.profile.family_income if user.profile else None,
            "caste_category": user.profile.caste_category if user.profile else None,
            "parent_govt_service": user.profile.parent_govt_service if user.profile else None,
            "study_abroad_target_country": user.profile.study_abroad_target_country if user.profile else None,
            "ielts_score": user.profile.ielts_score if user.profile else None
        },
        "saved_scholarships": [
            {
                "scheme_id": s.scheme_id,
                "scheme_name": s.scholarship.name if s.scholarship else None,
                "notes": s.notes,
                "saved_at": str(s.created_at)
            } for s in saved
        ],
        "applications": [
            {
                "scheme_id": a.scheme_id,
                "scheme_name": a.scholarship.name if a.scholarship else None,
                "status": a.status,
                "reference_no": a.reference_no,
                "notes": a.notes,
                "created_at": str(a.created_at),
                "updated_at": str(a.updated_at)
            } for a in apps
        ],
        "document_catalog": [
            {
                "id": d.id,
                "category": d.category,
                "doc_name": d.doc_name,
                "original_filename": d.original_filename,
                "file_size_bytes": d.file_size_bytes,
                "sha256_hash": d.sha256_hash,
                "encryption_cipher": d.encryption_cipher,
                "uploaded_at": str(d.uploaded_at)
            } for d in docs
        ]
    }
