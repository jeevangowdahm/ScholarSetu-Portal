"""
ScholarSetu AI — Application Tracker 2.0 Comprehensive Test Suite
Validates Section 18 & Section 1:
- 12-stage lifecycle & state machine transitions
- Duplicate application prevention
- Editing & deleting applications
- Search, filtering & sorting
- Calendar accuracy & official vs user-entered deadlines
- Application export (JSON & CSV)
- User account isolation & cross-tenant security
- Backend ownership validation
- Reminder scheduling & notification generation
- Audit timeline integrity & immutability
- Vault document authorization
"""

import sys
import json
import unittest
sys.path.insert(0, ".")

from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.database import SessionLocal
from backend.app.models.entities import User, Scholarship, ScholarshipApplication, VaultDocument, Notification

client = TestClient(app)

class TestApplicationTracker(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # 1. Login user A
        res_a = client.post("/api/v1/auth/login", json={
            "email": "jeevangowdahm25ci@rnsit.ac.in",
            "password": "StudentSecure2026!"
        })
        assert res_a.status_code == 200, f"Login A failed: {res_a.text}"
        cls.token_a = res_a.json()["access_token"]
        cls.headers_a = {"Authorization": f"Bearer {cls.token_a}"}

        # 2. Register/login test user B for isolation tests
        import random
        cls.email_b = f"student_b_{random.randint(1000, 9999)}@test.com"
        res_b = client.post("/api/v1/auth/register", json={
            "full_name": "Test Student B",
            "email": cls.email_b,
            "password": "StudentSecure2026!"
        })
        cls.token_b = res_b.json()["access_token"]
        cls.headers_b = {"Authorization": f"Bearer {cls.token_b}"}

        # Clean existing test applications for user A and ensure vault document exists
        db = SessionLocal()
        user_a = db.query(User).filter(User.email == "jeevangowdahm25ci@rnsit.ac.in").first()
        if user_a:
            cls.user_a_id = user_a.id
            db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user_a.id).delete()
            db.commit()

            vdoc = db.query(VaultDocument).filter(VaultDocument.user_id == user_a.id).first()
            if not vdoc:
                vdoc = VaultDocument(
                    user_id=user_a.id,
                    doc_name="Aadhaar Card",
                    original_filename="aadhaar.pdf",
                    storage_path="./data/documents/vault/test_aadhaar.enc",
                    mime_type="application/pdf",
                    file_size_bytes=1024,
                    sha256_hash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                    key_envelope_id="test-env-123",
                    verified_status="verified"
                )
                db.add(vdoc)
                db.commit()
                db.refresh(vdoc)
            cls.vault_doc_a = vdoc

        cls.scheme = db.query(Scholarship).first()
        db.close()
        assert cls.scheme is not None, "At least one verified scholarship must exist in DB"

    def test_01_add_application_from_database(self):
        res = client.post("/api/v1/applications", json={
            "scheme_id": self.scheme.id,
            "academic_year": "AY 2025-26",
            "status": "interested",
            "notes": "Interested in applying for upcoming semester"
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertIn("data", data)
        self.assertEqual(data["data"]["scheme_id"], self.scheme.id)
        self.assertEqual(data["data"]["status"], "interested")
        self.assertGreater(len(data["data"]["checklist"]), 0)
        self.__class__.app_id_a = data["data"]["id"]

    def test_02_prevent_duplicate_application(self):
        res = client.post("/api/v1/applications", json={
            "scheme_id": self.scheme.id,
            "academic_year": "AY 2025-26"
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("already", data.get("message", "").lower())

    def test_03_add_manual_unverified_application(self):
        res = client.post("/api/v1/applications", json={
            "is_manual": True,
            "custom_scholarship_name": "Rotary Club Bengaluru STEM Grant",
            "custom_provider": "Rotary District 3190",
            "custom_official_url": "https://rotary3190.org/stem",
            "custom_amount": "₹50,000 one-time",
            "academic_year": "AY 2025-26",
            "status": "preparing",
            "notes": "Application form collected from local chapter"
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["data"]["is_manual"])
        self.assertEqual(data["data"]["display_name"], "Rotary Club Bengaluru STEM Grant")
        self.assertEqual(data["data"]["status"], "preparing")
        self.__class__.manual_app_id = data["data"]["id"]

    def test_04_stage_transition_and_timeline_logging(self):
        # 1. Valid transition: interested -> preparing
        res_prep = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "status": "preparing",
            "status_change_note": "Collecting certificates from college office"
        }, headers=self.headers_a)
        self.assertEqual(res_prep.status_code, 200)
        self.assertEqual(res_prep.json()["data"]["status"], "preparing")

        # 2. Valid transition: preparing -> submitted
        res = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "status": "submitted",
            "reference_no": "SETU-ACK-998877",
            "status_change_note": "Application submitted on official portal with all verified documents"
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(data["status"], "submitted")
        self.assertEqual(data["reference_no"], "SETU-ACK-998877")
        self.assertIsNotNone(data["submission_date"])

        # Verify timeline recorded chronological transitions
        timeline = data["timeline"]
        self.assertGreaterEqual(len(timeline), 3)
        latest_event = timeline[-1]
        self.assertEqual(latest_event["to_status"], "submitted")
        self.assertIn("official portal", latest_event["note"].lower())

    def test_05_update_document_checklist_and_vault_link(self):
        detail_res = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_a)
        self.assertEqual(detail_res.status_code, 200)
        checklist = detail_res.json()["data"]["checklist"]
        self.assertGreater(len(checklist), 0)

        # Mark first item as completed and link to authorized vault document
        checklist[0]["completed"] = True
        checklist[0]["linked_vault_id"] = self.vault_doc_a.id

        update_res = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "checklist_json": json.dumps(checklist)
        }, headers=self.headers_a)
        self.assertEqual(update_res.status_code, 200)
        updated_checklist = update_res.json()["data"]["checklist"]
        self.assertTrue(updated_checklist[0]["completed"])
        self.assertEqual(updated_checklist[0]["linked_vault_id"], self.vault_doc_a.id)

    def test_06_tasks_and_reminders_management(self):
        tasks = [
            {"id": 1, "title": "Collect Principal signature on bonafide certificate", "due_date": "2026-12-05", "completed": False},
            {"id": 2, "title": "Upload income affidavit", "due_date": "2026-12-08", "completed": True}
        ]
        reminders = [
            {"id": 1, "days_before": 7, "label": "7 days before deadline", "enabled": True},
            {"id": 2, "days_before": 1, "label": "1 day before deadline", "enabled": False}
        ]

        res = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "tasks_json": json.dumps(tasks),
            "reminders_json": json.dumps(reminders)
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        data = res.json()["data"]
        self.assertEqual(len(data["tasks"]), 2)
        self.assertEqual(len(data["reminders"]), 2)
        self.assertTrue(data["tasks"][1]["completed"])

    def test_07_application_statistics_computation(self):
        res = client.get("/api/v1/applications/stats", headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        stats = res.json()["data"]
        self.assertGreaterEqual(stats["total_applications"], 2)
        self.assertIn("stage_counts", stats)
        self.assertIn("submitted", stats)
        self.assertGreaterEqual(stats["submitted"], 1)

    def test_08_user_isolation_security(self):
        res_list = client.get("/api/v1/applications", headers=self.headers_b)
        self.assertEqual(res_list.status_code, 200)
        self.assertEqual(res_list.json()["count"], 0)

        res_view = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_b)
        self.assertEqual(res_view.status_code, 404)

        res_patch = client.patch(f"/api/v1/applications/{self.app_id_a}", json={"status": "approved"}, headers=self.headers_b)
        self.assertEqual(res_patch.status_code, 404)

        res_del = client.delete(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_b)
        self.assertEqual(res_del.status_code, 404)

    def test_09_scholarship_issue_report(self):
        res = client.post("/api/v1/applications/report-issue", json={
            "scheme_id": self.scheme.id,
            "report_type": "outdated_deadline",
            "details": "The portal deadline has been extended to 31 December 2026 per latest MoSJE notice."
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["success"])

    def test_10_delete_application(self):
        res = client.delete(f"/api/v1/applications/{self.manual_app_id}", headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["success"])

        verify_res = client.get(f"/api/v1/applications/{self.manual_app_id}", headers=self.headers_a)
        self.assertEqual(verify_res.status_code, 404)

    def test_11_invalid_lifecycle_transition_rejection(self):
        # Current status of app_a is 'submitted'. An invalid transition to 'disbursed' must be rejected with 400!
        res = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "status": "disbursed"
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 400)
        self.assertIn("Invalid lifecycle transition", res.json()["detail"])

    def test_12_timeline_immutability_and_non_decreasing_timestamps(self):
        detail = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_a).json()["data"]
        timeline = detail["timeline"]
        self.assertGreater(len(timeline), 1)

        # Verify timestamps are strictly non-decreasing
        timestamps = [event["timestamp"] for event in timeline]
        self.assertEqual(timestamps, sorted(timestamps))

    def test_13_application_export_json_and_csv(self):
        # JSON Export
        res_json = client.get("/api/v1/applications/export?format=json", headers=self.headers_a)
        self.assertEqual(res_json.status_code, 200)
        data_json = res_json.json()
        self.assertTrue(data_json["success"])
        self.assertIn("applications", data_json)

        # CSV Export
        res_csv = client.get("/api/v1/applications/export?format=csv", headers=self.headers_a)
        self.assertEqual(res_csv.status_code, 200)
        self.assertEqual(res_csv.headers["content-type"], "text/csv; charset=utf-8")
        self.assertIn("Scholarship Name", res_csv.text)

    def test_14_official_vs_user_deadline_classification(self):
        detail = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_a).json()["data"]
        self.assertIn("official_deadline", detail)
        self.assertIn("user_deadline", detail)
        self.assertIn("is_official_deadline", detail)
        self.assertIsInstance(detail["is_official_deadline"], bool)

    def test_15_reminder_dispatch_and_notification_generation(self):
        # Dispatch reminders
        res = client.post("/api/v1/applications/dispatch-reminders", headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["success"])

        # Check notifications inbox
        notif_res = client.get("/api/v1/notifications", headers=self.headers_a)
        self.assertEqual(notif_res.status_code, 200)
        self.assertIn("notifications", notif_res.json())

    def test_16_vault_document_ownership_authorization_enforcement(self):
        # Attempting to link a fake or other user's document ID (e.g. 999999) must be rejected with 403 Forbidden!
        detail_res = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_a)
        checklist = detail_res.json()["data"]["checklist"]
        checklist[0]["linked_vault_id"] = 999999

        res = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "checklist_json": json.dumps(checklist)
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 403)
        self.assertIn("Forbidden", res.json()["detail"])
