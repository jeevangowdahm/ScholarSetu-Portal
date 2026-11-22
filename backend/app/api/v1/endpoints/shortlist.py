from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import User, SavedScholarship, Scholarship
from backend.app.security.auth import get_current_user
from backend.app.schemas.models import ShortlistRequest
from typing import Optional
from pydantic import BaseModel

router = APIRouter(prefix="/citizen/shortlist", tags=["Citizen Shortlist"])
shortlist_alias = APIRouter(prefix="/shortlist", tags=["Shortlist Alias"])

class UpdateNoteRequest(BaseModel):
    notes: Optional[str] = ""

def serialize_scheme(scheme: Scholarship) -> Optional[dict]:
    if not scheme:
        return None
    return {
        "id": scheme.id,
        "code": scheme.code,
        "name": scheme.name,
        "provider_type": getattr(scheme, "provider_type", "government"),
        "ministry": scheme.ministry,
        "description": scheme.description,
        "level": scheme.level,
        "category": scheme.category,
        "state": scheme.state,
        "gender": scheme.gender,
        "min_marks": scheme.min_marks,
        "max_income": scheme.max_income,
        "benefit_amount": scheme.benefit_amount,
        "benefit_value_num": getattr(scheme, "benefit_value_num", 0.0),
        "is_dbt": scheme.is_dbt,
        "official_url": scheme.official_url,
        "deadline": scheme.deadline,
        "guideline_clause_locator": getattr(scheme, "guideline_clause_locator", ""),
        "documents_required_json": getattr(scheme, "documents_required_json", "[]"),
        "verified_on": getattr(scheme, "verified_on", "November 2026"),
        "source_name": getattr(scheme, "source_name", ""),
    }

@router.get("")
@router.get("/")
@shortlist_alias.get("")
@shortlist_alias.get("/")
def get_shortlist(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    shortlist_entries = db.query(SavedScholarship).filter(SavedScholarship.user_id == user.id).all()
    results = []
    for entry in shortlist_entries:
        results.append({
            "id": entry.id,
            "scheme_id": entry.scheme_id,
            "notes": entry.notes or "",
            "created_at": str(entry.created_at),
            "scheme": serialize_scheme(entry.scholarship)
        })
    return {
        "success": True,
        "count": len(results),
        "data": results
    }

@router.post("")
@router.post("/")
@shortlist_alias.post("")
@shortlist_alias.post("/")
def add_to_shortlist(req: ShortlistRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scheme = db.query(Scholarship).filter(Scholarship.id == req.scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scholarship scheme not found")

    existing = db.query(SavedScholarship).filter(
        SavedScholarship.user_id == user.id,
        SavedScholarship.scheme_id == req.scheme_id
    ).first()

    if existing:
        if req.notes is not None:
            existing.notes = req.notes
            db.commit()
            db.refresh(existing)
        return {
            "success": True,
            "message": "Shortlist entry updated",
            "data": {
                "id": existing.id,
                "scheme_id": existing.scheme_id,
                "notes": existing.notes or ""
            }
        }

    entry = SavedScholarship(
        user_id=user.id,
        scheme_id=req.scheme_id,
        notes=req.notes or ""
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)

    return {
        "success": True,
        "message": "Scholarship saved to shortlist",
        "data": {
            "id": entry.id,
            "scheme_id": entry.scheme_id,
            "notes": entry.notes or ""
        }
    }

@router.put("/{scheme_id}")
@shortlist_alias.put("/{scheme_id}")
def update_shortlist_note(scheme_id: int, req: UpdateNoteRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(SavedScholarship).filter(
        SavedScholarship.user_id == user.id,
        SavedScholarship.scheme_id == scheme_id
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Shortlist entry not found")
    
    entry.notes = req.notes or ""
    db.commit()
    db.refresh(entry)
    return {
        "success": True,
        "message": "Note updated successfully",
        "data": {
            "id": entry.id,
            "scheme_id": entry.scheme_id,
            "notes": entry.notes
        }
    }

@router.delete("/{scheme_id}")
@shortlist_alias.delete("/{scheme_id}")
def remove_from_shortlist(scheme_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    entry = db.query(SavedScholarship).filter(
        SavedScholarship.user_id == user.id,
        SavedScholarship.scheme_id == scheme_id
    ).first()

    if not entry:
        raise HTTPException(status_code=404, detail="Shortlist entry not found")

    db.delete(entry)
    db.commit()

    return {
        "success": True,
        "message": "Scholarship removed from shortlist"
    }
