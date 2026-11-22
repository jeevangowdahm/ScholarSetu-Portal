"""
ScholarSetu AI — Application Tracker 2.0 Comprehensive Test Suite
Validates Section 18I: 12-stage lifecycle, document checklists, tasks, reminders,
user isolation, and manual/verified application tracking.
"""

import sys
import unittest
sys.path.insert(0, ".")

from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.database import SessionLocal
from backend.app.models.entities import User, Scholarship, ScholarshipApplication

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

        # Clean existing test applications for user A
        db = SessionLocal()
        user_a = db.query(User).filter(User.email == "jeevangowdahm25ci@rnsit.ac.in").first()
        if user_a:
            db.query(ScholarshipApplication).filter(ScholarshipApplication.user_id == user_a.id).delete()
            db.commit()
        cls.scheme = db.query(Scholarship).first()
        db.close()
        assert cls.scheme is not None, "At least one verified scholarship must exist in DB"

    def test_01_add_application_from_database(self):
        # Clean any existing applications for this scheme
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
        # Ensure default checklist initialized
        self.assertGreater(len(data["data"]["checklist"]), 0)
        self.__class__.app_id_a = data["data"]["id"]

    def test_02_prevent_duplicate_application(self):
        # Trying to add the same scheme for the same user in same cycle returns existing without duplicating
        res = client.post("/api/v1/applications", json={
            "scheme_id": self.scheme.id,
            "academic_year": "AY 2025-26"
        }, headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        # Message indicates already tracked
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
        # Move from interested -> submitted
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

        # Verify timeline recorded previous status and timestamp
        timeline = data["timeline"]
        self.assertGreaterEqual(len(timeline), 2)
        latest_event = timeline[-1]
        self.assertEqual(latest_event["to_status"], "submitted")
        self.assertIn("official portal", latest_event["note"].lower())

    def test_05_update_document_checklist_and_vault_link(self):
        # Fetch detail first
        detail_res = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_a)
        self.assertEqual(detail_res.status_code, 200)
        checklist = detail_res.json()["data"]["checklist"]
        self.assertGreater(len(checklist), 0)

        # Mark first item as completed and link to vault
        checklist[0]["completed"] = True
        checklist[0]["linked_vault_id"] = 101

        import json
        update_res = client.patch(f"/api/v1/applications/{self.app_id_a}", json={
            "checklist_json": json.dumps(checklist)
        }, headers=self.headers_a)
        self.assertEqual(update_res.status_code, 200)
        updated_checklist = update_res.json()["data"]["checklist"]
        self.assertTrue(updated_checklist[0]["completed"])
        self.assertEqual(updated_checklist[0]["linked_vault_id"], 101)

    def test_06_tasks_and_reminders_management(self):
        import json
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
        # User B should NOT be able to see or edit User A's applications
        res_list = client.get("/api/v1/applications", headers=self.headers_b)
        self.assertEqual(res_list.status_code, 200)
        # User B has no applications yet
        self.assertEqual(res_list.json()["count"], 0)

        # User B attempting to view User A's application by ID gets 404/Access Denied
        res_view = client.get(f"/api/v1/applications/{self.app_id_a}", headers=self.headers_b)
        self.assertEqual(res_view.status_code, 404)

        # User B attempting to update User A's application gets 404/Access Denied
        res_patch = client.patch(f"/api/v1/applications/{self.app_id_a}", json={"status": "approved"}, headers=self.headers_b)
        self.assertEqual(res_patch.status_code, 404)

        # User B attempting to delete User A's application gets 404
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
        # Delete manual app
        res = client.delete(f"/api/v1/applications/{self.manual_app_id}", headers=self.headers_a)
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["success"])

        # Verify it is gone
        verify_res = client.get(f"/api/v1/applications/{self.manual_app_id}", headers=self.headers_a)
        self.assertEqual(verify_res.status_code, 404)

if __name__ == "__main__":
    unittest.main()
