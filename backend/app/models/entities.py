import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=True)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="student", nullable=False)
    auth_provider = Column(String(50), default="local", nullable=False)  # local, google
    google_sub = Column(String(255), unique=True, nullable=True, index=True)
    is_verified = Column(Boolean, default=False, nullable=False)
    
    # MFA & Security
    mfa_enabled = Column(Boolean, default=False, nullable=False)
    mfa_secret = Column(String(255), nullable=True)
    recovery_codes_json = Column(Text, default="[]", nullable=False)

    # Phone & Email Verification & Profile Media
    phone = Column(String(50), nullable=True)
    phone_verified = Column(Boolean, default=False, nullable=False)
    phone_otp_hash = Column(String(255), nullable=True)
    phone_otp_expiry = Column(DateTime, nullable=True)
    phone_otp_attempts = Column(Integer, default=0, nullable=False)
    email_verification_token = Column(String(255), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    # Relationships
    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    saved_scholarships = relationship("SavedScholarship", back_populates="user", cascade="all, delete-orphan")
    applications = relationship("ScholarshipApplication", back_populates="user", cascade="all, delete-orphan")
    vault_documents = relationship("VaultDocument", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    support_tickets = relationship("SupportTicket", back_populates="user", cascade="all, delete-orphan")
    saarthi_conversations = relationship("SaarthiConversation", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    dob = Column(String(20), nullable=True)
    gender = Column(String(20), nullable=True)  # All, Male, Female, Other
    state = Column(String(100), nullable=True, index=True)
    district = Column(String(100), nullable=True)
    education_level = Column(String(100), nullable=True, index=True)  # Pre-Matric, Post-Matric, Undergraduate, Postgraduate, PhD
    current_course = Column(String(200), nullable=True)
    institution = Column(String(255), nullable=True)
    academic_score = Column(Float, nullable=True)  # Percentage (0-100)
    family_income = Column(Float, nullable=True, index=True)  # Annual in INR
    caste_category = Column(String(50), nullable=True, index=True)  # General, SC, ST, OBC, EWS, Minority
    
    # Government Parent Occupation & Service Classification
    parent_occupation = Column(String(100), default="None", nullable=True)
    parent_govt_service = Column(String(100), default="None", nullable=True) # None, Group A/Class 1, Group B, Group C/D, PSU/Bank
    
    # Study Abroad & Language Testing
    study_abroad_target_country = Column(String(100), nullable=True)
    ielts_score = Column(Float, nullable=True)
    toefl_score = Column(Float, nullable=True)
    gre_score = Column(Float, nullable=True)
    preferred_language = Column(String(20), default="en", nullable=False)
    
    preferences_json = Column(Text, nullable=True)  # JSON for notification, career goals
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="profile")


class Scholarship(Base):
    __tablename__ = "scholarships"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(100), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)  # Merit, Means, Category, Girl Child, Abroad, Research
    ministry = Column(String(255), nullable=True) # or sponsoring foundation / corporate entity
    provider_type = Column(String(50), default="government", index=True, nullable=False) # government, private_csr, international, fellowship
    destination_country = Column(String(100), default="India", index=True, nullable=False)
    eligible_nationalities_json = Column(Text, default="[\"Indian\"]", nullable=False)
    
    level = Column(String(100), nullable=False, index=True)  # School, Higher Secondary, Undergraduate, Postgraduate, PhD/Doctoral
    state = Column(String(100), nullable=False, index=True)  # All India or State Name
    gender = Column(String(50), default="All", nullable=False)
    min_marks = Column(Float, default=0.0, nullable=False)
    max_income = Column(Float, default=999999999.0, nullable=False)
    
    benefit_amount = Column(String(255), nullable=False)
    benefit_value_num = Column(Float, default=0.0, nullable=False)
    tuition_coverage = Column(String(100), default="Partial", nullable=False)
    monthly_stipend = Column(String(100), default="None", nullable=False)
    ielts_toefl_req = Column(String(100), default="None", nullable=False)
    
    # Specific Legal Restrictions
    govt_employee_restriction = Column(Text, default="None", nullable=False)
    parent_occupation_restriction = Column(Text, default="None", nullable=False)

    description = Column(Text, nullable=False)
    official_url = Column(String(500), nullable=False)
    source_name = Column(String(255), nullable=False)
    deadline = Column(String(100), nullable=False)
    is_dbt = Column(Boolean, default=True, nullable=False)
    states_json = Column(Text, default="[]", nullable=False)
    categories_json = Column(Text, default="[]", nullable=False)
    levels_json = Column(Text, default="[]", nullable=False)
    streams_json = Column(Text, default="[]", nullable=False)
    special_conditions_json = Column(Text, default="[]", nullable=False)
    documents_required_json = Column(Text, default="[]", nullable=False)
    application_steps_json = Column(Text, default="[]", nullable=False)
    verified_on = Column(String(50), default="November 2026", nullable=False)
    verification_status = Column(String(50), default="verified", nullable=False)
    academic_cycle = Column(String(50), default="AY 2025-26", nullable=False)
    primary_source_doc_url = Column(String(500), default="", nullable=False)
    guideline_clause_locator = Column(String(255), default="", nullable=False)
    last_source_review = Column(String(50), default="2026-11-22", nullable=False)

    sources = relationship("ScholarshipSource", back_populates="scholarship", cascade="all, delete-orphan")
    saved_entries = relationship("SavedScholarship", back_populates="scholarship", cascade="all, delete-orphan")
    applications = relationship("ScholarshipApplication", back_populates="scholarship", cascade="all, delete-orphan")


class ScholarshipSource(Base):
    __tablename__ = "scholarship_sources"

    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(Integer, ForeignKey("scholarships.id", ondelete="CASCADE"), nullable=False, index=True)
    source_name = Column(String(255), nullable=False)
    circular_title = Column(String(255), nullable=False)
    official_doc_url = Column(String(500), nullable=False)
    clause_locator = Column(String(255), nullable=False)
    verified_date = Column(String(50), nullable=False)

    scholarship = relationship("Scholarship", back_populates="sources")


class SavedScholarship(Base):
    __tablename__ = "saved_scholarships"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    scheme_id = Column(Integer, ForeignKey("scholarships.id", ondelete="CASCADE"), nullable=False, index=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="saved_scholarships")
    scholarship = relationship("Scholarship", back_populates="saved_entries")


class ScholarshipApplication(Base):
    __tablename__ = "scholarship_applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    scheme_id = Column(Integer, ForeignKey("scholarships.id", ondelete="CASCADE"), nullable=True, index=True)
    
    # Custom / Manual scholarship details
    custom_scholarship_name = Column(String(255), nullable=True)
    custom_provider = Column(String(255), nullable=True)
    custom_official_url = Column(String(500), nullable=True)
    custom_amount = Column(String(100), nullable=True)
    is_manual = Column(Boolean, default=False, nullable=False)
    academic_year = Column(String(50), default="AY 2025-26", nullable=False)
    
    reference_no = Column(String(100), nullable=True)
    # 12 lifecycle stages:
    # interested, preparing, ready_to_apply, submitted, under_review, additional_info_required,
    # interview, approved, rejected, waitlisted, disbursed, withdrawn
    status = Column(String(50), default="interested", nullable=False, index=True)
    deadline = Column(String(100), nullable=True)
    submission_date = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    
    disbursed_amount = Column(Float, default=0.0, nullable=False)
    approved_amount = Column(Float, default=0.0, nullable=False)
    
    # Structured JSON stores for lifecycle tracking
    timeline_json = Column(Text, default="[]", nullable=False)
    checklist_json = Column(Text, default="[]", nullable=False)
    tasks_json = Column(Text, default="[]", nullable=False)
    reminders_json = Column(Text, default="[]", nullable=False)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="applications")
    scholarship = relationship("Scholarship", back_populates="applications")


class ScholarshipReport(Base):
    __tablename__ = "scholarship_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    scheme_id = Column(Integer, ForeignKey("scholarships.id", ondelete="CASCADE"), nullable=True, index=True)
    report_type = Column(String(50), nullable=False) # broken_link, outdated_deadline, conflicting_info, wrong_amount
    details = Column(Text, nullable=False)
    status = Column(String(50), default="pending", nullable=False) # pending, reviewed, resolved
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User")
    scholarship = relationship("Scholarship")


class VaultDocument(Base):
    __tablename__ = "vault_documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    doc_name = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    storage_path = Column(String(500), nullable=False)
    mime_type = Column(String(100), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    sha256_hash = Column(String(64), nullable=False)
    encryption_cipher = Column(String(50), default="AES-256-GCM", nullable=False)
    key_envelope_id = Column(String(64), nullable=False)
    is_quarantined = Column(Boolean, default=False, nullable=False)
    quarantine_reason = Column(String(255), nullable=True)
    expiry_date = Column(String(50), nullable=True)
    verified_status = Column(String(50), default="verified", nullable=False)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="vault_documents")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info", nullable=False) # deadline, status, vault, security, info
    is_read = Column(Boolean, default=False, nullable=False)
    deep_link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="notifications")


class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    ticket_ref = Column(String(50), unique=True, index=True, nullable=False)
    category = Column(String(100), nullable=False)
    subject = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(50), default="open", nullable=False) # open, in_progress, resolved, closed
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="support_tickets")


class SaarthiConversation(Base):
    __tablename__ = "saarthi_conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    session_id = Column(String(100), unique=True, index=True, nullable=False)
    title = Column(String(255), default="Scholarship Consultation", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="saarthi_conversations")
    messages = relationship("SaarthiChatMessage", back_populates="conversation", cascade="all, delete-orphan")


class SaarthiChatMessage(Base):
    __tablename__ = "saarthi_chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("saarthi_conversations.id", ondelete="CASCADE"), nullable=False, index=True)
    sender = Column(String(50), nullable=False) # user, saarthi
    content = Column(Text, nullable=False)
    citations_json = Column(Text, default="[]", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

    conversation = relationship("SaarthiConversation", back_populates="messages")

# Alias for backwards-compatibility
SaarthiMessage = SaarthiChatMessage

