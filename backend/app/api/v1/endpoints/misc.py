import uuid
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from backend.app.core.database import get_db
from backend.app.models.entities import User, Notification, SupportTicket
from backend.app.security.auth import get_current_user

router = APIRouter(tags=["Notifications & Support"])

class TicketCreateRequest(BaseModel):
    category: str
    subject: str
    description: str

class ContactMessageRequest(BaseModel):
    name: str
    email: str
    subject: str
    message: str

@router.get("/notifications")
@router.get("/misc/notifications")
def get_notifications(
    category: Optional[str] = Query(None),
    is_read: Optional[bool] = Query(None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Notification).filter(Notification.user_id == user.id)
    
    if category and category != "all":
        query = query.filter(Notification.type == category)
    if is_read is not None:
        query = query.filter(Notification.is_read == is_read)
        
    notifs = query.order_by(Notification.created_at.desc()).all()

    # If user has zero notifications, seed useful starter lifecycle notifications
    if len(notifs) == 0 and not is_read:
        starter_notifs = [
            Notification(
                user_id=user.id,
                title="Welcome to ScholarSetu AI! 🎓",
                message="Your unified scholarship intelligence platform is ready. Run your first deterministic eligibility check today.",
                type="info",
                deep_link="/eligibility",
                is_read=False
            ),
            Notification(
                user_id=user.id,
                title="Document Vault Ready (AES-256-GCM) 🔒",
                message="Securely store your Aadhaar, caste certificate, and academic marksheets with zero-plaintext cryptographic storage.",
                type="vault",
                deep_link="/vault",
                is_read=False
            ),
            Notification(
                user_id=user.id,
                title="Upcoming PM-USP Application Deadline ⏰",
                message="National Central Sector Scheme applications are active for current academic cycle. Check your eligibility.",
                type="deadline",
                deep_link="/scholarships/1",
                is_read=False
            ),
        ]
        db.add_all(starter_notifs)
        db.commit()
        notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).all()

    unread_count = db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == False).count()

    return {
        "success": True,
        "count": len(notifs),
        "unread_count": unread_count,
        "data": notifs,
        "notifications": notifs
    }

@router.post("/notifications/{notif_id}/read")
@router.post("/misc/notifications/{notif_id}/read")
def mark_notification_read(notif_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == user.id).first()
    if notif:
        notif.is_read = True
        db.commit()
    return {"success": True, "message": "Marked as read"}

@router.post("/notifications/read-all")
@router.post("/misc/notifications/read-all")
def mark_all_notifications_read(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == False).update({"is_read": True})
    db.commit()
    return {"success": True, "message": "All notifications marked as read"}

@router.delete("/notifications/{notif_id}")
@router.delete("/misc/notifications/{notif_id}")
def delete_notification(notif_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == user.id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    db.delete(notif)
    db.commit()
    return {"success": True, "message": "Notification removed"}

@router.delete("/notifications")
@router.delete("/misc/notifications")
def clear_read_notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read == True).delete()
    db.commit()
    return {"success": True, "message": "Read notifications cleared"}

@router.get("/support/tickets")
def list_support_tickets(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    tickets = db.query(SupportTicket).filter(SupportTicket.user_id == user.id).order_by(SupportTicket.created_at.desc()).all()
    return {"success": True, "data": tickets}

@router.post("/support/tickets")
def create_support_ticket(req: TicketCreateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ticket_ref = f"TICK-{uuid.uuid4().hex[:6].upper()}"
    ticket = SupportTicket(
        user_id=user.id,
        ticket_ref=ticket_ref,
        category=req.category,
        subject=req.subject,
        description=req.description,
        status="open"
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {"success": True, "message": "Support ticket registered", "data": ticket}

@router.post("/contact")
def submit_contact_form(req: ContactMessageRequest, db: Session = Depends(get_db)):
    ticket_ref = f"INQ-{uuid.uuid4().hex[:6].upper()}"
    ticket = SupportTicket(
        user_id=None,
        ticket_ref=ticket_ref,
        category="General Grievance",
        subject=f"[{req.name}] {req.subject}",
        description=f"From: {req.name} ({req.email})\n\n{req.message}",
        status="open"
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {"success": True, "message": "Inquiry successfully recorded", "ticket_ref": ticket_ref}

@router.get("/stats")
def get_platform_stats(db: Session = Depends(get_db)):
    from backend.app.models.entities import Scholarship
    total = db.query(Scholarship).count()
    return {
        "success": True,
        "total_schemes": total,
        "active_dbt_percentage": "100%",
        "verified_percentage": "100%",
        "total_disbursal_cr": "₹3,400+ Cr"
    }
