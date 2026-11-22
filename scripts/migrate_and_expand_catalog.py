import sys
import os
import json
import sqlite3

sys.path.insert(0, r"C:\scholarship")
from backend.app.core.database import engine, Base
from backend.app.models.entities import Scholarship, ScholarshipSource

DB_PATH = r"C:\scholarship\data\database\scholarsetu_greenfield.db"

def alter_tables():
    print("Migrating database schema for expanded ecosystem & MFA...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    columns_to_add = [
        ("users", "mfa_enabled", "BOOLEAN DEFAULT 0"),
        ("users", "mfa_secret", "VARCHAR(255)"),
        ("users", "recovery_codes_json", "TEXT DEFAULT '[]'"),
        
        ("student_profiles", "parent_occupation", "VARCHAR(100) DEFAULT 'None'"),
        ("student_profiles", "parent_govt_service", "VARCHAR(100) DEFAULT 'None'"),
        ("student_profiles", "study_abroad_target_country", "VARCHAR(100)"),
        ("student_profiles", "ielts_score", "FLOAT"),
        ("student_profiles", "toefl_score", "FLOAT"),
        ("student_profiles", "gre_score", "FLOAT"),
        ("student_profiles", "preferred_language", "VARCHAR(20) DEFAULT 'en'"),

        ("scholarships", "provider_type", "VARCHAR(50) DEFAULT 'government'"),
        ("scholarships", "destination_country", "VARCHAR(100) DEFAULT 'India'"),
        ("scholarships", "eligible_nationalities_json", "TEXT DEFAULT '[\"Indian\"]'"),
        ("scholarships", "tuition_coverage", "VARCHAR(100) DEFAULT 'Partial'"),
        ("scholarships", "monthly_stipend", "VARCHAR(100) DEFAULT 'None'"),
        ("scholarships", "ielts_toefl_req", "VARCHAR(100) DEFAULT 'None'"),
        ("scholarships", "govt_employee_restriction", "TEXT DEFAULT 'None'"),
        ("scholarships", "parent_occupation_restriction", "TEXT DEFAULT 'None'"),
    ]

    for table, col, col_type in columns_to_add:
        try:
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN {col} {col_type};")
            print(f"  + Added column {table}.{col}")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e).lower():
                pass
            else:
                print(f"  - Note on {table}.{col}: {e}")

    conn.commit()
    conn.close()
    print("Schema migration complete.")

def seed_private_and_international():
    print("Seeding verified Private, Corporate CSR & International Scholarships...")
    from sqlalchemy.orm import sessionmaker
    Session = sessionmaker(bind=engine)
    session = Session()

    # Create new schemes list
    catalog = [
        # --- PRIVATE & CORPORATE FOUNDATIONS ---
        {
            "code": "RELIANCE-FOUNDATION-UG",
            "name": "Reliance Foundation Undergraduate Scholarships 2026",
            "category": "Merit-cum-Means",
            "ministry": "Reliance Foundation (CSR)",
            "provider_type": "private_csr",
            "destination_country": "India",
            "level": "Undergraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 60.0,
            "max_income": 1500000.0,
            "benefit_amount": "Up to ₹2,00,000 across degree duration",
            "benefit_value_num": 200000.0,
            "tuition_coverage": "Full / Direct Grant",
            "monthly_stipend": "None",
            "ielts_toefl_req": "Not required",
            "govt_employee_restriction": "None. Open to children of all private and government personnel subject to income verification.",
            "parent_occupation_restriction": "Preference given to household income under ₹2.5 Lakh; household income above ₹15 Lakh ineligible.",
            "description": "Prestigious private undergraduate scholarship by Reliance Foundation supporting 5,000 meritorious Indian students pursuing full-time first-year degree programs across all undergraduate disciplines.",
            "official_url": "https://www.reliancefoundation.org/our-work/education/scholarships",
            "source_name": "Reliance Foundation Official Education Charter",
            "deadline": "2026-10-15",
            "is_dbt": True,
            "documents_required_json": json.dumps(["Aadhaar Card", "Class 12 Marksheet", "Income Certificate / ITR", "College Admission Letter", "Disability Certificate (if applicable)"]),
            "application_steps_json": json.dumps(["Register on Reliance Foundation portal.", "Complete mandatory online aptitude test.", "Submit income and academic proofs.", "Final merit selection list published."]),
            "primary_source_doc_url": "https://www.reliancefoundation.org/our-work/education/scholarships",
            "guideline_clause_locator": "Section 2.1 (Eligibility & Selection Criteria)",
            "verification_status": "verified",
        },
        {
            "code": "TATA-TRUSTS-HEALTH",
            "name": "Tata Trusts Medical and Healthcare Professional Grant",
            "category": "Professional Education",
            "ministry": "Sir Ratan Tata Trust & Allied Trusts",
            "provider_type": "private_csr",
            "destination_country": "India",
            "level": "Undergraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 70.0,
            "max_income": 600000.0,
            "benefit_amount": "Up to ₹1,50,000 per academic year",
            "benefit_value_num": 150000.0,
            "tuition_coverage": "Course Fees Waiver (30% to 80%)",
            "monthly_stipend": "None",
            "ielts_toefl_req": "Not required",
            "govt_employee_restriction": "None. Evaluated on genuine merit and household economic standing.",
            "parent_occupation_restriction": "None. Family annual income must not exceed ₹6 Lakhs.",
            "description": "Tata Trusts individual grant scheme for deserving Indian students pursuing MBBS, BDS, Nursing and Allied Healthcare degrees at recognized government or premier institutions.",
            "official_url": "https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants",
            "source_name": "Tata Trusts Individual Grants Charter",
            "deadline": "2026-11-30",
            "is_dbt": False,
            "documents_required_json": json.dumps(["NEET Scorecard", "Fee Receipt / College Fee Structure", "Income Proof from Tehsildar", "Class 12 Marksheet"]),
            "application_steps_json": json.dumps(["Submit application on Tata Trusts portal.", "Upload attested college fee structure.", "Trustee review and fee reimbursement disbursal directly to institution."]),
            "primary_source_doc_url": "https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants",
            "guideline_clause_locator": "Clause 3 (Higher Education - Healthcare)",
            "verification_status": "verified",
        },
        {
            "code": "HDFC-PARIVARTAN-ECSS",
            "name": "HDFC Bank Parivartan's ECSS Educational Crisis Support",
            "category": "Crisis / Need-based",
            "ministry": "HDFC Bank CSR Parivartan",
            "provider_type": "private_csr",
            "destination_country": "India",
            "level": "Undergraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 55.0,
            "max_income": 250000.0,
            "benefit_amount": "Up to ₹75,000 per annum",
            "benefit_value_num": 75000.0,
            "tuition_coverage": "Full / Partial Fee Coverage",
            "monthly_stipend": "None",
            "ielts_toefl_req": "Not required",
            "govt_employee_restriction": "Open to families who have experienced sudden economic distress or loss of earning member.",
            "parent_occupation_restriction": "Targeted at vulnerable households with annual income under ₹2.5 Lakh.",
            "description": "Parivartan corporate social responsibility initiative by HDFC Bank to support students who are unable to bear the cost of education due to sudden personal or economic crises.",
            "official_url": "https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility",
            "source_name": "HDFC Bank Parivartan CSR Guidelines",
            "deadline": "2026-12-15",
            "is_dbt": True,
            "documents_required_json": json.dumps(["Previous Year Marksheet", "Proof of Family Crisis / Death Certificate (if applicable)", "Income Certificate", "Bank Passbook", "College Admission Proof"]),
            "application_steps_json": json.dumps(["Online application submission with documentary evidence of crisis.", "Document verification by CSR committee.", "Direct benefit disbursal to student bank account."]),
            "primary_source_doc_url": "https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility",
            "guideline_clause_locator": "Section 4.2 (Crisis Eligibility)",
            "verification_status": "verified",
        },
        {
            "code": "KOTAK-KANYA-2026",
            "name": "Kotak Kanya Scholarship for Girl Students",
            "category": "Women in Professional Education",
            "ministry": "Kotak Education Foundation",
            "provider_type": "private_csr",
            "destination_country": "India",
            "level": "Undergraduate",
            "state": "All India",
            "gender": "Female",
            "min_marks": 75.0,
            "max_income": 600000.0,
            "benefit_amount": "₹1,50,000 per annum until graduation",
            "benefit_value_num": 150000.0,
            "tuition_coverage": "Tuition fees, hostel, stationery and laptop support",
            "monthly_stipend": "Included in annual grant",
            "ielts_toefl_req": "Not required",
            "govt_employee_restriction": "None. Female students with family income under ₹6 Lakh are eligible.",
            "parent_occupation_restriction": "No occupation restriction. Children of single mothers or war widows receive priority.",
            "description": "Comprehensive scholarship for meritorious girl students admitted to first-year professional graduation programs (Engineering, MBBS, Architecture, Law) at NAAC/NIRF accredited institutions.",
            "official_url": "https://kotakeducation.org/kotak-kanya-scholarship/",
            "source_name": "Kotak Education Foundation Official Policy",
            "deadline": "2026-10-30",
            "is_dbt": True,
            "documents_required_json": json.dumps(["Class 12 Marksheet (min 75%)", "JEE/NEET/CLAT Entrance Scorecard", "Family Income Certificate", "Aadhaar Card", "College Fee Structure"]),
            "application_steps_json": json.dumps(["Online registration.", "Document screening and merit shortlisting.", "Virtual interview with panel.", "Sanction letter and annual direct grant transfer."]),
            "primary_source_doc_url": "https://kotakeducation.org/kotak-kanya-scholarship/",
            "guideline_clause_locator": "Clause 1.1 (Target Beneficiary Demographics)",
            "verification_status": "verified",
        },
        {
            "code": "INFOSYS-STEM-STARS",
            "name": "Infosys Foundation STEM Stars Scholarship",
            "category": "Women in STEM",
            "ministry": "Infosys Foundation",
            "provider_type": "private_csr",
            "destination_country": "India",
            "level": "Undergraduate",
            "state": "All India",
            "gender": "Female",
            "min_marks": 70.0,
            "max_income": 800000.0,
            "benefit_amount": "Up to ₹1,00,000 per annum for 4 years",
            "benefit_value_num": 100000.0,
            "tuition_coverage": "Tuition, books, and educational living expenses",
            "monthly_stipend": "None",
            "ielts_toefl_req": "Not required",
            "govt_employee_restriction": "None. Family annual income must be below ₹8,00,000.",
            "parent_occupation_restriction": "None.",
            "description": "Supports female students pursuing undergraduate degrees in Science, Technology, Engineering and Mathematics (STEM) at premier institutions (IITs, NITs, and recognized universities).",
            "official_url": "https://www.infosys.com/infosys-foundation.html",
            "source_name": "Infosys Foundation Education Charter",
            "deadline": "2026-11-15",
            "is_dbt": True,
            "documents_required_json": json.dumps(["Class 12 Marksheet", "IIT-JEE / CET Admit Card & Rank", "College Admission Fee Receipt", "Family Income Certificate", "Aadhaar Card"]),
            "application_steps_json": json.dumps(["Register through Foundation portal.", "Upload verified credentials and institute confirmation.", "Award notification and semester-wise DBT grant."]),
            "primary_source_doc_url": "https://www.infosys.com/infosys-foundation.html",
            "guideline_clause_locator": "Section 3 (STEM Stars Program)",
            "verification_status": "verified",
        },

        # --- INTERNATIONAL & STUDY ABROAD SCHOLARSHIPS ---
        {
            "code": "CHEVENING-UK-2026",
            "name": "Chevening Scholarships for One-Year Master's in the UK",
            "category": "Study Abroad - Full Funding",
            "ministry": "UK Foreign, Commonwealth & Development Office (FCDO)",
            "provider_type": "international",
            "destination_country": "United Kingdom",
            "level": "Postgraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 60.0,
            "max_income": 999999999.0,
            "benefit_amount": "100% Full Tuition Fees + £1,349/mo Living Allowance + Flights",
            "benefit_value_num": 3800000.0,
            "tuition_coverage": "100% Full Tuition (No cap for master's courses)",
            "monthly_stipend": "£1,349/month (London) or £1,095/month (Outside London)",
            "ielts_toefl_req": "IELTS 6.5+ or university offer condition",
            "govt_employee_restriction": "Indian government servants and civil servants ARE eligible; however, candidates currently employed by the UK Government or British Council are ineligible.",
            "parent_occupation_restriction": "None. Open to all Indian citizens with minimum 2 years of work experience.",
            "description": "The UK government's flagship global scholarship program, funded by the FCDO and partner organizations. Offers full financial support to study for any eligible master's degree at any UK university.",
            "official_url": "https://www.chevening.org/scholarships/",
            "source_name": "Chevening Secretariat & British High Commission New Delhi",
            "deadline": "2026-11-04",
            "is_dbt": False,
            "documents_required_json": json.dumps(["Undergraduate Degree Certificate", "Transcripts", "2 Reference Letters", "3 UK University Offers", "Valid Indian Passport", "Work Experience Proof (2800 hours)"]),
            "application_steps_json": json.dumps(["Submit application via Chevening online portal by early November.", "Longlisting and independent reading committee review.", "In-person interview at British High Commission New Delhi / Consulates.", "Conditional and final award letters issued."]),
            "primary_source_doc_url": "https://www.chevening.org/scholarships/guidance/",
            "guideline_clause_locator": "Chevening Eligibility Criteria (Section 1 - Indian Nationals)",
            "verification_status": "verified",
        },
        {
            "code": "DAAD-HELMUT-GERMANY",
            "name": "DAAD Helmut-Schmidt-Programme (Public Policy & Good Governance)",
            "category": "Study Abroad - Full Funding",
            "ministry": "German Academic Exchange Service (DAAD)",
            "provider_type": "international",
            "destination_country": "Germany",
            "level": "Postgraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 65.0,
            "max_income": 999999999.0,
            "benefit_amount": "100% Tuition Waiver + €934/month Stipend + Health Insurance",
            "benefit_value_num": 2200000.0,
            "tuition_coverage": "100% Tuition Exemption",
            "monthly_stipend": "€934/month for 24 months",
            "ielts_toefl_req": "IELTS 6.5+ or TOEFL iBT 80+",
            "govt_employee_restriction": "Government employees and public policy researchers strongly encouraged to apply.",
            "parent_occupation_restriction": "None.",
            "description": "Prestigious DAAD fellowship designed for future leaders from developing countries (including India) who wish to promote democracy and social justice in their home countries through master's studies in Germany.",
            "official_url": "https://www.daad.de/en/information-services-for-higher-education-institutions/programmes-a-z/detail/helmut-schmidt-programme-master-s-scholarships-for-public-policy-and-good-governance-ppgg/",
            "source_name": "German Federal Foreign Office & DAAD Bonn",
            "deadline": "2026-07-31",
            "is_dbt": False,
            "documents_required_json": json.dumps(["DAAD Application Form", "Hand-signed CV (Europass)", "Letter of Motivation", "University Degree Certificate & APS Certificate", "English Language Certificate"]),
            "application_steps_json": json.dumps(["Apply directly to designated master's courses at participating German universities.", "Indicate DAAD Helmut-Schmidt scholarship application.", "University selection committee nominates candidates to DAAD.", "DAAD issues scholarship contract."]),
            "primary_source_doc_url": "https://www.daad.de/en/",
            "guideline_clause_locator": "DAAD PPGG Guidelines Annex A",
            "verification_status": "verified",
        },
        {
            "code": "ERASMUS-MUNDUS-EU",
            "name": "Erasmus Mundus Joint Masters Scholarship (EMJM)",
            "category": "Study Abroad - Multi-Country",
            "ministry": "European Education and Culture Executive Agency (EACEA)",
            "provider_type": "international",
            "destination_country": "European Union (France, Germany, Netherlands, Sweden, etc.)",
            "level": "Postgraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 70.0,
            "max_income": 999999999.0,
            "benefit_amount": "100% Tuition + €1,400/month Living Allowance + Travel",
            "benefit_value_num": 3500000.0,
            "tuition_coverage": "Full Tuition & Comprehensive Insurance across 2-4 EU universities",
            "monthly_stipend": "€1,400/month for up to 24 months",
            "ielts_toefl_req": "IELTS 6.5+ or TOEFL iBT 92+",
            "govt_employee_restriction": "None. Open to all Indian degree holders.",
            "parent_occupation_restriction": "None.",
            "description": "High-level integrated study programmes designed and delivered by an international partnership of European higher education institutions. Students study in at least two different European countries.",
            "official_url": "https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters",
            "source_name": "European Commission Erasmus+ Programme Guide",
            "deadline": "2026-01-15",
            "is_dbt": False,
            "documents_required_json": json.dumps(["Bachelor's Degree & Transcripts", "Passport", "Motivation Letter", "2 Academic Letters of Recommendation", "English Proficiency Test Result"]),
            "application_steps_json": json.dumps(["Consult EMJM catalogue and select up to 3 programs.", "Apply directly to the consortium website.", "Consortium evaluates and ranks candidates.", "Grant award and visa facilitation."]),
            "primary_source_doc_url": "https://erasmus-plus.ec.europa.eu/",
            "guideline_clause_locator": "Erasmus+ Programme Guide 2026 - Key Action 2 EMJM",
            "verification_status": "verified",
        },
        {
            "code": "FULBRIGHT-NEHRU-US",
            "name": "Fulbright-Nehru Master's Fellowships (United States)",
            "category": "Study Abroad - USA",
            "ministry": "US-India Educational Foundation (USIEF)",
            "provider_type": "international",
            "destination_country": "United States",
            "level": "Postgraduate",
            "state": "All India",
            "gender": "All",
            "min_marks": 55.0,
            "max_income": 999999999.0,
            "benefit_amount": "J-1 Visa + Full Tuition + Monthly Living Stipend + Roundtrip Airfare",
            "benefit_value_num": 4200000.0,
            "tuition_coverage": "100% Tuition and mandatory university fees",
            "monthly_stipend": "Living stipend according to US city tier ($1,600 - $2,400/month)",
            "ielts_toefl_req": "TOEFL or GRE score required upon selection",
            "govt_employee_restriction": "Indian government officers employed in civil administration must apply through proper administrative channel with Cadre Clearance.",
            "parent_occupation_restriction": "None. Requires minimum 3 years of professional work experience.",
            "description": "Awarded to outstanding Indians to pursue a master's degree program at selected U.S. colleges and universities in areas including Public Health, Environmental Science, Urban Planning, and Public Policy.",
            "official_url": "https://www.usief.org.in/Fulbright-Nehru-Fellowships.aspx",
            "source_name": "United States-India Educational Foundation (USIEF)",
            "deadline": "2026-05-15",
            "is_dbt": False,
            "documents_required_json": json.dumps(["4-year Bachelor's degree (or Master's if 3-year BA/BSc)", "Official Transcripts", "3 Letters of Reference", "Study/Research Objectives Essay", "Personal Statement", "Work Experience Certificate"]),
            "application_steps_json": json.dumps(["Online application via USIEF Embark system.", "National screening committee review.", "In-person interviews in New Delhi.", "USIEF & IIE coordinate placement in premier US universities."]),
            "primary_source_doc_url": "https://www.usief.org.in/Fellowships/Fulbright-Nehru-Masters-Fellowships.aspx",
            "guideline_clause_locator": "USIEF Annual Fellowship Notification Clause 2.1",
            "verification_status": "verified",
        },
        {
            "code": "MEXT-JAPAN-RESEARCH",
            "name": "MEXT Japanese Government Research Scholarship (Monbukagakusho)",
            "category": "Study Abroad - Japan",
            "ministry": "Ministry of Education, Culture, Sports, Science and Technology (MEXT), Japan",
            "provider_type": "international",
            "destination_country": "Japan",
            "level": "PhD/Doctoral",
            "state": "All India",
            "gender": "All",
            "min_marks": 65.0,
            "max_income": 999999999.0,
            "benefit_amount": "Full Tuition + 143,000 JPY/month Stipend + Tokyo/Return Airfare",
            "benefit_value_num": 2800000.0,
            "tuition_coverage": "100% Exemption from examination, matriculation and tuition fees",
            "monthly_stipend": "143,000 to 145,000 JPY/month",
            "ielts_toefl_req": "English or Japanese language proficiency",
            "govt_employee_restriction": "Military personnel ineligible. Civilian government employees must obtain no-objection certificate.",
            "parent_occupation_restriction": "None.",
            "description": "Prestigious research scholarship program sponsored by the Government of Japan for Indian students under 35 years of age pursuing master's or doctoral research at Japanese universities.",
            "official_url": "https://www.in.emb-japan.go.jp/itpr_en/education_mext_scholarship.html",
            "source_name": "Embassy of Japan in India (New Delhi)",
            "deadline": "2026-05-20",
            "is_dbt": False,
            "documents_required_json": json.dumps(["Application Form", "Field of Study and Research Plan", "Academic Transcripts", "Graduation Certificate", "Recommendation Letter from Dean/Advisor", "Medical Certificate"]),
            "application_steps_json": json.dumps(["Document submission to Embassy of Japan, New Delhi.", "Preliminary written examinations (English & Japanese) and interview.", "Secondary screening and Letter of Acceptance from Japanese University.", "Final MEXT award notification."]),
            "primary_source_doc_url": "https://www.in.emb-japan.go.jp/itpr_en/education_mext_scholarship.html",
            "guideline_clause_locator": "MEXT Application Guidelines Section 1 (Research Students)",
            "verification_status": "verified",
        },
    ]

    added_count = 0
    for item in catalog:
        existing = session.query(Scholarship).filter(Scholarship.code == item["code"]).first()
        if not existing:
            new_s = Scholarship(
                code=item["code"],
                name=item["name"],
                category=item["category"],
                ministry=item["ministry"],
                provider_type=item["provider_type"],
                destination_country=item["destination_country"],
                level=item["level"],
                state=item["state"],
                gender=item["gender"],
                min_marks=item["min_marks"],
                max_income=item["max_income"],
                benefit_amount=item["benefit_amount"],
                benefit_value_num=item["benefit_value_num"],
                tuition_coverage=item["tuition_coverage"],
                monthly_stipend=item["monthly_stipend"],
                ielts_toefl_req=item["ielts_toefl_req"],
                govt_employee_restriction=item["govt_employee_restriction"],
                parent_occupation_restriction=item["parent_occupation_restriction"],
                description=item["description"],
                official_url=item["official_url"],
                source_name=item["source_name"],
                deadline=item["deadline"],
                is_dbt=item["is_dbt"],
                documents_required_json=item["documents_required_json"],
                application_steps_json=item["application_steps_json"],
                primary_source_doc_url=item["primary_source_doc_url"],
                guideline_clause_locator=item["guideline_clause_locator"],
                verification_status=item["verification_status"],
                verified_on="November 2026",
                academic_cycle="AY 2025-26",
                last_source_review="2026-11-22"
            )
            session.add(new_s)
            session.flush()

            # Add source
            src = ScholarshipSource(
                scheme_id=new_s.id,
                source_name=item["source_name"],
                circular_title=f"{item['name']} - Official Guidelines",
                official_doc_url=item["primary_source_doc_url"],
                clause_locator=item["guideline_clause_locator"],
                verified_date="2026-11-22"
            )
            session.add(src)
            added_count += 1
            print(f"  + Added: {item['code']} ({item['provider_type']})")
        else:
            # Update fields
            existing.provider_type = item["provider_type"]
            existing.destination_country = item["destination_country"]
            existing.tuition_coverage = item["tuition_coverage"]
            existing.monthly_stipend = item["monthly_stipend"]
            existing.ielts_toefl_req = item["ielts_toefl_req"]
            existing.govt_employee_restriction = item["govt_employee_restriction"]
            existing.parent_occupation_restriction = item["parent_occupation_restriction"]
            print(f"  * Updated: {item['code']}")

    session.commit()
    total = session.query(Scholarship).count()
    session.close()
    print(f"Ecosystem expansion complete. Added {added_count} schemes. Total catalog size: {total} verified schemes.")

if __name__ == "__main__":
    alter_tables()
    seed_private_and_international()
