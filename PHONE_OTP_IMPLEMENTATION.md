# ScholarSetu AI — Real Phone OTP Verification Implementation

## 1. Overview & Architecture

The ScholarSetu AI Phone Verification subsystem provides cryptographic security, rate limiting, and multi-provider SMS delivery to verify Indian student mobile numbers (+91) for DBT updates and notification alerts.

### Verification Flow Architecture

```
Student (Browser)
       │
       ▼ (1) POST /api/v1/auth/phone/send-otp { phone: "9876543210" }
FastAPI Auth Router
       │
       ├─► (2) Phone Normalization & Format Validation (10 digits, [6-9][0-9]{9})
       ├─► (3) Cross-User Ownership Check (HTTP 409 if verified on another account)
       ├─► (4) 60-Second Cooldown Verification (HTTP 429 with remaining seconds)
       ├─► (5) Cryptographic 6-Digit OTP (secrets.randbelow)
       ├─► (6) SHA-256 Hashing with Secret Salt
       │
       ▼ (7) sms_service.send_sms_otp()
  ┌─────────────────────────────────────────────────────────┐
  │ Multi-Gateway Provider Selection:                       │
  │ 1. Twilio REST API (International E.164 Delivery)       │
  │ 2. Fast2SMS Indian Route (India Quick-OTP DLT)          │
  │ 3. MSG91 Enterprise Gateway (DLT Verified Sender ID)     │
  │ 4. Development Gateway (Console Audit Dispatch)         │
  └─────────────────────────────────────────────────────────┘
       │
       ▼ (8) Student Enters Received Code
FastAPI Auth Router (verify-otp)
       │
       ├─► (9) Active Hash & 5-Minute Expiry Check
       ├─► (10) Attempt Counter Guard (Max 5 attempts)
       ├─► (11) Constant-Time Salted Hash Validation
       └─► (12) user.phone_verified = True, Wipe OTP Hash (Replay Guard)
```

---

## 2. Supported SMS Providers & Configuration

| Provider | Target Market | Protocol | Environment Variables |
|---|---|---|---|
| **Twilio** | Global / India E.164 | HTTP POST (Basic Auth) | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` |
| **Fast2SMS** | India Direct SMS | HTTP POST (`authorization` header) | `FAST2SMS_API_KEY` |
| **MSG91** | India DLT Compliant | HTTP GET / API v5 | `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID` |
| **Dev Console** | Local Staging | Direct Audit Logger | Default when `ENVIRONMENT=development` |

---

## 3. Cryptographic & Security Safeguards

1. **Zero Plaintext Storage:** The raw 6-digit OTP is never stored in the database. Only `SHA-256(otp + ":" + salt)` is persisted.
2. **Replay Protection:** Upon successful verification or upon 5 failed attempts, `user.phone_otp_hash` and `user.phone_otp_expiry` are immediately set to `None`.
3. **Resend Cooldown:** In-memory sliding window `_phone_otp_last_sent` strictly prevents resending within 60 seconds (HTTP 429).
4. **Cross-Account Isolation:** A query verifies that no other user currently has `phone_verified == True` with the identical number (HTTP 409 Conflict).
5. **Session Identity Binding:** All OTP dispatches require valid JWT Bearer authentication (`get_current_user`), ensuring requests cannot be forged on behalf of arbitrary users.
