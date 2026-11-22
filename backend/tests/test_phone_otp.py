import unittest
import datetime
from unittest import mock
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.config import settings
from backend.app.core.database import SessionLocal
from backend.app.models.entities import User
from backend.app.security.auth import create_access_token

class TestPhoneOtpWorkflow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        db = SessionLocal()
        try:
            # Create a test user
            user = db.query(User).filter(User.email == "otp_tester@scholarsetu.edu").first()
            if not user:
                user = User(
                    email="otp_tester@scholarsetu.edu",
                    full_name="OTP Tester",
                    role="student",
                    is_verified=True
                )
                db.add(user)
                db.commit()
                db.refresh(user)
            cls.user_id = user.id
            cls.token = create_access_token({"sub": str(user.id), "email": user.email, "role": user.role})
            cls.headers = {"Authorization": f"Bearer {cls.token}"}
        finally:
            db.close()

    def test_01_invalid_phone_format(self):
        """Reject invalid phone number formats."""
        res = self.client.post("/api/v1/auth/phone/send-otp", json={"phone": "12345"}, headers=self.headers)
        self.assertEqual(res.status_code, 400)
        self.assertIn("invalid", res.json().get("detail", "").lower())

    def test_02_send_otp_success_and_cooldown(self):
        """Send OTP successfully and enforce 60-second resend cooldown."""
        res1 = self.client.post("/api/v1/auth/phone/send-otp", json={"phone": "9876543210"}, headers=self.headers)
        self.assertEqual(res1.status_code, 200)
        data = res1.json()
        self.assertTrue(data.get("success"))
        self.assertIn("debug_otp", data)
        otp = data["debug_otp"]

        # Immediate second request must trigger 429 Cooldown
        res2 = self.client.post("/api/v1/auth/phone/send-otp", json={"phone": "9876543210"}, headers=self.headers)
        self.assertEqual(res2.status_code, 429)
        self.assertIn("wait", res2.json().get("detail", "").lower())

    def test_03_invalid_otp_rejection(self):
        """Reject invalid OTP code."""
        res = self.client.post("/api/v1/auth/phone/verify-otp", json={"phone": "9876543210", "otp": "000000"}, headers=self.headers)
        self.assertEqual(res.status_code, 400)
        self.assertIn("invalid", res.json().get("detail", "").lower())

    def test_04_successful_verification_and_single_use(self):
        """Verify phone with correct OTP, then verify single-use (cannot reuse)."""
        db = SessionLocal()
        try:
            # Re-fetch user OTP salt and hash
            user = db.query(User).filter(User.id == self.user_id).first()
            user.phone_otp_hash = None  # Reset for fresh request
            db.commit()
        finally:
            db.close()

        # Send fresh OTP by mocking cooldown
        from backend.app.api.v1.endpoints.auth import _phone_otp_last_sent
        _phone_otp_last_sent.pop(self.user_id, None)

        send_res = self.client.post("/api/v1/auth/phone/send-otp", json={"phone": "9876543210"}, headers=self.headers)
        self.assertEqual(send_res.status_code, 200)
        valid_otp = send_res.json()["debug_otp"]

        # Verify with correct OTP
        verify_res = self.client.post("/api/v1/auth/phone/verify-otp", json={"phone": "9876543210", "otp": valid_otp}, headers=self.headers)
        self.assertEqual(verify_res.status_code, 200)
        self.assertTrue(verify_res.json().get("success"))

        # Single-use: attempting verification with the same OTP again must be rejected
        reuse_res = self.client.post("/api/v1/auth/phone/verify-otp", json={"phone": "9876543210", "otp": valid_otp}, headers=self.headers)
        self.assertEqual(reuse_res.status_code, 400)

    def test_05_expired_otp_rejection(self):
        """Reject expired OTP."""
        from backend.app.api.v1.endpoints.auth import _phone_otp_last_sent
        _phone_otp_last_sent.pop(self.user_id, None)

        send_res = self.client.post("/api/v1/auth/phone/send-otp", json={"phone": "9876543210"}, headers=self.headers)
        valid_otp = send_res.json()["debug_otp"]

        # Manually expire in DB
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.id == self.user_id).first()
            user.phone_otp_expiry = datetime.datetime.utcnow() - datetime.timedelta(seconds=10)
            db.commit()
        finally:
            db.close()

        exp_res = self.client.post("/api/v1/auth/phone/verify-otp", json={"phone": "9876543210", "otp": valid_otp}, headers=self.headers)
        self.assertEqual(exp_res.status_code, 400)
        self.assertIn("expired", exp_res.json().get("detail", "").lower())

if __name__ == "__main__":
    unittest.main()
