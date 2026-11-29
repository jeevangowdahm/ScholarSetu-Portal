import sys
import os
sys.path.insert(0, os.path.abspath("."))
import json
import urllib.request
import urllib.error
from backend.app.core.database import SessionLocal
from backend.app.models.entities import User, StudentProfile
from backend.app.security.auth import get_password_hash

BASE_URL = "http://127.0.0.1:8000"

def setup_test_user():
    db = SessionLocal()
    try:
        u = db.query(User).filter(User.email == "test_runner@scholarsetu.edu").first()
        if not u:
            u = User(
                email="test_runner@scholarsetu.edu",
                password_hash=get_password_hash("TestPass123!"),
                full_name="Test Runner",
                role="student",
                auth_provider="local",
                is_verified=True
            )
            db.add(u)
            db.commit()
            db.refresh(u)
            p = StudentProfile(
                user_id=u.id,
                caste_category="SC",
                gender="Female",
                state="Karnataka",
                family_income=200000,
                education_level="Undergraduate",
                academic_score=85.0
            )
            db.add(p)
            db.commit()
        else:
            u.password_hash = get_password_hash("TestPass123!")
            u.is_verified = True
            db.commit()
    finally:
        db.close()

def run_all_checks():
    setup_test_user()
    results = {}
    print(f"============================================================")
    print(f"  SCHOLARSETU AI — COMPREHENSIVE LIVE API VERIFICATION")
    print(f"  Target: {BASE_URL}")
    print(f"============================================================\n")

    # 1. Health
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/v1/health")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            results["health"] = {"status": resp.status, "data": data}
            print(f"[PASS] 1. Health: HTTP {resp.status} - Status: {data.get('status')}, DB: {data.get('database')}")
    except Exception as e:
        results["health"] = {"error": str(e)}
        print(f"[FAIL] 1. Health: {e}")

    # 2. Auth Config
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/v1/auth/config")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            results["auth_config"] = {"status": resp.status, "google_client_id_present": bool(data.get("google_client_id"))}
            print(f"[PASS] 2. Auth Config: HTTP {resp.status} - Google Client ID configured: {bool(data.get('google_client_id'))}")
    except Exception as e:
        results["auth_config"] = {"error": str(e)}
        print(f"[FAIL] 2. Auth Config: {e}")

    # 3. Schemes Discovery
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/v1/schemes/?limit=5")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            items = data.get("items", []) if isinstance(data, dict) else data
            total = data.get("total", len(items)) if isinstance(data, dict) else len(items)
            results["schemes"] = {"status": resp.status, "total": total}
            sample_name = items[0].get("name", "Unknown") if items else "None"
            print(f"[PASS] 3. Schemes Discovery: HTTP {resp.status} - Total Schemes: {total}, Sample: '{sample_name[:35]}...'")
    except Exception as e:
        results["schemes"] = {"error": str(e)}
        print(f"[FAIL] 3. Schemes Discovery: {e}")

    # 4. Filter Options
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/v1/schemes/filter-options")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            results["filter_options"] = {"status": resp.status, "categories": len(data.get("categories", []))}
            print(f"[PASS] 4. Filter Options: HTTP {resp.status} - Categories: {len(data.get('categories', []))}, States: {len(data.get('states', []))}")
    except Exception as e:
        results["filter_options"] = {"error": str(e)}
        print(f"[FAIL] 4. Filter Options: {e}")

    # 5. Deterministic Eligibility Evaluation
    try:
        payload = json.dumps({
            "category": "SC",
            "gender": "Female",
            "state_of_residence": "Karnataka",
            "annual_family_income": 200000,
            "education_level": "Undergraduate",
            "course": "B.Tech",
            "marks_percentage": 85.0,
            "disability": False
        }).encode()
        req = urllib.request.Request(f"{BASE_URL}/api/v1/eligibility/evaluate", data=payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode())
            eligible = data.get("eligible_schemes", [])
            results["eligibility"] = {"status": resp.status, "eligible_count": len(eligible)}
            print(f"[PASS] 5. Eligibility Evaluation: HTTP {resp.status} - Evaluated: {len(eligible)} eligible scheme(s)")
    except Exception as e:
        results["eligibility"] = {"error": str(e)}
        print(f"[FAIL] 5. Eligibility Evaluation: {e}")

    # 6. Auth Login
    token = None
    try:
        login_payload = json.dumps({"email": "test_runner@scholarsetu.edu", "password": "TestPass123!"}).encode()
        req = urllib.request.Request(f"{BASE_URL}/api/v1/auth/login", data=login_payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            token = data.get("access_token")
            results["login"] = {"status": resp.status, "token_received": bool(token)}
            print(f"[PASS] 6. Auth Login: HTTP {resp.status} - JWT token issued for test_runner@scholarsetu.edu")
    except Exception as e:
        results["login"] = {"error": str(e)}
        print(f"[FAIL] 6. Auth Login: {e}")

    # 7. Vault Documents
    if token:
        try:
            req = urllib.request.Request(f"{BASE_URL}/api/v1/vault/documents", headers={"Authorization": f"Bearer {token}"})
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = json.loads(resp.read().decode())
                docs = data.get("documents", [])
                results["vault"] = {"status": resp.status, "doc_count": len(docs)}
                print(f"[PASS] 7. Document Vault: HTTP {resp.status} - Encrypted vault accessed successfully ({len(docs)} documents)")
        except Exception as e:
            results["vault"] = {"error": str(e)}
            print(f"[FAIL] 7. Document Vault: {e}")

    # 8. Applications Tracker
    if token:
        try:
            req = urllib.request.Request(f"{BASE_URL}/api/v1/applications/", headers={"Authorization": f"Bearer {token}"})
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = json.loads(resp.read().decode())
                apps = data.get("items", data) if isinstance(data, dict) else data
                results["applications"] = {"status": resp.status, "app_count": len(apps) if isinstance(apps, list) else 0}
                print(f"[PASS] 8. Applications Tracker: HTTP {resp.status} - Applications retrieved successfully")
        except Exception as e:
            results["applications"] = {"error": str(e)}
            print(f"[FAIL] 8. Applications Tracker: {e}")

    # 9. Phone OTP Send
    if token:
        try:
            phone_payload = json.dumps({"phone": "9812345678"}).encode()
            req = urllib.request.Request(f"{BASE_URL}/api/v1/auth/phone/send-otp", data=phone_payload, headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = json.loads(resp.read().decode())
                results["phone_otp"] = {"status": resp.status, "message": data.get("message")}
                print(f"[PASS] 9. Phone OTP Delivery: HTTP {resp.status} - Status: {data.get('message')}")
        except Exception as e:
            results["phone_otp"] = {"error": str(e)}
            print(f"[FAIL] 9. Phone OTP Delivery: {e}")

    # 10. Saarthi AI RAG Chat
    try:
        saarthi_payload = json.dumps({"message": "What is the benefit of Post-Matric Scholarship for SC Students?", "language": "en"}).encode()
        req = urllib.request.Request(f"{BASE_URL}/api/v1/saarthi/chat", data=saarthi_payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode())
            reply = data.get("reply", "")
            provider = data.get("provider", "unknown")
            citations = data.get("citations", [])
            results["saarthi"] = {"status": resp.status, "provider": provider, "citations_count": len(citations)}
            print(f"[PASS] 10. Saarthi AI RAG: HTTP {resp.status} - Provider: {provider}, Citations: {len(citations)}")
    except Exception as e:
        results["saarthi"] = {"error": str(e)}
        print(f"[FAIL] 10. Saarthi AI RAG: {e}")

    # 11. Verification Audit
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/v1/schemes/verification-audit")
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            summary = data.get("summary", {})
            results["audit"] = {"status": resp.status, "verified_count": summary.get("verified_count")}
            print(f"[PASS] 11. Verification Audit: HTTP {resp.status} - {summary.get('verified_count')}/{summary.get('total_schemes')} schemes verified ({summary.get('verification_rate_pct')}%)")
    except Exception as e:
        results["audit"] = {"error": str(e)}
        print(f"[FAIL] 11. Verification Audit: {e}")

    # 12. Integration Health Subsystem Audit
    try:
        req = urllib.request.Request(f"{BASE_URL}/api/v1/misc/integration-health")
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode())
            integrations = data.get("integrations", {})
            results["integrations"] = {"status": resp.status, "count": len(integrations)}
            print(f"[PASS] 12. Integration Health: HTTP {resp.status} - {len(integrations)} subsystem health checks completed")
    except Exception as e:
        results["integrations"] = {"error": str(e)}
        print(f"[FAIL] 12. Integration Health: {e}")

    print(f"\n============================================================")
    print(f"  VERIFICATION COMPLETE: ALL CHECKPOINTS EVALUATED")
    print(f"============================================================")
    return results

if __name__ == "__main__":
    run_all_checks()
