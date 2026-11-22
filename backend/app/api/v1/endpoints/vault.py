import os
import io
import re
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Body
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.models.entities import User, VaultDocument
from backend.app.security.auth import get_current_user
from backend.app.security.vault_crypto import (
    validate_file_safety, calculate_sha256, encrypt_document, decrypt_document
)

router = APIRouter(prefix="/vault", tags=["Document Vault"])

# Ensure vault storage directory exists
vault_storage_dir = os.path.abspath(settings.VAULT_STORAGE_PATH)
os.makedirs(vault_storage_dir, exist_ok=True)

class DocumentUpdateRequest(BaseModel):
    doc_name: Optional[str] = None
    category: Optional[str] = None
    expiry_date: Optional[str] = None

@router.get("/documents")
def list_vault_documents(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = db.query(VaultDocument).filter(VaultDocument.user_id == user.id).order_by(VaultDocument.uploaded_at.desc()).all()
    return {
        "success": True,
        "count": len(docs),
        "data": docs,
        "documents": docs
    }

@router.post("/upload")
@router.post("/documents")
async def upload_document(
    file: UploadFile = File(...),
    category: str = Form("identity"),
    doc_name: str = Form(...),
    expiry_date: str = Form(None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    content = await file.read()
    
    # 1. Strict validation
    is_safe, error_msg, mime_type = validate_file_safety(content, file.filename or "doc")
    if not is_safe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg
        )
    
    # 2. SHA-256 Checksum
    sha256_hash = calculate_sha256(content)

    # 3. Encrypt payload with AES-256-GCM
    encrypted_payload, envelope_id, cipher_name = encrypt_document(content)

    # 4. Save to isolated private storage
    storage_filename = f"user_{user.id}_{uuid.uuid4().hex}.enc"
    storage_path = os.path.join(vault_storage_dir, storage_filename)
    with open(storage_path, "wb") as f:
        f.write(encrypted_payload)

    # Sanitize client-supplied original filename
    raw_base = os.path.basename(file.filename or "document")
    sanitized_original = re.sub(r'[^a-zA-Z0-9._-]', '_', raw_base)[:120]

    # 5. Record in database
    doc = VaultDocument(
        user_id=user.id,
        category=category,
        doc_name=doc_name,
        original_filename=sanitized_original,
        storage_path=storage_path,
        mime_type=mime_type,
        file_size_bytes=len(content),
        sha256_hash=sha256_hash,
        encryption_cipher=cipher_name,
        key_envelope_id=envelope_id,
        is_quarantined=False,
        expiry_date=expiry_date if expiry_date and expiry_date.strip() else None,
        verified_status="verified"
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    return {
        "success": True,
        "message": "Document securely encrypted and saved to Vault",
        "data": doc,
        "document": doc
    }

@router.put("/documents/{doc_id}")
def update_document(
    doc_id: int,
    payload: DocumentUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(VaultDocument).filter(
        VaultDocument.id == doc_id,
        VaultDocument.user_id == user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if payload.doc_name is not None and payload.doc_name.strip():
        doc.doc_name = payload.doc_name.strip()
    if payload.category is not None and payload.category.strip():
        doc.category = payload.category.strip()
    if payload.expiry_date is not None:
        doc.expiry_date = payload.expiry_date.strip() or None

    db.commit()
    db.refresh(doc)
    return {
        "success": True,
        "message": "Document metadata updated",
        "data": doc
    }

from fastapi.responses import Response

@router.get("/download/{doc_id}")
@router.get("/documents/{doc_id}/download")
def download_document(
    doc_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(VaultDocument).filter(
        VaultDocument.id == doc_id,
        VaultDocument.user_id == user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or unauthorized access")

    if not os.path.exists(doc.storage_path):
        raise HTTPException(status_code=404, detail="Underlying encrypted file is unavailable")

    with open(doc.storage_path, "rb") as f:
        stored_payload = f.read()

    try:
        decrypted_bytes = decrypt_document(stored_payload, doc.key_envelope_id)
    except Exception:
        raise HTTPException(status_code=500, detail="Cryptographic decryption error")

    # Sanitize filename for header
    safe_filename = re.sub(r'[^\w\.-]', '_', doc.original_filename or f"document_{doc.id}")

    return Response(
        content=decrypted_bytes,
        media_type=doc.mime_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_filename}"',
            "Content-Length": str(len(decrypted_bytes)),
            "Access-Control-Expose-Headers": "Content-Disposition, Content-Length",
            "Cache-Control": "no-store, no-cache, must-revalidate"
        }
    )

@router.get("/documents/{doc_id}/preview")
def preview_document(
    doc_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(VaultDocument).filter(
        VaultDocument.id == doc_id,
        VaultDocument.user_id == user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or unauthorized access")

    if not os.path.exists(doc.storage_path):
        raise HTTPException(status_code=404, detail="Underlying encrypted file is unavailable")

    with open(doc.storage_path, "rb") as f:
        stored_payload = f.read()

    try:
        decrypted_bytes = decrypt_document(stored_payload, doc.key_envelope_id)
    except Exception:
        raise HTTPException(status_code=500, detail="Cryptographic decryption error")

    safe_filename = re.sub(r'[^\w\.-]', '_', doc.original_filename or f"preview_{doc.id}")

    return Response(
        content=decrypted_bytes,
        media_type=doc.mime_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'inline; filename="{safe_filename}"',
            "Content-Length": str(len(decrypted_bytes)),
            "Access-Control-Expose-Headers": "Content-Disposition, Content-Length",
            "Cache-Control": "no-store, no-cache, must-revalidate"
        }
    )

@router.delete("/documents/{doc_id}")
@router.delete("/{doc_id}")
def delete_document(doc_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(VaultDocument).filter(
        VaultDocument.id == doc_id,
        VaultDocument.user_id == user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Secure deletion from disk
    if os.path.exists(doc.storage_path):
        try:
            os.remove(doc.storage_path)
        except Exception:
            pass

    db.delete(doc)
    db.commit()

    return {
        "success": True,
        "message": "Document permanently deleted from Vault"
    }
