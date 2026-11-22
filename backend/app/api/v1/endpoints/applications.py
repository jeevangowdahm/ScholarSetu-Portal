from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import User, ScholarshipApplication, Scholarship
from backend.app.security.auth import get_current_user
from backend.app.schemas.models import ApplicationCreateRequest, ApplicationUpdateRequest

router = APIRouter(prefix="/applications", tags=["Application Tracker"])

@router.get("")
def list_applications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    apps = db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user.id).all()
    results = []
    for app in apps:
        results.append({
            "id": app.id,
            "scheme_id": app.scheme_id,
            "reference_no": app.reference_no,
            "status": app.status,
            "deadline": app.deadline or (app.scholarship.deadline if app.scholarship else None),
            "submission_date": app.submission_date,
            "notes": app.notes,
            "created_at": str(app.created_at),
            "updated_at": str(app.updated_at),
            "scheme": app.scholarship
        })
    return {
        "success": True,
        "count": len(results),
        "data": results
    }

@router.post("")
def create_application(req: ApplicationCreateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scheme = db.query(Scholarship).filter(Scholarship.id == req.scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scholarship scheme not found")

    existing = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.user_id == user.id,
        ScholarshipApplication.scheme_id == req.scheme_id
    ).first()

    if existing:
        return {"success": True, "message": "Application already exists in tracker", "data": existing}

    import random
    ref_no = f"SETU-{random.randint(100000, 999999)}"

    app = ScholarshipApplication(
        user_id=user.id,
        scheme_id=req.scheme_id,
        reference_no=ref_no,
        status="interested",
        deadline=req.deadline or scheme.deadline,
        notes=req.notes
    )
    db.add(app)
    db.commit()
    db.refresh(app)

    return {
        "success": True,
        "message": "Application added to tracker",
        "data": app
    }

@router.patch("/{app_id}")
def update_application(app_id: int, req: ApplicationUpdateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    app = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.id == app_id,
        ScholarshipApplication.user_id == user.id
    ).first()

    if not app:
        raise HTTPException(status_code=404, detail="Application record not found")

    for field, val in req.model_dump(exclude_unset=True).items():
        setattr(app, field, val)

    db.commit()
    db.refresh(app)

    return {
        "success": True,
        "message": "Application status updated",
        "data": app
    }

@router.delete("/{app_id}")
def delete_application(app_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    app = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.id == app_id,
        ScholarshipApplication.user_id == user.id
    ).first()

    if not app:
        raise HTTPException(status_code=404, detail="Application record not found")

    db.delete(app)
    db.commit()

    return {
        "success": True,
        "message": "Application removed from tracker"
    }
