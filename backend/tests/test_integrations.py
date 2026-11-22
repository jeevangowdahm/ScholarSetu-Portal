import os
import unittest
from unittest import mock
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.config import settings
from backend.app.core.database import SessionLocal
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from backend.app.services.saarthi_rag import ask_saarthi, call_gemini_llm

class TestIntegrationsAndCredentials(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_01_verification_audit_endpoint(self):
        """Verify GET /api/v1/schemes/verification-audit returns valid schema and metrics."""
        response = self.client.get("/api/v1/schemes/verification-audit")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data.get("success"))
        summary = data.get("summary", {})
        self.assertGreaterEqual(summary.get("total_schemes", 0), 40)
        self.assertGreaterEqual(summary.get("verified_count", 0), 40)
        self.assertGreaterEqual(summary.get("verification_rate_pct", 0), 90.0)
        self.assertIn("AY 2025-26", summary.get("academic_cycles_covered", []))
        schemes = data.get("schemes", [])
        self.assertGreaterEqual(len(schemes), 40)
        first = schemes[0]
        self.assertIn("code", first)
        self.assertIn("official_url", first)
        self.assertIn("guideline_clause_locator", first)

    def test_02_integration_health_endpoint(self):
        """Verify GET /api/v1/misc/integration-health returns structured audit statuses."""
        response = self.client.get("/api/v1/misc/integration-health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data.get("success"))
        integrations = data.get("integrations", {})
        
        # Verify required integration checks exist
        self.assertIn("supabase", integrations)
        self.assertIn("groq_ai", integrations)
        self.assertIn("gemini_ai", integrations)
        self.assertIn("ai_fallback_mechanism", integrations)
        self.assertIn("google_oauth", integrations)
        self.assertIn("cloudflare_turnstile", integrations)
        self.assertIn("vault_cryptography", integrations)
        self.assertIn("email_sms_delivery", integrations)
        self.assertIn("secrets_audit", integrations)

        # Check status codes are valid standard values
        valid_statuses = {"VERIFIED", "PARTIALLY VERIFIED", "FAILED", "NOT CONFIGURED", "BLOCKED", "NOT TESTED"}
        for key, val in integrations.items():
            status = val.get("status")
            self.assertIn(status, valid_statuses, f"Invalid status {status} for {key}")

    def test_03_vault_aes256_gcm_cryptography(self):
        """Verify AES-256-GCM authenticated cipher encrypt/decrypt roundtrip."""
        key_hex = settings.VAULT_ENCRYPTION_KEY
        self.assertEqual(len(key_hex), 64, "Key must be exactly 32 bytes (64 hex characters)")
        key_bytes = bytes.fromhex(key_hex)
        aesgcm = AESGCM(key_bytes)
        
        test_payload = b"ScholarSetu-Student-Document-Vault-Integrity-Payload-2026"
        nonce = os.urandom(12)
        ciphertext = aesgcm.encrypt(nonce, test_payload, None)
        
        decrypted = aesgcm.decrypt(nonce, ciphertext, None)
        self.assertEqual(decrypted, test_payload)

    def test_04_gemini_live_or_fallback(self):
        """Verify Saarthi AI dual-engine generates a grounded answer."""
        db = SessionLocal()
        try:
            result = ask_saarthi(
                db=db,
                user_message="What is the benefit of Post-Matric Scholarship for SC Students?",
                language="en"
            )
            self.assertTrue(result.get("reply"))
            provider_str = result.get("provider", "").lower()
            self.assertTrue(
                any(p in provider_str for p in ["groq", "gemini", "deterministic"]),
                f"Unexpected provider: {result.get('provider')}"
            )
            citations = result.get("citations", [])
            self.assertGreater(len(citations), 0)
        finally:
            db.close()

    def test_05_secrets_masking_security(self):
        """Verify no raw secret or API key is exposed in integration health output."""
        response = self.client.get("/api/v1/misc/integration-health")
        raw_text = response.text
        
        # Verify raw keys are not present in raw JSON response text
        if settings.GROQ_API_KEY:
            self.assertNotIn(settings.GROQ_API_KEY, raw_text)
        if settings.GEMINI_API_KEY:
            self.assertNotIn(settings.GEMINI_API_KEY, raw_text)
        if settings.SUPABASE_SERVICE_ROLE_KEY:
            self.assertNotIn(settings.SUPABASE_SERVICE_ROLE_KEY, raw_text)
        if settings.VAULT_ENCRYPTION_KEY:
            self.assertNotIn(settings.VAULT_ENCRYPTION_KEY, raw_text)

    def test_06_google_oauth_endpoint(self):
        """Verify POST /api/v1/auth/google handles credential and code validation properly."""
        # 1. Reject invalid credentials safely with 400 (never 500)
        res = self.client.post("/api/v1/auth/google", json={"credential": "invalid.jwt.token"})
        self.assertEqual(res.status_code, 400)
        self.assertIn("detail", res.json())

        # 2. Reject empty payload
        res_empty = self.client.post("/api/v1/auth/google", json={})
        self.assertEqual(res_empty.status_code, 400)

        # 3. Verify code exchange error handling without 500 crash
        res_code = self.client.post("/api/v1/auth/google", json={"code": "fake_auth_code_123"})
        self.assertEqual(res_code.status_code, 400)

    def test_07_google_oauth_mocked_unit_test(self):
        """[UNIT TEST - MOCKED] Verify internal claims validation, issuer checks, and account linking."""
        from backend.app.security.auth import verify_google_id_token
        from backend.app.models.entities import User
        from backend.app.core.database import SessionLocal
        import json

        # 1. Test unverified email rejection logic
        mock_unverified = {"email": "test@scholarsetu.edu", "email_verified": False, "sub": "mock_sub_1"}
        # If email_verified is False, endpoint must reject
        with mock.patch("backend.app.api.v1.endpoints.auth.verify_google_id_token", return_value=mock_unverified):
            res = self.client.post("/api/v1/auth/google", json={"credential": "mock_jwt"})
            self.assertEqual(res.status_code, 400)
            self.assertIn("not verified", res.json().get("detail", "").lower())

        # 2. Test invalid issuer rejection logic
        mock_bad_issuer = {"email": "test@scholarsetu.edu", "email_verified": True, "iss": "https://malicious-idp.com", "sub": "mock_sub_2"}
        with mock.patch("google.oauth2.id_token.verify_oauth2_token", return_value=mock_bad_issuer):
            verified = verify_google_id_token("mock_token")
            self.assertIsNone(verified)

        # 3. Test secure account linking (sub conflict)
        db = SessionLocal()
        try:
            # Check or create user with a known sub
            existing = db.query(User).filter(User.email == "linking_test@scholarsetu.edu").first()
            if not existing:
                existing = User(
                    email="linking_test@scholarsetu.edu",
                    full_name="Linking Test",
                    auth_provider="google",
                    google_sub="original_sub_12345",
                    is_verified=True
                )
                db.add(existing)
                db.commit()
            else:
                existing.google_sub = "original_sub_12345"
                db.commit()

            # Attempt login with different sub -> must be rejected with 409 Conflict
            mock_conflicting_sub = {
                "email": "linking_test@scholarsetu.edu",
                "email_verified": True,
                "iss": "https://accounts.google.com",
                "sub": "different_hijacker_sub_99999"
            }
            with mock.patch("backend.app.api.v1.endpoints.auth.verify_google_id_token", return_value=mock_conflicting_sub):
                res_conflict = self.client.post("/api/v1/auth/google", json={"credential": "mock_jwt"})
                self.assertEqual(res_conflict.status_code, 409)
                self.assertIn("mismatch", res_conflict.json().get("detail", "").lower())
        finally:
            db.close()

    def test_08_google_oauth_live_network_test(self):
        """[INTEGRATION TEST - REAL LIVE] Verify direct network connectivity to Google's live OAuth & Discovery endpoints."""
        import requests

        # 1. Live Google OpenID Configuration Discovery
        disc_res = requests.get("https://accounts.google.com/.well-known/openid-configuration", timeout=8)
        self.assertEqual(disc_res.status_code, 200)
        disc_data = disc_res.json()
        self.assertIn("issuer", disc_data)
        self.assertEqual(disc_data["issuer"], "https://accounts.google.com")
        self.assertIn("jwks_uri", disc_data)

        # 2. Live Google Public JWKS Certificate Verification
        certs_res = requests.get(disc_data["jwks_uri"], timeout=8)
        self.assertEqual(certs_res.status_code, 200)
        keys = certs_res.json().get("keys", [])
        self.assertGreater(len(keys), 0)
        self.assertIn("kid", keys[0])
        self.assertIn("n", keys[0])

        # 3. Live Google Token Endpoint Communication (Real TLS roundtrip)
        token_endpoint = disc_data.get("token_endpoint", "https://oauth2.googleapis.com/token")
        live_token_res = requests.post(
            token_endpoint,
            data={
                "code": "test_unredeemed_live_probe_code",
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code"
            },
            timeout=8
        )
        # Google's real server must respond with 400 invalid_grant (proving actual live connection, not mock)
        self.assertEqual(live_token_res.status_code, 400)
        self.assertIn("invalid_grant", live_token_res.text)

if __name__ == "__main__":
    unittest.main()
