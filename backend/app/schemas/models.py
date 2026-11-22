from typing import List, Optional, Any, Dict
from pydantic import BaseModel, EmailStr, Field

# Base Response Envelope
class APIResponse(BaseModel):
    success: bool = True
    message: Optional[str] = None
    data: Optional[Any] = None

# Auth Schemas
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    full_name: str
    email: EmailStr
    password: str

class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None
    code: Optional[str] = None
    redirect_uri: Optional[str] = None
    state: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]
    profile: Optional[Dict[str, Any]] = None

class ProfileUpdateRequest(BaseModel):
    dob: Optional[str] = None
    gender: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    education_level: Optional[str] = None
    current_course: Optional[str] = None
    institution: Optional[str] = None
    academic_score: Optional[float] = None
    family_income: Optional[float] = None
    caste_category: Optional[str] = None
    parent_govt_service: Optional[str] = None
    study_abroad_target_country: Optional[str] = None
    ielts_score: Optional[float] = None
    preferred_language: Optional[str] = None
    preferences_json: Optional[str] = None

# Scholarship Schemas
class ScholarshipFilterParams(BaseModel):
    q: Optional[str] = None
    level: Optional[str] = None
    category: Optional[str] = None
    state: Optional[str] = None
    gender: Optional[str] = None
    is_dbt: Optional[bool] = None
    min_marks: Optional[float] = None
    max_income: Optional[float] = None
    page: int = 1
    limit: int = 12

class CompareRequest(BaseModel):
    scheme_ids: List[int] = Field(..., min_items=2, max_items=4)

class EvaluationRequest(BaseModel):
    scheme_ids: Optional[List[int]] = None
    profile_override: Optional[Dict[str, Any]] = None

# Shortlist Schemas
class ShortlistRequest(BaseModel):
    scheme_id: int
    notes: Optional[str] = None

# Application Schemas
class ApplicationCreateRequest(BaseModel):
    scheme_id: Optional[int] = None
    custom_scholarship_name: Optional[str] = None
    custom_provider: Optional[str] = None
    custom_official_url: Optional[str] = None
    custom_amount: Optional[str] = None
    is_manual: bool = False
    academic_year: str = "AY 2025-26"
    status: str = "interested"
    reference_no: Optional[str] = None
    deadline: Optional[str] = None
    submission_date: Optional[str] = None
    notes: Optional[str] = None

class ApplicationUpdateRequest(BaseModel):
    status: Optional[str] = None
    reference_no: Optional[str] = None
    submission_date: Optional[str] = None
    deadline: Optional[str] = None
    notes: Optional[str] = None
    academic_year: Optional[str] = None
    custom_scholarship_name: Optional[str] = None
    custom_provider: Optional[str] = None
    custom_official_url: Optional[str] = None
    custom_amount: Optional[str] = None
    disbursed_amount: Optional[float] = None
    approved_amount: Optional[float] = None
    checklist_json: Optional[str] = None
    tasks_json: Optional[str] = None
    reminders_json: Optional[str] = None
    status_change_note: Optional[str] = None

class ScholarshipReportRequest(BaseModel):
    scheme_id: Optional[int] = None
    report_type: str  # broken_link, outdated_deadline, conflicting_info, wrong_amount
    details: str

# Saarthi Chat Schemas
class SaarthiChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    language: Optional[str] = "en"
