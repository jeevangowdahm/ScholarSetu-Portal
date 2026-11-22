import io
import csv
import json
import random
import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.entities import (
    User,
    ScholarshipApplication,
    Scholarship,
    ScholarshipReport,
    VaultDocument,
    Notification
)
from backend.app.security.auth import get_current_user
from backend.app.schemas.models import (
    ApplicationCreateRequest,
    ApplicationUpdateRequest,
    ScholarshipReportRequest,
)

router = APIRouter(prefix="/applications", tags=["Application Tracker"])

VALID_STAGES = [
    "interested",
    "preparing",
    "ready_to_apply",
    "submitted",
    "under_review",
    "additional_info_required",
    "interview",
    "approved",
    "rejected",
    "waitlisted",
    "disbursed",
    "withdrawn",
]

ALLOWED_TRANSITIONS = {
    "interested": {"preparing", "ready_to_apply", "withdrawn"},
    "preparing": {"ready_to_apply", "submitted", "interested", "withdrawn"},
    "ready_to_apply": {"submitted", "preparing", "withdrawn"},
    "submitted": {"under_review", "additional_info_required", "withdrawn"},
    "under_review": {"additional_info_required", "interview", "approved", "rejected", "waitlisted", "withdrawn"},
    "additional_info_required": {"under_review", "submitted", "rejected", "withdrawn"},
    "interview": {"approved", "rejected", "waitlisted", "under_review", "withdrawn"},
    "approved": {"disbursed", "withdrawn"},
    "waitlisted": {"approved", "rejected", "under_review", "withdrawn"},
    "disbursed": {"withdrawn"},
    "rejected": {"withdrawn"},
    "withdrawn": {"interested"},
}

def serialize_scheme(scheme: Optional[Scholarship]) -> Optional[dict]:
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

def serialize_application(app: ScholarshipApplication) -> dict:
    try:
        timeline = json.loads(app.timeline_json or "[]")
    except Exception:
        timeline = []

    try:
        checklist = json.loads(app.checklist_json or "[]")
    except Exception:
        checklist = []

    try:
        tasks = json.loads(app.tasks_json or "[]")
    except Exception:
        tasks = []

    try:
        reminders = json.loads(app.reminders_json or "[]")
    except Exception:
        reminders = []

    # Display name & provider
    if app.is_manual or not app.scheme_id or app.scheme_id == 0 or not app.scholarship:
        display_name = app.custom_scholarship_name or "Manual Scholarship Application"
        display_provider = app.custom_provider or "User Entered"
        display_url = app.custom_official_url or ""
        display_amount = app.custom_amount or "Unspecified"
        display_deadline = app.deadline or "Open / Unspecified"
    else:
        display_name = app.scholarship.name
        display_provider = app.scholarship.ministry or "Government Ministry / Agency"
        display_url = app.scholarship.official_url
        display_amount = app.scholarship.benefit_amount
        display_deadline = app.deadline or app.scholarship.deadline

    # Deadlines: Official vs User-entered distinction
    official_deadline = app.scholarship.deadline if (app.scholarship and not app.is_manual) else None
    user_deadline = app.deadline
    is_official_deadline = bool(app.scholarship and not app.is_manual and (not app.deadline or app.deadline == app.scholarship.deadline))

    return {
        "id": app.id,
        "user_id": app.user_id,
        "scheme_id": app.scheme_id,
        "reference_no": app.reference_no,
        "status": app.status,
        "academic_year": app.academic_year,
        "is_manual": app.is_manual,
        "custom_scholarship_name": app.custom_scholarship_name,
        "custom_provider": app.custom_provider,
        "custom_official_url": app.custom_official_url,
        "custom_amount": app.custom_amount,
        "display_name": display_name,
        "display_provider": display_provider,
        "display_url": display_url,
        "display_amount": display_amount,
        "deadline": display_deadline,
        "official_deadline": official_deadline,
        "user_deadline": user_deadline,
        "is_official_deadline": is_official_deadline,
        "submission_date": app.submission_date,
        "notes": app.notes,
        "approved_amount": app.approved_amount,
        "disbursed_amount": app.disbursed_amount,
        "timeline": timeline,
        "checklist": checklist,
        "tasks": tasks,
        "reminders": reminders,
        "created_at": str(app.created_at),
        "updated_at": str(app.updated_at),
        "scheme": serialize_scheme(app.scholarship) if (app.scheme_id and app.scheme_id > 0 and app.scholarship) else None,
    }

@router.get("")
@router.get("/")
def list_applications(
    status_filter: Optional[str] = Query(None, description="Filter by stage"),
    academic_year: Optional[str] = Query(None, description="Filter by academic year"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user.id)

    if status_filter and status_filter.lower() != "all":
        query = query.filter(ScholarshipApplication.status == status_filter.lower())

    if academic_year and academic_year.lower() != "all":
        query = query.filter(ScholarshipApplication.academic_year == academic_year)

    apps = query.order_by(ScholarshipApplication.updated_at.desc()).all()
    serialized = [serialize_application(a) for a in apps]

    return {
        "success": True,
        "count": len(serialized),
        "data": serialized
    }

@router.get("/stats")
def get_application_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    apps = db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user.id).all()

    total = len(apps)
    in_progress_stages = {"interested", "preparing", "ready_to_apply", "under_review", "additional_info_required", "interview", "waitlisted"}
    in_progress = sum(1 for a in apps if a.status in in_progress_stages)
    submitted = sum(1 for a in apps if a.status in {"submitted", "under_review", "additional_info_required", "interview", "approved", "disbursed"})
    approved = sum(1 for a in apps if a.status in {"approved", "disbursed"})
    rejected = sum(1 for a in apps if a.status == "rejected")
    disbursed = sum(1 for a in apps if a.status == "disbursed")
    awaiting_decision = sum(1 for a in apps if a.status in {"submitted", "under_review", "interview", "additional_info_required"})

    total_funding_approved = sum(a.approved_amount for a in apps if a.approved_amount > 0)
    total_funding_disbursed = sum(a.disbursed_amount for a in apps if a.disbursed_amount > 0)

    # Count of applications with upcoming deadlines
    upcoming_deadlines = sum(1 for a in apps if a.deadline and a.status in in_progress_stages)

    # Per-stage counts for Kanban columns
    stage_counts = {st: 0 for st in VALID_STAGES}
    for a in apps:
        if a.status in stage_counts:
            stage_counts[a.status] += 1

    return {
        "success": True,
        "data": {
            "total_applications": total,
            "in_progress": in_progress,
            "submitted": submitted,
            "approved": approved,
            "rejected": rejected,
            "disbursed": disbursed,
            "awaiting_decision": awaiting_decision,
            "total_funding_approved": total_funding_approved,
            "total_funding_disbursed": total_funding_disbursed,
            "upcoming_deadlines": upcoming_deadlines,
            "stage_counts": stage_counts
        }
    }

@router.get("/export")
def export_applications(
    format: str = Query("json", regex="^(json|csv)$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    apps = db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user.id).all()
    serialized = [serialize_application(a) for a in apps]

    if format == "json":
        return {
            "success": True,
            "count": len(serialized),
            "export_date": datetime.datetime.utcnow().isoformat(),
            "user_id": user.id,
            "applications": serialized
        }

    # CSV Export format
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "ID", "Scholarship Name", "Provider", "Status", "Academic Year",
        "Reference No", "Official Deadline", "User Deadline", "Approved Amount",
        "Disbursed Amount", "Submission Date", "Official Portal URL"
    ])
    for a in serialized:
        writer.writerow([
            a["id"],
            a["display_name"],
            a["display_provider"],
            a["status"],
            a["academic_year"],
            a["reference_no"] or "",
            a.get("official_deadline") or "",
            a.get("user_deadline") or "",
            a["approved_amount"],
            a["disbursed_amount"],
            a["submission_date"] or "",
            a["display_url"] or ""
        ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename=scholarsetu_applications_{user.id}.csv"
        }
    )

@router.post("/dispatch-reminders")
def dispatch_application_reminders(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Evaluates enabled reminders across active applications and dispatches
    persistent notifications to user inbox.
    """
    apps = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.user_id == user.id,
        ScholarshipApplication.status.in_(["interested", "preparing", "ready_to_apply"])
    ).all()

    dispatched = 0
    today = datetime.date.today()

    for app in apps:
        try:
            reminders = json.loads(app.reminders_json or "[]")
        except Exception:
            reminders = []

        if not reminders or not app.deadline:
            continue

        for rem in reminders:
            if not rem.get("enabled"):
                continue

            title = f"Reminder: Deadline for {app.custom_scholarship_name or (app.scholarship.name if app.scholarship else 'Scholarship')}"
            existing_notif = db.query(Notification).filter(
                Notification.user_id == user.id,
                Notification.title == title,
                Notification.created_at >= today
            ).first()

            if not existing_notif:
                notif = Notification(
                    user_id=user.id,
                    title=title,
                    message=f"Application stage is currently '{app.status.replace('_', ' ').title()}'. Deadline is scheduled for {app.deadline}. Ensure all checklist items in your Document Vault are attached.",
                    type="deadline",
                    is_read=False,
                    deep_link=f"/applications?id={app.id}"
                )
                db.add(notif)
                dispatched += 1

    db.commit()
    return {
        "success": True,
        "dispatched_count": dispatched,
        "message": f"Dispatched {dispatched} deadline reminder notifications"
    }

@router.get("/{app_id}")
def get_application_detail(app_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    app = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.id == app_id,
        ScholarshipApplication.user_id == user.id
    ).first()

    if not app:
        raise HTTPException(status_code=404, detail="Application record not found or access denied")

    return {
        "success": True,
        "data": serialize_application(app)
    }

@router.post("")
@router.post("/")
def create_application(req: ApplicationCreateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # 1. Check if adding from database or manual entry
    scheme = None
    if req.scheme_id and req.scheme_id > 0:
        scheme = db.query(Scholarship).filter(Scholarship.id == req.scheme_id).first()
        if not scheme:
            raise HTTPException(status_code=404, detail="Verified scholarship scheme not found in catalog")

        # Prevent duplicate applications for the same scheme and academic year
        existing = db.query(ScholarshipApplication).filter(
            ScholarshipApplication.user_id == user.id,
            ScholarshipApplication.scheme_id == req.scheme_id,
            ScholarshipApplication.academic_year == req.academic_year
        ).first()

        if existing:
            return {
                "success": False,
                "message": f"You already have an active application tracked for {scheme.name} for {req.academic_year}.",
                "data": serialize_application(existing)
            }

    # 2. Build initial document checklist based on scheme requirements or standard docs
    initial_checklist = []
    if scheme and scheme.documents_required_json:
        try:
            docs = json.loads(scheme.documents_required_json)
            for idx, doc_title in enumerate(docs, start=1):
                initial_checklist.append({
                    "id": idx,
                    "title": str(doc_title),
                    "required": True,
                    "verified": False,
                    "linked_vault_id": None,
                    "completed": False
                })
        except Exception:
            pass

    if not initial_checklist:
        initial_checklist = [
            {"id": 1, "title": "Aadhaar / National ID Proof", "required": True, "verified": False, "linked_vault_id": None, "completed": False},
            {"id": 2, "title": "Income Certificate / Proof", "required": True, "verified": False, "linked_vault_id": None, "completed": False},
            {"id": 3, "title": "Marksheet of Previous Qualifying Exam", "required": True, "verified": False, "linked_vault_id": None, "completed": False},
            {"id": 4, "title": "College Admission / Fee Receipt", "required": True, "verified": False, "linked_vault_id": None, "completed": False},
            {"id": 5, "title": "Bank Passbook / Cancelled Cheque", "required": True, "verified": False, "linked_vault_id": None, "completed": False},
        ]

    # 3. Build initial timeline event
    now_iso = datetime.datetime.utcnow().isoformat()
    init_stage = req.status if req.status in VALID_STAGES else "interested"
    initial_timeline = [
        {
            "from_status": None,
            "to_status": init_stage,
            "timestamp": now_iso,
            "note": "Application record created and added to tracking workspace"
        }
    ]

    # Default reminder preferences (30d, 14d, 7d, 3d, 1d)
    initial_reminders = [
        {"id": 1, "days_before": 30, "label": "30 days before deadline", "enabled": True},
        {"id": 2, "days_before": 14, "label": "14 days before deadline", "enabled": True},
        {"id": 3, "days_before": 7, "label": "7 days before deadline", "enabled": True},
        {"id": 4, "days_before": 3, "label": "3 days before deadline", "enabled": True},
        {"id": 5, "days_before": 1, "label": "1 day before deadline", "enabled": True},
    ]

    ref_no = req.reference_no or f"SETU-{random.randint(100000, 999999)}"
    deadline_val = req.deadline or (scheme.deadline if scheme else "Open All Year")

    # Determine initial funding approved/disbursed estimate if already in that state
    approved_amt = 0.0
    disbursed_amt = 0.0
    if scheme and getattr(scheme, "benefit_value_num", 0.0) > 0:
        if init_stage in {"approved", "disbursed"}:
            approved_amt = float(scheme.benefit_value_num)
        if init_stage == "disbursed":
            disbursed_amt = float(scheme.benefit_value_num)

    app = ScholarshipApplication(
        user_id=user.id,
        scheme_id=scheme.id if scheme else None,
        is_manual=req.is_manual or (scheme is None),
        custom_scholarship_name=req.custom_scholarship_name,
        custom_provider=req.custom_provider,
        custom_official_url=req.custom_official_url,
        custom_amount=req.custom_amount,
        academic_year=req.academic_year or "AY 2025-26",
        reference_no=ref_no,
        status=init_stage,
        deadline=deadline_val,
        submission_date=req.submission_date,
        notes=req.notes,
        approved_amount=approved_amt,
        disbursed_amount=disbursed_amt,
        timeline_json=json.dumps(initial_timeline),
        checklist_json=json.dumps(initial_checklist),
        tasks_json=json.dumps([]),
        reminders_json=json.dumps(initial_reminders)
    )

    db.add(app)
    db.commit()
    db.refresh(app)

    return {
        "success": True,
        "message": f"Successfully tracking {app.custom_scholarship_name or (scheme.name if scheme else 'Scholarship')}",
        "data": serialize_application(app)
    }

@router.patch("/{app_id}")
@router.put("/{app_id}")
def update_application(
    app_id: int,
    req: ApplicationUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    app = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.id == app_id,
        ScholarshipApplication.user_id == user.id
    ).first()

    if not app:
        raise HTTPException(status_code=404, detail="Application record not found or access denied")

    now_iso = datetime.datetime.utcnow().isoformat()

    # Track status transitions with timestamps & notes in timeline
    if req.status and req.status != app.status:
        if req.status not in VALID_STAGES:
            raise HTTPException(status_code=400, detail=f"Invalid stage '{req.status}'. Must be one of: {', '.join(VALID_STAGES)}")
        
        allowed = ALLOWED_TRANSITIONS.get(app.status, set())
        if req.status not in allowed:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid lifecycle transition from '{app.status}' to '{req.status}'. Allowed target stages from '{app.status}': {sorted(list(allowed))}"
            )

        try:
            timeline = json.loads(app.timeline_json or "[]")
        except Exception:
            timeline = []

        timeline.append({
            "from_status": app.status,
            "to_status": req.status,
            "timestamp": now_iso,
            "note": req.status_change_note or f"Moved from {app.status.replace('_', ' ').title()} to {req.status.replace('_', ' ').title()}"
        })
        app.timeline_json = json.dumps(timeline)
        app.status = req.status

        # If moved to submitted, auto-record submission date if not already set
        if req.status == "submitted" and not app.submission_date:
            app.submission_date = datetime.date.today().isoformat()

        # If moved to approved, ensure approved_amount is reflected
        if req.status == "approved" and app.approved_amount == 0.0 and app.scholarship:
            app.approved_amount = float(getattr(app.scholarship, "benefit_value_num", 0.0))

        # If moved to disbursed, ensure disbursed_amount is reflected
        if req.status == "disbursed" and app.disbursed_amount == 0.0:
            if app.approved_amount > 0:
                app.disbursed_amount = app.approved_amount
            elif app.scholarship:
                app.disbursed_amount = float(getattr(app.scholarship, "benefit_value_num", 0.0))

    # Update other fields
    if req.reference_no is not None:
        app.reference_no = req.reference_no
    if req.submission_date is not None:
        app.submission_date = req.submission_date
    if req.deadline is not None:
        app.deadline = req.deadline
    if req.notes is not None:
        app.notes = req.notes
    if req.academic_year is not None:
        app.academic_year = req.academic_year
    if req.custom_scholarship_name is not None:
        app.custom_scholarship_name = req.custom_scholarship_name
    if req.custom_provider is not None:
        app.custom_provider = req.custom_provider
    if req.custom_official_url is not None:
        app.custom_official_url = req.custom_official_url
    if req.custom_amount is not None:
        app.custom_amount = req.custom_amount
    if req.approved_amount is not None:
        app.approved_amount = req.approved_amount
    if req.disbursed_amount is not None:
        app.disbursed_amount = req.disbursed_amount
    if req.checklist_json is not None:
        try:
            parsed_checklist = json.loads(req.checklist_json)
            for item in parsed_checklist:
                vault_id = item.get("linked_vault_id")
                if vault_id:
                    vault_doc = db.query(VaultDocument).filter(
                        VaultDocument.id == vault_id,
                        VaultDocument.user_id == user.id
                    ).first()
                    if not vault_doc:
                        raise HTTPException(
                            status_code=403,
                            detail=f"Forbidden: Vault document #{vault_id} does not exist or does not belong to your account"
                        )
        except json.JSONDecodeError:
            raise HTTPException(status_code=400, detail="Invalid JSON format in checklist_json")
        app.checklist_json = req.checklist_json
    if req.tasks_json is not None:
        app.tasks_json = req.tasks_json
    if req.reminders_json is not None:
        app.reminders_json = req.reminders_json

    app.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(app)

    return {
        "success": True,
        "message": "Application record updated successfully",
        "data": serialize_application(app)
    }

@router.delete("/{app_id}")
def delete_application(app_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    app = db.query(ScholarshipApplication).filter(
        ScholarshipApplication.id == app_id,
        ScholarshipApplication.user_id == user.id
    ).first()

    if not app:
        raise HTTPException(status_code=404, detail="Application record not found or access denied")

    name = app.custom_scholarship_name or (app.scholarship.name if app.scholarship else "Application")
    db.delete(app)
    db.commit()

    return {
        "success": True,
        "message": f"Successfully removed '{name}' from application tracking workspace"
    }

# ==============================================================================
# Scholarship Dispute & Issue Reporting Endpoint (Section 19K)
# ==============================================================================
@router.post("/report-issue")
def report_scholarship_issue(
    req: ScholarshipReportRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    valid_types = {"broken_link", "outdated_deadline", "conflicting_info", "wrong_amount", "eligibility_dispute"}
    if req.report_type not in valid_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid report type. Must be one of: {', '.join(valid_types)}"
        )

    if not req.details or len(req.details.strip()) < 5:
        raise HTTPException(status_code=400, detail="Please provide detailed feedback on the discrepancy")

    report = ScholarshipReport(
        user_id=user.id,
        scheme_id=req.scheme_id,
        report_type=req.report_type,
        details=req.details.strip(),
        status="pending"
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "success": True,
        "message": "Thank you for helping keep ScholarSetu AI 100% verified. Your report has been submitted to the compliance verification queue.",
        "report_id": report.id
    }
