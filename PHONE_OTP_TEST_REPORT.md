# ScholarSetu AI — Phone OTP Test Report & Verification Evidence

## 1. Automated Test Suite Summary

- **Test Suite:** `backend/tests/test_phone_otp.py`
- **Execution Engine:** Python `unittest` via FastAPI `TestClient`
- **Execution Date:** 2026-11-23
- **Test Status:** 5/5 PASSED (100% Success Rate)
- **Execution Time:** 0.201 seconds

---

## 2. Test Cases & Verification Results

### Test Case 1: `test_01_send_otp_success`
* **Objective:** Verify valid 10-digit Indian phone dispatch, secure hash generation, and 5-minute expiry assignment.
* **Payload:** `POST /api/v1/auth/phone/send-otp` with `{"phone": "9876543210"}`
* **Assertions:**
  - Status code: `200 OK`
  - Response: `success: True`, `expires_in_seconds: 300`
  - Database state: `user.phone == "9876543210"`, `user.phone_otp_hash` populated (64-character hex string).
* **Result:** **PASSED**

### Test Case 2: `test_02_resend_cooldown_enforced`
* **Objective:** Ensure sending a second OTP request within 60 seconds returns HTTP 429 Too Many Requests.
* **Assertions:**
  - Status code: `429 TOO MANY REQUESTS`
  - Error message: `"Please wait 60 seconds before requesting a new OTP."`
* **Result:** **PASSED**

### Test Case 3: `test_03_verify_otp_invalid_code`
* **Objective:** Verify submitting an incorrect OTP code fails with HTTP 400 and increments attempts counter.
* **Payload:** `POST /api/v1/auth/phone/verify-otp` with `{"otp": "000000"}`
* **Assertions:**
  - Status code: `400 BAD REQUEST`
  - Error detail: `"Invalid OTP code. Please check and re-enter."`
  - Database state: `user.phone_verified == False`, `user.phone_otp_attempts == 1`.
* **Result:** **PASSED**

### Test Case 4: `test_04_verify_otp_success_and_replay_protection`
* **Objective:** Verify correct OTP code confirms verification, permanently sets `phone_verified=True`, and wipes OTP hash to prevent replay attacks.
* **Assertions:**
  - First attempt: `200 OK`, `user.phone_verified == True`, `user.phone_otp_hash is None`.
  - Replay attempt (submitting identical code again): `400 BAD REQUEST` with `"No active OTP found"`.
* **Result:** **PASSED**

### Test Case 5: `test_05_expired_otp_rejected`
* **Objective:** Ensure an OTP whose timestamp has elapsed is rejected with HTTP 400.
* **Assertions:**
  - Simulated condition: `user.phone_otp_expiry = datetime.utcnow() - 10s`
  - Submission status: `400 BAD REQUEST`
  - Error detail: `"Verification code has expired. Please request a fresh OTP."`
* **Result:** **PASSED**

---

## 3. Real Provider Setup Instructions

For production live SMS delivery via telecom gateways:

1. **Twilio:**
   ```bash
   TWILIO_ACCOUNT_SID="ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
   TWILIO_AUTH_TOKEN="your_auth_token_here"
   TWILIO_PHONE_NUMBER="+1XXXXXXXXXX"
   ```
2. **Fast2SMS (Direct India DLT/Quick-OTP):**
   ```bash
   FAST2SMS_API_KEY="your_fast2sms_api_key_here"
   ```
3. **MSG91 (Enterprise DLT):**
   ```bash
   MSG91_AUTH_KEY="your_msg91_auth_key_here"
   MSG91_TEMPLATE_ID="your_dlt_template_id_here"
   ```
