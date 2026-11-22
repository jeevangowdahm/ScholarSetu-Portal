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

COMMON_STOPWORDS = {
    "scholarship", "scholarships", "scheme", "schemes", "eligible", "eligibility",
    "apply", "what", "tell", "show", "give", "please", "about", "with", "from",
    "the", "and", "for", "are", "can", "how", "much", "many", "when", "where",
    "which", "who", "whom", "will", "would", "should", "could", "have", "been",
    "any", "all", "some", "details", "information", "info", "portal", "website",
    "application", "deadline", "date", "dates", "amount", "income", "criteria",
    "online", "student", "students", "name", "guidelines", "circular", "me", "my",
    "you", "your", "i", "am", "is", "it", "we", "our", "they", "them", "their",
    "he", "she", "his", "her", "there", "this", "that", "these", "those"
}

def retrieve_relevant_schemes(db: Session, query: str, limit: int = 5) -> List[Scholarship]:
    """Retrieves verified government, private, and international scholarships matching keywords in query."""
    clean_query = query.lower()
    all_schemes = db.query(Scholarship).filter(Scholarship.verification_status == "verified").all()
    
    scored_schemes = []
    raw_tokens = [w for w in re.findall(r'\w+', clean_query) if len(w) >= 3]
    keywords = [w for w in raw_tokens if w not in COMMON_STOPWORDS]
    
    # If all tokens were stopwords or query is empty, do not retrieve unrelated schemes
    if not keywords:
        return []

    for s in all_schemes:
        score = 0
        name_lower = s.name.lower()
        code_lower = s.code.lower()
        category_lower = (s.category or '').lower()
        country_lower = (s.destination_country or '').lower()
        searchable_text = f"{name_lower} {code_lower} {category_lower} {s.ministry or ''} {s.level} {s.state} {country_lower} {s.provider_type} {s.description}".lower()

        for kw in keywords:
            pattern = rf"\b{re.escape(kw)}\b"
            if re.search(pattern, code_lower):
                score += 8
            elif re.search(pattern, name_lower):
                score += 5
            elif re.search(pattern, country_lower):
                score += 4
            elif re.search(pattern, category_lower):
                score += 3
            elif re.search(pattern, searchable_text):
                score += 1

        # Strict relevance threshold: must match significant title or code keywords
        if score >= 3:
            scored_schemes.append((score, s))
            
    scored_schemes.sort(key=lambda x: x[0], reverse=True)
    return [s for _, s in scored_schemes[:limit]]

def call_groq_llm(system_prompt: str, user_prompt: str) -> Optional[str]:
    """Invokes primary provider: Groq Cloud API with Qwen 3.8 27B / GPT-OSS 120B."""
    api_key = settings.GROQ_API_KEY or os.environ.get("GROQ_API_KEY", "")
    if not api_key or not api_key.strip():
        return None

    try:
        from groq import Groq
        client = Groq(api_key=api_key, timeout=12.0)
        completion = client.chat.completions.create(
            model="qwen/qwen3.8-27b",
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
    """Invokes fallback provider: Google Gemini (gemini-2.5-flash)."""
    if not settings.GEMINI_API_KEY:
        return None
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        chat = model.start_chat()
        full_prompt = f"{system_prompt}\n\nStudent Query: {user_prompt}"
        response = chat.send_message(full_prompt)
        return response.text
    except Exception as e:
        print(f"[Saarthi] Gemini fallback failed: {e}")
        return None

def sanitize_ai_output(reply: str, retrieved_schemes: List[Scholarship]) -> str:
    """Enforces zero-fabrication safety rules and prevents action pretence."""
    if not reply:
        return reply

    # 1. Enforce No Action Fabrication (AI must never pretend it submitted or uploaded)
    action_patterns = [
        (r"i have submitted (your|the) application", "You can submit your application on the official portal"),
        (r"i have uploaded (your|the) document", "You can upload this document in your Document Vault"),
        (r"i contacted the ministry", "Please verify directly with the issuing department"),
    ]
    for pat, repl in action_patterns:
        reply = re.sub(pat, repl, reply, flags=re.IGNORECASE)

    # 2. Prevent false PASS / definitive eligibility claims when no scheme was matched
    if not retrieved_schemes:
        if "you are eligible" in reply.lower() or "congratulations" in reply.lower():
            return (
                "I couldn't verify this scholarship from an official government source or gazette circular. "
                "ScholarSetu AI enforces a strict zero-fabrication policy and does not confirm eligibility without verified primary source documentation."
            )

    return reply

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
            "kn": "Kannada (ಕನ್ನಡ)", "hi": "Hindi (हिन्दी)", "ta": "Tamil (தமிழ்)", "te": "Telugu (తెలుగు)",
            "ml": "Malayalam (മലയാളം)", "mr": "Marathi (मराठी)", "bn": "Bengali (বাংলা)", "gu": "Gujarati (ગુજરાતી)"
        }
        target_name = lang_names.get(language, "English")
        lang_instruction = (
            f"\n*** CRITICAL MULTILINGUAL INSTRUCTION ***\n"
            f"The user has selected {target_name}. You MUST compose your ENTIRE explanation, advice, and criteria in {target_name}.\n"
            f"Keep official URLs (e.g. https://scholarships.gov.in) and alphanumeric scheme codes in standard English characters, but translate all descriptions, advice, headings, and bullet points into fluent and natural {target_name}.\n"
        )

    system_instruction = (
        "You are Saarthi AI, the premier scholarship and study-abroad advisor for ScholarSetu AI.\n"
        "Your mission is to provide accurate, empathetic, and strictly grounded guidance for Indian students.\n\n"
        "STRICT ZERO-FABRICATION & GROUNDING POLICY (Section 19):\n"
        "1. Evidence-First: Only state facts directly supported by the VERIFIED EVIDENCE provided below.\n"
        "2. Mandatory Abstention: If the evidence does not contain the answer, you MUST state: "
        "'I couldn't verify this information from an official government source or gazette circular.' "
        "Never fill gaps using guesswork, internet rumors, or assumptions.\n"
        "3. Never Guess: Never invent deadlines, income ceilings, award amounts, or eligibility rules.\n"
        "4. No Action Pretending: Never claim you have submitted an application, uploaded a document, "
        "or contacted a ministry/university. Only advise and guide.\n"
        "5. Claim-Level Citations: Always mention the exact official portal URL and guideline clause locator.\n"
        "6. Unknown Schemes: If asked about an unverified or unknown scheme name, clearly state that it is not present "
        "in the verified government or accredited catalog.\n"
        "7. Keep answers structured, professional, and accessible with bullet points.\n"
        f"{lang_instruction}\n"
        f"VERIFIED EVIDENCE:\n{evidence_text}\n"
    )

    provider_used = "local_grounded_fallback"
    reply = None

    # Step 1: Try Primary Provider (Groq)
    if settings.PRIMARY_AI_PROVIDER == "groq" or not settings.GEMINI_API_KEY:
        reply = call_groq_llm(system_instruction, safe_query)
        if reply:
            provider_used = "groq (Qwen 3.8 27B Primary)"

    # Step 2: Fallback to Google Gemini
    if not reply and settings.GEMINI_API_KEY:
        reply = call_gemini_llm(system_instruction, safe_query)
        if reply:
            provider_used = "gemini (2.5 Flash Fallback)"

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

    # Enforce Zero-Fabrication Sanitization
    reply = sanitize_ai_output(reply, matched_schemes)
    latency_ms = round((time.time() - start_time) * 1000, 1)

    return {
        "reply": reply,
        "citations": citations,
        "provider": provider_used,
        "latency_ms": latency_ms,
        "matched_count": len(matched_schemes)
    }
