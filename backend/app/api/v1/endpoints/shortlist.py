from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import User, SavedScholarship, Scholarship
from backend.app.security.auth import get_current_user
from backend.app.schemas.models import ShortlistRequest

router = APIRouter(prefix="/citizen/shortlist", tags=["Citizen Shortlist"])
shortlist_alias = APIRouter(prefix="/shortlist", tags=["Shortlist Alias"])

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
            "notes": entry.notes,
            "created_at": str(entry.created_at),
            "scheme": entry.scholarship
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
        return {"success": True, "message": "Already shortlisted", "data": existing}

    entry = SavedScholarship(
        user_id=user.id,
        scheme_id=req.scheme_id,
        notes=req.notes
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)

    return {
        "success": True,
        "message": "Scholarship saved to shortlist",
        "data": entry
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
