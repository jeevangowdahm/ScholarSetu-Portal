import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import User, SaarthiConversation, SaarthiMessage
from backend.app.security.auth import get_current_optional_user
from backend.app.services.saarthi_rag import ask_saarthi
from backend.app.schemas.models import SaarthiChatRequest

router = APIRouter(prefix="/saarthi", tags=["Saarthi Grounded AI"])

@router.post("/chat")
def chat_with_saarthi(
    req: SaarthiChatRequest,
    current_user: Optional[User] = Depends(get_current_optional_user),
    db: Session = Depends(get_db)
):
    if not req.message or req.message.strip() == "":
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    session_id = req.session_id or str(uuid.uuid4())
    
    # Run Grounded RAG
    ai_response = ask_saarthi(db, req.message)

    # Persist conversation if user is logged in
    if current_user:
        conv = db.query(SaarthiConversation).filter(
            SaarthiConversation.user_id == current_user.id,
            SaarthiConversation.session_id == session_id
        ).first()

        if not conv:
            conv = SaarthiConversation(
                user_id=current_user.id,
                session_id=session_id,
                title=req.message[:50] + "..." if len(req.message) > 50 else req.message
            )
            db.add(conv)
            db.commit()
            db.refresh(conv)

        # Save user message
        db.add(SaarthiMessage(
            conversation_id=conv.id,
            sender="user",
            content=req.message
        ))
        
        import json
        # Save saarthi message
        db.add(SaarthiMessage(
            conversation_id=conv.id,
            sender="saarthi",
            content=ai_response["reply"],
            citations_json=json.dumps(ai_response["citations"])
        ))
        db.commit()

    return {
        "success": True,
        "session_id": session_id,
        "reply": ai_response["reply"],
        "citations": ai_response["citations"]
    }

@router.get("/conversations")
def get_conversations(current_user: User = Depends(get_current_optional_user), db: Session = Depends(get_db)):
    if not current_user:
        return {"success": True, "conversations": []}
    
    convs = db.query(SaarthiConversation).filter(
        SaarthiConversation.user_id == current_user.id
    ).order_by(SaarthiConversation.updated_at.desc()).all()

    return {
        "success": True,
        "conversations": convs
    }
