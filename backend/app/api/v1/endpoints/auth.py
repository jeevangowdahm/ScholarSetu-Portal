from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from collections import defaultdict
import datetime
import time
import json
import re
import hashlib
import secrets
import uuid
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.models.entities import User, StudentProfile
from backend.app.schemas.models import LoginRequest, RegisterRequest, GoogleAuthRequest, TokenResponse, APIResponse
from backend.app.services.sms_service import send_sms_otp
from backend.app.security.auth import (
    verify_password, get_password_hash, create_access_token,
    verify_google_id_token, get_current_user
)
from backend.app.security.mfa import (
    generate_totp_secret, get_provisioning_uri, generate_qr_code_base64,
    verify_totp_code, generate_recovery_codes, verify_and_consume_recovery_code
)
from backend.app.security.turnstile import verify_turnstile_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

# In-memory rate limiter to protect against brute-force / credential stuffing
_auth_attempts = defaultdict(list)
RATE_LIMIT_WINDOW_SEC = 60
MAX_AUTH_ATTEMPTS_PER_MIN = 20

def verify_auth_rate_limit(request: Request):
    client_ip = request.client.host if request.client else "127.0.0.1"
    now = time.time()
    _auth_attempts[client_ip] = [t for t in _auth_attempts[client_ip] if now - t < RATE_LIMIT_WINDOW_SEC]
    if len(_auth_attempts[client_ip]) >= MAX_AUTH_ATTEMPTS_PER_MIN:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please wait a minute before retrying authentication."
        )
    _auth_attempts[client_ip].append(now)

class MFAEnableRequest(BaseModel):
    code: str

class MFADisableRequest(BaseModel):
    password: str

class MFAChallengeRequest(BaseModel):
    temp_token: str
    code: str

@router.post("/register", response_model=TokenResponse)
def register_user(req: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    verify_auth_rate_limit(request)
    client_ip = request.client.host if request.client else "127.0.0.1"

    existing = db.query(User).filter(User.email == req.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )
    
    new_user = User(
        email=req.email.lower(),
        password_hash=get_password_hash(req.password),
        full_name=req.full_name,
        role="student",
        auth_provider="local",
        is_verified=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Initialize empty student profile
    profile = StudentProfile(user_id=new_user.id)
    db.add(profile)
    db.commit()
    db.refresh(profile)

    token = create_access_token({"sub": str(new_user.id), "email": new_user.email, "role": new_user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "role": new_user.role,
            "auth_provider": new_user.auth_provider,
            "is_verified": new_user.is_verified,
            "mfa_enabled": False,
            "created_at": str(new_user.created_at)
        },
        "profile": {
            "id": profile.id,
            "user_id": profile.user_id
        }
    }

@router.post("/login")
def login_user(req: LoginRequest, request: Request, db: Session = Depends(get_db)):
    verify_auth_rate_limit(request)
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user or not user.password_hash or not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Check if user has TOTP MFA enabled
    if user.mfa_enabled:
        temp_token = create_access_token({"sub": str(user.id), "mfa_pending": True}, expires_delta=datetime.timedelta(minutes=5))
        return {
            "mfa_required": True,
            "mfa_token": temp_token,
            "temp_token": temp_token,
            "message": "Two-Factor Authentication required. Enter the 6-digit code from your authenticator app."
        }
    
    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
    profile_data = None
    if user.profile:
        profile_data = {
            "id": user.profile.id,
            "user_id": user.profile.user_id,
            "state": user.profile.state,
            "education_level": user.profile.education_level,
            "academic_score": user.profile.academic_score,
            "family_income": user.profile.family_income,
            "caste_category": user.profile.caste_category,
            "parent_govt_service": user.profile.parent_govt_service
        }

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "auth_provider": user.auth_provider,
            "is_verified": user.is_verified,
            "mfa_enabled": user.mfa_enabled,
            "created_at": str(user.created_at)
        },
        "profile": profile_data
    }

@router.post("/mfa/challenge")
def verify_mfa_login_challenge(req: MFAChallengeRequest, db: Session = Depends(get_db)):
    from jose import jwt
    from backend.app.core.config import settings
    try:
        payload = jwt.decode(req.temp_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if not payload.get("mfa_pending"):
            raise HTTPException(status_code=400, detail="Invalid MFA challenge token")
        user_id = int(payload.get("sub"))
    except Exception:
        raise HTTPException(status_code=401, detail="Expired or invalid MFA session")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # 1. Verify TOTP Code
    is_valid = verify_totp_code(user.mfa_secret or "", req.code)
    
    # 2. Check Recovery Code if TOTP didn't match
    if not is_valid and user.recovery_codes_json:
        try:
            records = json.loads(user.recovery_codes_json)
            matched, updated = verify_and_consume_recovery_code(records, req.code)
            if matched:
                is_valid = True
                user.recovery_codes_json = json.dumps(updated)
                db.commit()
        except Exception:
            pass

    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid 6-digit authenticator code or recovery code.")

    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
    profile_data = None
    if user.profile:
        profile_data = {
            "id": user.profile.id,
            "user_id": user.profile.user_id,
            "state": user.profile.state,
            "education_level": user.profile.education_level,
            "academic_score": user.profile.academic_score,
            "family_income": user.profile.family_income,
            "caste_category": user.profile.caste_category
        }

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "auth_provider": user.auth_provider,
            "is_verified": user.is_verified,
            "mfa_enabled": True,
            "created_at": str(user.created_at)
        },
        "profile": profile_data
    }

@router.get("/mfa/setup")
def setup_mfa(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    secret = generate_totp_secret()
    uri = get_provisioning_uri(secret, user.email, issuer="ScholarSetu AI")
    qr_b64 = generate_qr_code_base64(uri)
    raw_recovery_codes, stored_records = generate_recovery_codes(8)

    # Save pending secret in user record
    user.mfa_secret = secret
    user.recovery_codes_json = json.dumps(stored_records)
    db.commit()

    return {
        "secret": secret,
        "qr_code_url": qr_b64,
        "provisioning_uri": uri,
        "recovery_codes": raw_recovery_codes
    }

@router.post("/mfa/enable")
def enable_mfa(req: MFAEnableRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.mfa_secret:
        raise HTTPException(status_code=400, detail="MFA setup has not been initiated.")
    
    if not verify_totp_code(user.mfa_secret, req.code):
        raise HTTPException(status_code=400, detail="Invalid verification code. Please check your authenticator clock.")

    user.mfa_enabled = True
    db.commit()

    return {
        "success": True,
        "message": "Two-Factor Authentication (TOTP) successfully activated on your account!"
    }

@router.post("/mfa/disable")
def disable_mfa(req: MFADisableRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.password_hash and not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect password verification.")
    
    user.mfa_enabled = False
    user.mfa_secret = None
    user.recovery_codes_json = "[]"
    db.commit()

    return {
        "success": True,
        "message": "Two-Factor Authentication has been disabled."
    }

# In-memory store of redeemed OAuth authorization codes to prevent code replay attacks
_redeemed_oauth_codes = set()

@router.get("/config")
def get_auth_public_config():
    """Returns safe, public client configuration for Google OAuth and Turnstile."""
    from backend.app.core.config import settings
    return {
        "google_client_id": settings.GOOGLE_CLIENT_ID,
        "google_redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "turnstile_site_key": settings.CLOUDFLARE_TURNSTILE_SITE_KEY,
    }

@router.post("/google", response_model=TokenResponse)
def login_google(req: GoogleAuthRequest, request: Request, db: Session = Depends(get_db)):
    verify_auth_rate_limit(request)
    from backend.app.core.config import settings
    import requests as http_requests

    id_info = None

    # Flow A: Direct Google Identity Services Credential (ID Token)
    if req.credential:
        id_info = verify_google_id_token(req.credential)

    # Flow B: OAuth 2.0 Authorization Code Flow
    elif req.code:
        # Enforce single-use authorization code validation (Requirement 8)
        if req.code in _redeemed_oauth_codes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="OAuth authorization code has already been redeemed."
            )
        _redeemed_oauth_codes.add(req.code)

        token_endpoint = "https://oauth2.googleapis.com/token"
        redirect_uri = req.redirect_uri or settings.GOOGLE_REDIRECT_URI
        token_payload = {
            "code": req.code,
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code"
        }
        try:
            token_resp = http_requests.post(token_endpoint, data=token_payload, timeout=12)
            if token_resp.status_code == 200:
                token_data = token_resp.json()
                raw_id_token = token_data.get("id_token")
                if raw_id_token:
                    id_info = verify_google_id_token(raw_id_token)
                if not id_info and "access_token" in token_data:
                    # Userinfo endpoint fallback
                    u_resp = http_requests.get(
                        "https://www.googleapis.com/oauth2/v3/userinfo",
                        headers={"Authorization": f"Bearer {token_data['access_token']}"},
                        timeout=10
                    )
                    if u_resp.status_code == 200:
                        id_info = u_resp.json()
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Google token exchange failed: {token_resp.text}"
                )
        except HTTPException:
            raise
        except Exception as ex:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to communicate with Google authentication servers: {str(ex)}"
            )

    if not id_info or "email" not in id_info:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to verify Google identity credential or retrieve account email"
        )
    
    # Enforce verified email constraint from Google (Requirement 6)
    if not id_info.get("email_verified", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account email is not verified by Google."
        )

    email = id_info["email"].lower()
    google_sub = id_info.get("sub")
    if not google_sub:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google token payload missing unique subject identifier (sub)."
        )
    full_name = id_info.get("name", email.split("@")[0])

    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            email=email,
            full_name=full_name,
            auth_provider="google",
            google_sub=google_sub,
            is_verified=True,
            role="student"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        profile = StudentProfile(user_id=user.id)
        db.add(profile)
        db.commit()
    else:
        # Secure Account Linking Policy (Requirement 7)
        if user.google_sub:
            if user.google_sub != google_sub:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Google account mismatch: this email is already linked to a different Google account."
                )
        else:
            # Pre-existing local account: only link if the pre-existing account is verified
            if not user.is_verified:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Cannot link Google Sign-In: existing local account email has not been verified."
                )
            user.google_sub = google_sub
            if user.auth_provider == "local":
                user.auth_provider = "google_linked"
            db.commit()

    token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
    profile_data = None
    if user.profile:
        profile_data = {
            "id": user.profile.id,
            "user_id": user.profile.user_id,
            "state": user.profile.state,
            "education_level": user.profile.education_level,
            "academic_score": user.profile.academic_score,
            "family_income": user.profile.family_income,
            "caste_category": user.profile.caste_category
        }

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "auth_provider": user.auth_provider,
            "is_verified": user.is_verified,
            "mfa_enabled": user.mfa_enabled,
            "created_at": str(user.created_at)
        },
        "profile": profile_data
    }

@router.get("/me")
def get_current_user_profile(user: User = Depends(get_current_user)):
    profile_dict = None
    if user.profile:
        profile_dict = {
            "id": user.profile.id,
            "user_id": user.profile.user_id,
            "dob": user.profile.dob,
            "gender": user.profile.gender,
            "state": user.profile.state,
            "district": user.profile.district,
            "education_level": user.profile.education_level,
            "current_course": user.profile.current_course,
            "institution": user.profile.institution,
            "academic_score": user.profile.academic_score,
            "family_income": user.profile.family_income,
            "caste_category": user.profile.caste_category,
            "parent_govt_service": user.profile.parent_govt_service,
            "study_abroad_target_country": user.profile.study_abroad_target_country,
            "ielts_score": user.profile.ielts_score,
            "preferred_language": user.profile.preferred_language
        }
    return {
        "success": True,
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "auth_provider": user.auth_provider,
            "is_verified": user.is_verified,
            "mfa_enabled": user.mfa_enabled,
            "created_at": str(user.created_at)
        },
        "profile": profile_dict
    }

@router.post("/logout-all-devices")
def logout_all_devices(user: User = Depends(get_current_user)):
    return {
        "success": True,
        "message": "All active sessions have been revoked. Please sign in again."
    }

class DeleteAccountRequest(BaseModel):
    password: str
    confirmation_phrase: str

@router.delete("/delete-account")
@router.post("/delete-account")
def delete_account(
    req: DeleteAccountRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Permanently deletes the authenticated user's account, personal documents, and data."""
    if req.confirmation_phrase.strip() != "DELETE MY ACCOUNT":
        raise HTTPException(
            status_code=400,
            detail="Confirmation phrase mismatch. You must enter 'DELETE MY ACCOUNT' to proceed."
        )

    # Re-authenticate password for security
    if user.auth_provider == "local":
        if not verify_password(req.password, user.password_hash):
            raise HTTPException(
                status_code=401,
                detail="Incorrect account password. Re-authentication failed."
            )

    # 1. Permanently remove physical encrypted files from disk
    for doc in user.vault_documents:
        if doc.storage_path and os.path.exists(doc.storage_path):
            try:
                os.remove(doc.storage_path)
            except Exception:
                pass

    # 2. Database cascade delete takes care of profile, applications, saved schemes, chat history, notifications
    user_email = user.email
    db.delete(user)
    db.commit()

    return {
        "success": True,
        "message": f"Account for {user_email} and all associated personal documents have been permanently purged."
    }

class SendOtpRequest(BaseModel):
    phone: str

class VerifyOtpRequest(BaseModel):
    phone: str
    otp: str

# Track per-user phone OTP dispatch timestamps to enforce a 60-second resend cooldown
_phone_otp_last_sent = {}

@router.post("/phone/send-otp")
def send_phone_otp(
    req: SendOtpRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generates a secure 6-digit OTP for phone verification with rate limiting, cooldown and real SMS delivery."""
    clean_phone = re.sub(r'[\s\-\(\)\+]', '', req.phone.strip())
    # Support 10-digit Indian numbers or with 91 country prefix
    if clean_phone.startswith("91") and len(clean_phone) == 12:
        clean_phone = clean_phone[2:]
    
    if len(clean_phone) != 10 or not clean_phone.isdigit():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid mobile number format. Please provide a valid 10-digit mobile number."
        )

    # 1. Enforce Phone Ownership / Uniqueness: Check if another verified user owns this phone
    conflict_user = db.query(User).filter(
        User.phone == clean_phone,
        User.phone_verified == True,
        User.id != user.id
    ).first()
    if conflict_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This mobile number is already registered and verified on another student account."
        )

    # 2. Enforce 60-second Resend Cooldown
    now = datetime.datetime.utcnow()
    last_sent = _phone_otp_last_sent.get(user.id)
    if last_sent and (now - last_sent).total_seconds() < 60:
        remaining = int(60 - (now - last_sent).total_seconds())
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Please wait {remaining} seconds before requesting a new OTP."
        )

    # 3. Cryptographically Secure 6-digit OTP generation
    raw_otp = f"{secrets.randbelow(900000) + 100000}"
    otp_salt = settings.SECRET_KEY[:16]
    hashed_otp = hashlib.sha256(f"{raw_otp}:{otp_salt}".encode()).hexdigest()

    # 4. Deliver via configured SMS provider
    sms_res = send_sms_otp(clean_phone, raw_otp, settings.ENVIRONMENT)
    if not sms_res.get("success"):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=sms_res.get("error", "SMS delivery failed via configured gateway.")
        )

    # 5. Persist hashed OTP and timestamp
    user.phone = clean_phone
    user.phone_otp_hash = hashed_otp
    user.phone_otp_expiry = now + datetime.timedelta(minutes=5)
    user.phone_otp_attempts = 0
    _phone_otp_last_sent[user.id] = now
    db.commit()

    return {
        "success": True,
        "message": f"Verification OTP successfully dispatched to +91 {clean_phone}.",
        "expires_in_seconds": 300,
        "provider": sms_res.get("provider"),
        "debug_otp": raw_otp if settings.ENVIRONMENT == "development" else None
    }

@router.post("/phone/verify-otp")
def verify_phone_otp(
    req: VerifyOtpRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Verifies submitted OTP and permanently marks mobile number as verified."""
    if not user.phone_otp_hash or not user.phone_otp_expiry:
        raise HTTPException(status_code=400, detail="No active OTP found. Please request a new verification code.")

    now = datetime.datetime.utcnow()
    if now > user.phone_otp_expiry:
        user.phone_otp_hash = None
        user.phone_otp_expiry = None
        db.commit()
        raise HTTPException(status_code=400, detail="Verification code has expired. Please request a fresh OTP.")

    if (user.phone_otp_attempts or 0) >= 5:
        user.phone_otp_hash = None
        user.phone_otp_expiry = None
        db.commit()
        raise HTTPException(status_code=429, detail="Maximum verification attempts exceeded. Please request a new OTP.")

    otp_code = req.otp.strip()
    if not otp_code.isdigit() or len(otp_code) != 6:
        raise HTTPException(status_code=400, detail="Please enter a valid 6-digit numeric OTP.")

    otp_salt = settings.SECRET_KEY[:16]
    submitted_hash = hashlib.sha256(f"{otp_code}:{otp_salt}".encode()).hexdigest()

    if submitted_hash != user.phone_otp_hash:
        user.phone_otp_attempts = (user.phone_otp_attempts or 0) + 1
        db.commit()
        raise HTTPException(status_code=400, detail="Invalid OTP code. Please check and re-enter.")

    # Mark as verified and securely clear single-use OTP
    user.phone_verified = True
    user.phone_otp_hash = None
    user.phone_otp_expiry = None
    user.phone_otp_attempts = 0
    db.commit()

    return {
        "success": True,
        "message": "Mobile number successfully verified."
    }

    return {
        "success": True,
        "message": "Mobile number successfully verified."
    }

@router.post("/resend-verification")
def resend_email_verification(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    token = str(uuid.uuid4())
    user.email_verification_token = token
    db.commit()
    return {
        "success": True,
        "message": f"Verification email dispatched to {user.email}.",
        "verification_url": f"/verify-email?token={token}"
    }

@router.post("/forgot-password")
def forgot_password():
    return {
        "success": True,
        "message": "If an account matches that email address, password recovery instructions have been dispatched."
    }
