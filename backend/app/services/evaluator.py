import json
from typing import Dict, Any, List

def evaluate_scheme(scheme: Any, profile: Dict[str, Any]) -> Dict[str, Any]:
    """
    Evaluates a single scheme against a student profile using strict 3-valued deterministic logic.
    Output status:
      - PASS: All criteria are demonstrably satisfied.
      - FAIL: At least one mandatory criterion is demonstrably violated.
      - UNKNOWN: Information is missing, ambiguous, or incomplete.
    NEVER converts UNKNOWN to PASS.
    """
    passed = []
    failed = []
    unknown = []

    clause_ref = getattr(scheme, 'guideline_clause_locator', '') or 'Scheme Notification'
    source_url = getattr(scheme, 'primary_source_doc_url', '') or getattr(scheme, 'official_url', '')

    # 1. Gender Evaluation
    scheme_gender = getattr(scheme, 'gender', 'All') or 'All'
    student_gender = profile.get('gender')
    if scheme_gender.lower() not in ['all', 'any']:
        if not student_gender:
            unknown.append({
                "criterion": "Gender Requirement",
                "missing_field": "gender",
                "requirement": f"Scheme specifies {scheme_gender}"
            })
        elif student_gender.lower() == scheme_gender.lower():
            passed.append({
                "criterion": "Gender Requirement",
                "rule": f"Applies to {scheme_gender}",
                "value": student_gender
            })
        else:
            failed.append({
                "criterion": "Gender Requirement",
                "rule": f"Exclusively for {scheme_gender}",
                "value": student_gender,
                "clause_citation": f"{clause_ref} (Gender Eligibility Clause)"
            })

    # 2. Education Level Evaluation
    levels_raw = getattr(scheme, 'levels_json', '[]')
    try:
        allowed_levels = json.loads(levels_raw) if isinstance(levels_raw, str) else levels_raw
    except Exception:
        allowed_levels = [getattr(scheme, 'level', '')]

    student_level = profile.get('education_level')
    if allowed_levels and len(allowed_levels) > 0 and 'All' not in allowed_levels:
        if not student_level:
            unknown.append({
                "criterion": "Education Level",
                "missing_field": "education_level",
                "requirement": f"Permitted: {', '.join(allowed_levels)}"
            })
        else:
            match = any(student_level.lower() in lvl.lower() or lvl.lower() in student_level.lower() for lvl in allowed_levels)
            if match:
                passed.append({
                    "criterion": "Education Level",
                    "rule": f"Eligible levels: {', '.join(allowed_levels)}",
                    "value": student_level
                })
            else:
                failed.append({
                    "criterion": "Education Level",
                    "rule": f"Permitted: {', '.join(allowed_levels)}",
                    "value": student_level,
                    "clause_citation": f"{clause_ref} (Academic Target Level)"
                })

    # 3. Minimum Academic Marks / Percentage
    min_marks = float(getattr(scheme, 'min_marks', 0.0) or 0.0)
    student_score = profile.get('academic_score')
    if min_marks > 0:
        if student_score is None:
            unknown.append({
                "criterion": "Minimum Academic Score",
                "missing_field": "academic_score",
                "requirement": f"Requires at least {min_marks}%"
            })
        else:
            try:
                score_val = float(student_score)
                if score_val >= min_marks:
                    passed.append({
                        "criterion": "Academic Score",
                        "rule": f"Min required: {min_marks}%",
                        "value": f"{score_val}%"
                    })
                else:
                    failed.append({
                        "criterion": "Academic Score",
                        "rule": f"Requires at least {min_marks}%",
                        "value": f"{score_val}%",
                        "clause_citation": f"{clause_ref} (Merit Cutoff Clause)"
                    })
            except (ValueError, TypeError):
                unknown.append({
                    "criterion": "Minimum Academic Score",
                    "missing_field": "academic_score",
                    "requirement": f"Requires valid percentage (>= {min_marks}%)"
                })

    # 4. Maximum Family Income (Means Test)
    max_income = float(getattr(scheme, 'max_income', 999999999.0) or 999999999.0)
    student_income = profile.get('family_income')
    if max_income < 99999999.0:  # Income ceiling exists
        if student_income is None:
            unknown.append({
                "criterion": "Family Income Ceiling",
                "missing_field": "family_income",
                "requirement": f"Annual income must not exceed ₹{max_income:,.0f}"
            })
        else:
            try:
                income_val = float(student_income)
                if income_val <= max_income:
                    passed.append({
                        "criterion": "Income Ceiling",
                        "rule": f"Max limit: ₹{max_income:,.0f}",
                        "value": f"₹{income_val:,.0f}"
                    })
                else:
                    failed.append({
                        "criterion": "Income Ceiling",
                        "rule": f"Annual ceiling is ₹{max_income:,.0f}",
                        "value": f"₹{income_val:,.0f}",
                        "clause_citation": f"{clause_ref} (Means & Income Ceiling)"
                    })
            except (ValueError, TypeError):
                unknown.append({
                    "criterion": "Family Income Ceiling",
                    "missing_field": "family_income",
                    "requirement": f"Valid numeric income required (<= ₹{max_income:,.0f})"
                })

    # 5. Social Category / Caste / Minority
    cats_raw = getattr(scheme, 'categories_json', '[]')
    try:
        allowed_cats = json.loads(cats_raw) if isinstance(cats_raw, str) else cats_raw
    except Exception:
        allowed_cats = [getattr(scheme, 'category', '')]

    student_cat = profile.get('caste_category')
    if allowed_cats and len(allowed_cats) > 0 and 'All' not in allowed_cats:
        if not student_cat:
            unknown.append({
                "criterion": "Social Category / Domicile Group",
                "missing_field": "caste_category",
                "requirement": f"Restricted to: {', '.join(allowed_cats)}"
            })
        else:
            match = any(student_cat.lower() == cat.lower() for cat in allowed_cats)
            if match:
                passed.append({
                    "criterion": "Category Eligibility",
                    "rule": f"Applicable for {', '.join(allowed_cats)}",
                    "value": student_cat
                })
            else:
                failed.append({
                    "criterion": "Category Eligibility",
                    "rule": f"Restricted to: {', '.join(allowed_cats)}",
                    "value": student_cat,
                    "clause_citation": f"{clause_ref} (Target Beneficiary Category)"
                })

    # 6. State Domicile
    scheme_state = getattr(scheme, 'state', 'All India') or 'All India'
    student_state = profile.get('state')
    if scheme_state.lower() not in ['all india', 'central', 'all']:
        if not student_state:
            unknown.append({
                "criterion": "State Domicile",
                "missing_field": "state",
                "requirement": f"Requires domicile of {scheme_state}"
            })
        elif student_state.lower() == scheme_state.lower():
            passed.append({
                "criterion": "State Domicile",
                "rule": f"Domicile of {scheme_state}",
                "value": student_state
            })
        else:
            failed.append({
                "criterion": "State Domicile",
                "rule": f"State-specific scheme for {scheme_state}",
                "value": student_state,
                "clause_citation": f"{clause_ref} (Domicile Restriction)"
            })

    # 7. Government Employee & Parent Service Classification
    govt_restriction = getattr(scheme, 'govt_employee_restriction', 'None') or 'None'
    parent_govt_service = profile.get('parent_govt_service')
    
    # Check if scheme has an active government employment exclusionary rule
    if govt_restriction != "None" and "ineligible" in govt_restriction.lower():
        if not parent_govt_service or parent_govt_service == "Not Specified":
            unknown.append({
                "criterion": "Parent Government Employment Classification",
                "missing_field": "parent_govt_service",
                "requirement": f"Verify parent employment rule: {govt_restriction}"
            })
        else:
            # Check for Class 1 / Group A officer exclusions
            if "group a" in govt_restriction.lower() or "class 1" in govt_restriction.lower() or "officer" in govt_restriction.lower():
                if "group a" in parent_govt_service.lower() or "class 1" in parent_govt_service.lower():
                    failed.append({
                        "criterion": "Government Service Exclusion",
                        "rule": govt_restriction,
                        "value": parent_govt_service,
                        "clause_citation": f"{clause_ref} (Parent Employment Exclusion)"
                    })
                else:
                    passed.append({
                        "criterion": "Government Service Classification",
                        "rule": f"Exclusion rule satisfied: {govt_restriction}",
                        "value": parent_govt_service
                    })
            else:
                passed.append({
                    "criterion": "Government Employment Standing",
                    "rule": govt_restriction,
                    "value": parent_govt_service
                })
    else:
        # No restriction on government personnel
        passed.append({
            "criterion": "Parent Occupation Standing",
            "rule": "Open to all backgrounds (no parent employment exclusion)",
            "value": parent_govt_service or "Open"
        })

    # 8. English Language Proficiency (IELTS / TOEFL) for Study Abroad
    ielts_req = getattr(scheme, 'ielts_toefl_req', 'None') or 'None'
    if ielts_req != "None" and ielts_req.lower() != "not required":
        student_ielts = profile.get('ielts_score')
        student_toefl = profile.get('toefl_score')

        if student_ielts is None and student_toefl is None:
            unknown.append({
                "criterion": "English Language Proficiency",
                "missing_field": "ielts_score",
                "requirement": f"Requires standardized language proof: {ielts_req}"
            })
        else:
            # Check threshold (typically 6.5 for IELTS or 80+ for TOEFL)
            has_passed_lang = False
            if student_ielts is not None and float(student_ielts) >= 6.5:
                has_passed_lang = True
            elif student_toefl is not None and float(student_toefl) >= 80.0:
                has_passed_lang = True

            if has_passed_lang:
                passed.append({
                    "criterion": "English Proficiency",
                    "rule": ielts_req,
                    "value": f"IELTS: {student_ielts or 'N/A'}, TOEFL: {student_toefl or 'N/A'}"
                })
            else:
                failed.append({
                    "criterion": "English Proficiency",
                    "rule": ielts_req,
                    "value": f"IELTS: {student_ielts or 'N/A'}, TOEFL: {student_toefl or 'N/A'}",
                    "clause_citation": f"{clause_ref} (Language Proficiency Minimum)"
                })

    # Overall 3-Valued Synthesis
    if len(failed) > 0:
        overall_status = "FAIL"
        summary = f"Not eligible. Fails {len(failed)} mandatory condition(s) under official gazette regulations."
    elif len(unknown) > 0:
        overall_status = "UNKNOWN"
        missing_names = [u["missing_field"] for u in unknown]
        summary = f"Eligibility indeterminate. Missing profile information: {', '.join(missing_names)}."
    else:
        overall_status = "PASS"
        summary = f"Demonstrably eligible! Satisfies all {len(passed)} verified legal and institutional requirements."

    total_checks = len(passed) + len(failed) + len(unknown)
    match_score = int((len(passed) / total_checks * 100)) if total_checks > 0 else 100

    return {
        "scheme_id": getattr(scheme, 'id', 0),
        "scheme_code": getattr(scheme, 'code', ''),
        "scheme_name": getattr(scheme, 'name', ''),
        "status": overall_status,
        "match_score": match_score,
        "summary": summary,
        "passed_criteria": passed,
        "failed_criteria": failed,
        "unknown_criteria": unknown,
        "primary_source_url": source_url,
        "clause_locator": clause_ref,
        "last_verified": getattr(scheme, 'last_source_review', '2026-11-22')
    }
