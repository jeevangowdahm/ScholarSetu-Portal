import io
import json
import base64
import hashlib
import secrets
import pyotp
import qrcode
from typing import Tuple, List, Dict, Any

def generate_totp_secret() -> str:
    """Generates a cryptographically secure Base32 TOTP secret (RFC 6238)."""
    return pyotp.random_base32()

def get_provisioning_uri(secret: str, email: str, issuer: str = "ScholarSetu AI") -> str:
    """Creates the standard otpauth:// URI for authenticator applications."""
    totp = pyotp.TOTP(secret)
    return totp.provisioning_uri(name=email, issuer_name=issuer)

def generate_qr_code_base64(uri: str) -> str:
    """Renders QR code image in-memory as Base64 PNG."""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=3,
    )
    qr.add_data(uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#172746", back_color="white")
    
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{b64}"

def verify_totp_code(secret: str, code: str) -> bool:
    """Verifies a 6-digit TOTP code with standard ±30s drift tolerance."""
    if not secret or not code:
        return False
    totp = pyotp.TOTP(secret)
    return totp.verify(code.strip(), valid_window=1)

def generate_recovery_codes(count: int = 8) -> Tuple[List[str], List[Dict[str, Any]]]:
    """
    Generates single-use alphanumeric recovery codes.
    Returns:
      - raw_codes: Displayed once to user (e.g. ['ABCD-1234', ...])
      - stored_records: Stored in DB with SHA-256 hashes and used=False flags
    """
    raw_codes = []
    stored_records = []
    for _ in range(count):
        part1 = secrets.token_hex(2).upper()
        part2 = secrets.token_hex(2).upper()
        code = f"{part1}-{part2}"
        code_hash = hashlib.sha256(code.encode("utf-8")).hexdigest()
        
        raw_codes.append(code)
        stored_records.append({"hash": code_hash, "used": False})

    return raw_codes, stored_records

def verify_and_consume_recovery_code(stored_records: List[Dict[str, Any]], provided_code: str) -> Tuple[bool, List[Dict[str, Any]]]:
    """
    Verifies if provided recovery code matches any unused hash.
    If matched, marks it as used and returns True with updated records.
    """
    clean_code = provided_code.strip().upper()
    provided_hash = hashlib.sha256(clean_code.encode("utf-8")).hexdigest()

    updated = []
    matched = False
    for r in stored_records:
        if r.get("hash") == provided_hash and not r.get("used", False):
            matched = True
            updated.append({"hash": r["hash"], "used": True})
        else:
            updated.append(r)

    return matched, updated
