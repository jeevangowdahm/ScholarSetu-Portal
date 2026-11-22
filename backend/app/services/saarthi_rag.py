import re
import os
import json
import time
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
import google.generativeai as genai
from backend.app.core.config import settings
from backend.app.models.entities import Scholarship

# Configure Google Gemini if key present
if settings.GEMINI_API_KEY:
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
    except Exception:
        pass

def redact_pii(text: str) -> str:
    """Redacts Aadhaar numbers, PAN cards, phone numbers and bank account numbers."""
    # Aadhaar (12 digits, optional spaces)
    text = re.sub(r'\b\d{4}\s?\d{4}\s?\d{4}\b', '[REDACTED_AADHAAR]', text)
    # PAN card
    text = re.sub(r'\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b', '[REDACTED_PAN]', text)
    # Indian Mobile Numbers (10 digits starting with 6-9)
    text = re.sub(r'\b[6-9]\d{9}\b', '[REDACTED_PHONE]', text)
    # Bank Account numbers (9-18 digits)
    text = re.sub(r'\b\d{9,18}\b', '[REDACTED_ACCOUNT]', text)
    return text

def retrieve_relevant_schemes(db: Session, query: str, limit: int = 5) -> List[Scholarship]:
    """Retrieves verified government, private, and international scholarships matching keywords in query."""
    clean_query = query.lower()
    all_schemes = db.query(Scholarship).filter(Scholarship.verification_status == "verified").all()
    
    scored_schemes = []
    keywords = [w for w in re.findall(r'\w+', clean_query) if len(w) > 2]
    
    for s in all_schemes:
        score = 0
        searchable_text = f"{s.name} {s.category} {s.ministry} {s.level} {s.state} {s.destination_country} {s.provider_type} {s.description}".lower()
        for kw in keywords:
            if kw in searchable_text:
                score += 1
            if kw in s.name.lower():
                score += 4
            if kw in (s.destination_country or '').lower():
                score += 3
        if score > 0:
            scored_schemes.append((score, s))
            
    scored_schemes.sort(key=lambda x: x[0], reverse=True)
    return [s for _, s in scored_schemes[:limit]]

def call_groq_llm(system_prompt: str, user_prompt: str) -> Optional[str]:
    """Invokes primary provider: Groq Cloud API with Llama 3.3 70B."""
    api_key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
    if not api_key or not api_key.strip():
        return None

    try:
        from groq import Groq
        client = Groq(api_key=api_key, timeout=12.0)
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.2,
            max_tokens=800
        )
        if completion.choices and completion.choices[0].message:
            return completion.choices[0].message.content
    except Exception as e:
        print(f"[Saarthi] Groq provider failed, triggering Gemini fallback: {e}")
        return None
    return None

def call_gemini_llm(system_prompt: str, user_prompt: str) -> Optional[str]:
    """Invokes fallback provider: Google Gemini (gemini-1.5-flash)."""
    if not settings.GEMINI_API_KEY:
        return None
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        chat = model.start_chat()
        full_prompt = f"{system_prompt}\n\nStudent Query: {user_prompt}"
        response = chat.send_message(full_prompt)
        return response.text
    except Exception as e:
        print(f"[Saarthi] Gemini fallback failed: {e}")
        return None

def ask_saarthi(
    db: Session,
    user_message: str,
    chat_history: Optional[List[Dict[str, str]]] = None,
    language: str = "en"
) -> Dict[str, Any]:
    """
    Grounded conversational response using verified scholarship data and Dual-Provider AI.
    Groq (Primary) -> Gemini (Fallback) -> Deterministic Synthesis (Safe Baseline).
    """
    start_time = time.time()
    safe_query = redact_pii(user_message)
    matched_schemes = retrieve_relevant_schemes(db, safe_query)
    
    evidence_text = ""
    citations = []
    
    if matched_schemes:
        for s in matched_schemes:
            evidence_text += (
                f"- Scheme: {s.name} (Code: {s.code})\n"
                f"  Type: {s.provider_type.upper()} | Country: {s.destination_country}\n"
                f"  Provider: {s.ministry or s.source_name}\n"
                f"  Level: {s.level} | Domicile: {s.state}\n"
                f"  Income Limit: ₹{s.max_income:,.0f} | Min Marks: {s.min_marks}%\n"
                f"  Benefits: {s.benefit_amount} (Tuition: {s.tuition_coverage})\n"
                f"  Govt Restrictions: {s.govt_employee_restriction}\n"
                f"  Official Portal: {s.official_url}\n"
                f"  Guideline Clause: {s.guideline_clause_locator}\n\n"
            )
            citations.append({
                "scheme_code": s.code,
                "scheme_name": s.name,
                "provider_type": s.provider_type,
                "source_url": s.official_url,
                "clause": s.guideline_clause_locator
            })
    else:
        evidence_text = "No specific verified scheme matched your exact keywords. Please refer to general National Scholarship Portal (NSP) or Study Abroad guidelines."

    lang_instruction = ""
    if language and language != "en":
        lang_names = {
            "kn": "Kannada", "hi": "Hindi", "ta": "Tamil", "te": "Telugu",
            "ml": "Malayalam", "mr": "Marathi", "bn": "Bengali", "gu": "Gujarati"
        }
        target_name = lang_names.get(language, "English")
        lang_instruction = f"Please provide your response in {target_name} language while keeping official scheme names and portal URLs in standard English.\n"

    system_instruction = (
        "You are Saarthi AI, the premier scholarship and study-abroad advisor for ScholarSetu AI.\n"
        "Your mission is to provide accurate, empathetic, and strictly grounded guidance for Indian students.\n\n"
        "STRICT GROUNDING RULES:\n"
        "1. Only state facts supported by the verified evidence provided below.\n"
        "2. Covers Indian central/state schemes, private foundations (Tata, Reliance, Birla, HDFC), and study abroad (Chevening, DAAD, Erasmus, Fulbright).\n"
        "3. Never guess income ceilings, deadlines, or award amounts.\n"
        "4. Always mention the official portal and guideline clause when discussing a scholarship.\n"
        "5. Keep answers concise, clear, and structured with bullet points.\n"
        f"{lang_instruction}\n"
        f"VERIFIED EVIDENCE:\n{evidence_text}\n"
    )

    provider_used = "local_grounded_fallback"
    reply = None

    # Step 1: Try Primary Provider (Groq)
    if settings.PRIMARY_AI_PROVIDER == "groq" or not settings.GEMINI_API_KEY:
        reply = call_groq_llm(system_instruction, safe_query)
        if reply:
            provider_used = "groq (Llama 3.3 70B)"

    # Step 2: Fallback to Google Gemini
    if not reply and settings.GEMINI_API_KEY:
        reply = call_gemini_llm(system_instruction, safe_query)
        if reply:
            provider_used = "gemini (1.5 Flash Fallback)"

    # Step 3: High-Reliability Local Deterministic Synthesis
    if not reply:
        provider_used = "local_deterministic_synthesis"
        if matched_schemes:
            s = matched_schemes[0]
            reply = (
                f"Based on verified official circulars for **{s.name}**:\n\n"
                f"• **Provider**: {s.ministry or s.source_name} ({s.provider_type.upper()})\n"
                f"• **Destination**: {s.destination_country} | **Level**: {s.level}\n"
                f"• **Income Ceiling**: Annual family income must be under ₹{s.max_income:,.0f} (Clause: {s.guideline_clause_locator})\n"
                f"• **Benefit**: {s.benefit_amount}\n"
                f"• **Government Restrictions**: {s.govt_employee_restriction}\n"
                f"• **Official Application Portal**: [{s.official_url}]({s.official_url})\n\n"
                f"Please review the official primary guidelines before finalizing your application."
            )
        else:
            reply = (
                "I couldn't locate an active verified scheme matching your exact keywords in the active catalogue. "
                "ScholarSetu AI strictly avoids hallucinating nonexistent schemes. "
                "Try searching by education level (e.g., 'Undergraduate', 'Postgraduate', 'Study Abroad') or provider type."
            )

    latency_ms = round((time.time() - start_time) * 1000, 1)

    return {
        "reply": reply,
        "citations": citations,
        "provider": provider_used,
        "latency_ms": latency_ms,
        "matched_count": len(matched_schemes)
    }
