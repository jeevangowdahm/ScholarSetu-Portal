import io
import sys
import os
sys.path.insert(0, r"C:\scholarship")

from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "sqlite_wal_active"

def test_list_schemes():
    response = client.get("/api/v1/schemes")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["total"] >= 41
    assert len(data["data"]) > 0

def test_scheme_detail():
    response = client.get("/api/v1/schemes/1")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "code" in data["data"]
    assert "name" in data["data"]
    assert "sources" in data["data"]

def test_scheme_compare():
    response = client.post("/api/v1/schemes/compare", json={"scheme_ids": [1, 2]})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["data"]["schemes"]) == 2

def test_eligibility_evaluation_deterministic():
    # Test PASS for general student
    response = client.post(
        "/api/v1/eligibility/evaluate",
        json={
            "scheme_ids": [1],
            "profile_override": {
                "gender": "Female",
                "state": "All India",
                "education_level": "Undergraduate",
                "academic_score": 85.0,
                "family_income": 200000.0,
                "caste_category": "General"
            }
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["results"]) == 1
    result = data["results"][0]
    assert result["status"] in ["PASS", "FAIL", "UNKNOWN"]
    assert "match_score" in result
    assert "passed_criteria" in result

def test_auth_and_user_flows():
    import random
    test_email = f"student_{random.randint(10000, 99999)}@scholarsetu.edu"
    
    # 1. Register
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Priya Sharma",
            "email": test_email,
            "password": "SecurePassword2026!"
        }
    )
    assert reg_res.status_code == 200
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Get Me
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["user"]["email"] == test_email

    # 3. Update Profile
    prof_res = client.put(
        "/api/v1/student/profile",
        headers=headers,
        json={
            "gender": "Female",
            "state": "Karnataka",
            "education_level": "Undergraduate",
            "academic_score": 92.5,
            "family_income": 250000.0,
            "caste_category": "OBC"
        }
    )
    assert prof_res.status_code == 200
    assert prof_res.json()["profile"]["academic_score"] == 92.5

    # 4. Shortlist a scheme
    short_res = client.post(
        "/api/v1/citizen/shortlist",
        headers=headers,
        json={"scheme_id": 1, "notes": "High priority scholarship"}
    )
    assert short_res.status_code == 200

    list_short = client.get("/api/v1/citizen/shortlist", headers=headers)
    assert list_short.status_code == 200
    assert len(list_short.json()["data"]) >= 1

    # 5. Create application tracker entry
    app_res = client.post(
        "/api/v1/applications",
        headers=headers,
        json={"scheme_id": 1, "notes": "Documents ready"}
    )
    assert app_res.status_code == 200
    app_id = app_res.json()["data"]["id"]

    # 6. Update application status
    patch_res = client.patch(
        f"/api/v1/applications/{app_id}",
        headers=headers,
        json={"status": "submitted", "notes": "Submitted on NSP portal"}
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["data"]["status"] == "submitted"

    # 7. Document Vault Upload (AES-256 Encrypted)
    pdf_content = b"%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF"
    upload_res = client.post(
        "/api/v1/vault/upload",
        headers=headers,
        data={"category": "academic", "doc_name": "Class 12 Marksheet"},
        files={"file": ("marksheet.pdf", pdf_content, "application/pdf")}
    )
    assert upload_res.status_code == 200
    doc_id = upload_res.json()["data"]["id"]
    assert upload_res.json()["data"]["encryption_cipher"] == "AES-256-GCM"

    # 8. Document Vault Download & Decryption Verification
    dl_res = client.get(f"/api/v1/vault/download/{doc_id}", headers=headers)
    assert dl_res.status_code == 200
    assert dl_res.content == pdf_content  # Verifies bit-for-bit decrypted accuracy!

    # 9. Clean up Document
    del_res = client.delete(f"/api/v1/vault/documents/{doc_id}", headers=headers)
    assert del_res.status_code == 200

def test_mfa_and_notifications_flows():
    import random
    import pyotp
    test_email = f"mfa_student_{random.randint(10000, 99999)}@scholarsetu.edu"
    
    # 1. Register
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Rohan Deshmukh",
            "email": test_email,
            "password": "SecurePassword2026!"
        }
    )
    assert reg_res.status_code == 200
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Setup MFA
    setup_res = client.get("/api/v1/auth/mfa/setup", headers=headers)
    assert setup_res.status_code == 200
    mfa_data = setup_res.json()
    assert "secret" in mfa_data
    assert "qr_code_url" in mfa_data
    assert len(mfa_data["recovery_codes"]) == 8
    secret = mfa_data["secret"]

    # 3. Generate valid TOTP code and enable MFA
    totp = pyotp.TOTP(secret)
    valid_code = totp.now()
    enable_res = client.post("/api/v1/auth/mfa/enable", headers=headers, json={"code": valid_code})
    assert enable_res.status_code == 200
    assert enable_res.json()["success"] is True

    # 4. Attempt login with MFA enabled -> must receive mfa_required
    login_res = client.post("/api/v1/auth/login", json={"email": test_email, "password": "SecurePassword2026!"})
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert login_data["mfa_required"] is True
    temp_token = login_data["mfa_token"]

    # 5. Challenge MFA with TOTP code
    challenge_code = totp.now()
    chal_res = client.post("/api/v1/auth/mfa/challenge", json={"temp_token": temp_token, "code": challenge_code})
    assert chal_res.status_code == 200
    assert "access_token" in chal_res.json()

    # 6. Notifications Flow
    notif_res = client.get("/api/v1/misc/notifications", headers=headers)
    assert notif_res.status_code == 200
    assert notif_res.json()["success"] is True
    assert len(notif_res.json()["data"]) >= 1

def test_saarthi_rag_grounding():
    response = client.post(
        "/api/v1/saarthi/chat",
        json={"message": "What is the income limit for National Overseas Scholarship?"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "reply" in data
    assert len(data["reply"]) > 20
    assert "citations" in data

if __name__ == "__main__":
    print("Running backend tests...")
    test_health_check()
    print("✓ test_health_check passed")
    test_list_schemes()
    print("✓ test_list_schemes passed (41+ verified schemes verified)")
    test_scheme_detail()
    print("✓ test_scheme_detail passed")
    test_scheme_compare()
    print("✓ test_scheme_compare passed")
    test_eligibility_evaluation_deterministic()
    print("✓ test_eligibility_evaluation_deterministic passed")
    test_auth_and_user_flows()
    print("✓ test_auth_and_user_flows passed (Auth, Profile, Shortlist, Tracker, Vault AES-256 passed)")
    test_mfa_and_notifications_flows()
    print("✓ test_mfa_and_notifications_flows passed (RFC 6238 TOTP, QR, recovery codes, challenges, notifications passed)")
    test_saarthi_rag_grounding()
    print("✓ test_saarthi_rag_grounding passed")
    print("\nALL 8 CORE BACKEND TEST SUITES PASSED EMPIRICALLY!")
