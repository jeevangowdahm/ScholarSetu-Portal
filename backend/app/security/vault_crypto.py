import os
import hashlib
import uuid
from typing import Tuple
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from backend.app.core.config import settings

# 32-byte master key derived from hex config
MASTER_KEY = bytes.fromhex(settings.VAULT_ENCRYPTION_KEY)

# Allowed MIME types and magic headers for document safety
ALLOWED_SIGNATURES = {
    b"%PDF": "application/pdf",
    b"\x89PNG\r\n\x1a\n": "image/png",
    b"\xff\xd8": "image/jpeg",
}

def calculate_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def validate_file_safety(data: bytes, original_filename: str) -> Tuple[bool, str, str]:
    """Validates file size, file extensions, and magic number header signatures."""
    if len(data) > settings.MAX_UPLOAD_SIZE_BYTES:
        return False, "File exceeds maximum permitted size (10 MB)", "application/octet-stream"

    # Check magic header signatures
    detected_mime = None
    for signature, mime in ALLOWED_SIGNATURES.items():
        if data.startswith(signature):
            detected_mime = mime
            break

    # Check WEBP signature: RIFF....WEBP
    if not detected_mime and len(data) >= 12:
        if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
            detected_mime = "image/webp"

    # Also detect from filename extension if magic matches general format
    lower_name = (original_filename or "").lower()
    if not detected_mime:
        if lower_name.endswith(".pdf") and b"%PDF" in data[:1024]:
            detected_mime = "application/pdf"
        elif lower_name.endswith(".png") and data.startswith(b"\x89PNG"):
            detected_mime = "image/png"
        elif (lower_name.endswith(".jpg") or lower_name.endswith(".jpeg")) and data.startswith(b"\xff\xd8"):
            detected_mime = "image/jpeg"
        elif lower_name.endswith(".webp") and b"WEBP" in data[:16]:
            detected_mime = "image/webp"

    if not detected_mime:
        return False, "Unsupported file format. Only PDF, PNG, JPG/JPEG, and WEBP documents are permitted.", "application/octet-stream"

    return True, "Valid", detected_mime

def encrypt_document(data: bytes) -> Tuple[bytes, str, str]:
    """Encrypts document payload with AES-256-GCM using an envelope key."""
    # Generate unique 96-bit nonce for this file
    nonce = os.urandom(12)
    envelope_id = str(uuid.uuid4())
    
    aesgcm = AESGCM(MASTER_KEY)
    # Ciphertext includes 16-byte authentication tag
    encrypted_data = aesgcm.encrypt(nonce, data, associated_data=envelope_id.encode())
    
    # Prepend nonce to ciphertext for atomic recovery
    stored_payload = nonce + encrypted_data
    return stored_payload, envelope_id, "AES-256-GCM"

def decrypt_document(stored_payload: bytes, envelope_id: str) -> bytes:
    """Decrypts document payload using the envelope ID and embedded nonce."""
    nonce = stored_payload[:12]
    ciphertext = stored_payload[12:]
    
    aesgcm = AESGCM(MASTER_KEY)
    decrypted_data = aesgcm.decrypt(nonce, ciphertext, associated_data=envelope_id.encode())
    return decrypted_data
