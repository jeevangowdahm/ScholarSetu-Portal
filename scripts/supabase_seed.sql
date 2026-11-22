INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MHRD-PMUSP', 'PM-USP Central Sector Scheme of Scholarship for College and University Students', 'Merit-based', 'Department of Higher Education, Ministry of Education (MoE)', 'Undergraduate',
            'All India', 'All', 80.0, 450000.0,
            '₹12,000/yr (UG 1st-3rd yr) & ₹20,000/yr (PG & 4th-5th yr)', 20000.0, 'Flagship central scholarship for meritorious students pursuing regular undergraduate and postgraduate degrees in colleges and universities recognized by AICTE/UGC.', 'https://scholarships.gov.in/Students',
            'National Scholarship Portal (NSP)', '31st October 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Postgraduate"]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Aadhaar Card (linked with active bank account)", "Class 12th Board Marksheet (Above 80th percentile)", "Annual Family Income Certificate (< \u20b94.5 Lakh)", "College Admission Proof & Bonafide Certificate", "Fee Receipt for the current academic session"]', '["Register on National Scholarship Portal (scholarships.gov.in) with OTR (One Time Registration).", "Complete Aadhaar Face eKYC authentication.", "Select ''Department of Higher Education -> PM-USP'' under Central Schemes.", "Fill academic details, upload Income Certificate and Bonafide.", "Submit and submit the hard copy with documents to your College Nodal Officer for verification."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.education.gov.in/sites/upload_files/mhrd/files/PM-USP_Guidelines_2024.pdf', 'Section 3.1 ''Eligibility Criteria'', Clause (b) & (c), Page 4',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'AICTE-PRAGATI', 'AICTE Pragati Scholarship for Girls (Technical Degree & Diploma)', 'Technical Education', 'All India Council for Technical Education (AICTE), MoE', 'Undergraduate',
            'All India', 'Female Only', 50.0, 800000.0,
            '₹50,000 per annum (Direct Benefit Transfer)', 50000.0, 'Prestigious scheme by AICTE to empower meritorious girl students pursuing technical degree or diploma courses in AICTE-approved institutions.', 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
            'National Scholarship Portal / AICTE', '15th November 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Diploma"]', '["Engineering", "Technology", "Pharmacy", "Architecture", "Any"]', '{"pwd_only": false, "girls_only": true, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Aadhaar Card of the applicant", "Class 10th & 12th / ITI Marksheet", "Admission letter from AICTE-approved institution", "Annual Family Income Certificate (< \u20b98 Lakh issued by Tahsildar)", "Family Declaration: Maximum two girl children per family eligible", "Bank Passbook seeded with Aadhaar"]', '["Apply online via National Scholarship Portal under AICTE section.", "Provide All India Council for Technical Education institute code.", "Upload valid income certificate and parent declaration.", "Institute level e-verification by college authorities.", "Disbursement of \u20b950,000 annually via DBT PFMS."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.aicte-india.org/sites/default/files/pragati_guidelines_degree.pdf', 'Section 2 ''Eligibility'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'AICTE-SAKSHAM', 'AICTE Saksham Scholarship for Specially Abled Students', 'Special Hardship', 'All India Council for Technical Education (AICTE)', 'Undergraduate',
            'All India', 'All', 40.0, 800000.0,
            '₹50,000 per annum lump sum for fees and assistive equipment', 50000.0, 'Dedicated financial empowerment for specially-abled students with disability >= 40% admitted to AICTE approved technical degree/diploma programs.', 'https://scholarships.gov.in/All-Scholarships',
            'National Scholarship Portal / AICTE', '15th November 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Diploma"]', '["Engineering", "Technology", "Pharmacy", "Architecture", "Any"]', '{"pwd_only": true, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Disability Certificate with UDID (Unique Disability ID) >= 40%", "Class 10th and 12th passing certificate", "Income Certificate issued by Competent Authority (< \u20b98.0 Lakh)", "Tuition fee receipt and college admission order", "Aadhaar-linked Bank account details"]', '["Register on NSP and submit disability certificate with UDID number.", "Attach admission order from AICTE approved college.", "Verification by Institute Verification Officer (INO).", "Direct cash benefit transfer of \u20b950,000/year to applicant bank account."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.aicte-india.org/sites/default/files/saksham_guidelines_degree.pdf', 'Section 2.2 ''Disability Benchmark Criteria'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'AICTE-SWANATH', 'AICTE Swanath Scholarship Scheme (Orphans, COVID-affected, Martyrs'' Wards)', 'Special Hardship', 'All India Council for Technical Education (AICTE)', 'Undergraduate',
            'All India', 'All', 40.0, 800000.0,
            '₹50,000 per annum till course completion', 50000.0, 'Compassionate scholarship for orphans, wards of armed forces/paramilitary personnel martyred in action, or students whose parents died due to COVID-19.', 'https://www.aicte-india.org/schemes/students-development-schemes/Swanath',
            'AICTE / National Scholarship Portal', '15th November 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Diploma"]', '["Engineering", "Technology", "Pharmacy", "Architecture", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": true, "ex_servicemen": false, "single_girl_child": false}',
            '["Orphan Certificate / Death Certificate of parents (including COVID proof if applicable)", "Shaheed / Gallantry / Martyr Certificate issued by Armed Forces (if applicable)", "Income certificate (< \u20b98 Lakh/yr)", "College admission letter & bonafide", "Aadhaar card and bank account proof"]', '["Select AICTE Swanath scheme on National Scholarship Portal.", "Upload supporting documentary proof of orphan/martyr/COVID impact.", "College verification on portal followed by AICTE state nod.", "Annual DBT payment of \u20b950,000."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.aicte-india.org/sites/default/files/swanath_guidelines_degree.pdf', 'Section 1.1 ''Beneficiary Categories'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOSJE-SC-POSTMATRIC', 'Post-Matric Scholarship for SC Students', 'Welfare-based', 'Ministry of Social Justice and Empowerment (MoSJE)', 'Undergraduate',
            'All India', 'All', 40.0, 250000.0,
            '100% Compulsory Fee Waiver + Monthly Maintenance (₹550 - ₹1,200/mo)', 35000.0, 'Centrally sponsored flagship welfare scheme covering complete compulsory non-refundable fees and monthly living maintenance for Scheduled Caste students in post-matric courses.', 'https://socialjustice.gov.in/schemes/post-matric-scholarship-for-sc-students',
            'National Scholarship Portal & State Portals', '30th November 2026', true,
            '["All India"]', '["SC"]', '["Higher Secondary", "Diploma", "Undergraduate", "Postgraduate", "Ph.D."]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Caste Certificate issued by Revenue Authority with verification barcode", "Income Certificate (Annual family income <= \u20b92.50 Lakh)", "Previous exam marksheet and college admission receipt", "Aadhaar number linked to NPCI bank mapper", "Hostel certificate if claiming hostel maintenance allowance"]', '["Apply via state portal (e.g., SSP Karnataka, MahaDBT, UP Scholarship) or NSP.", "Input caste certificate registration number for automatic DigiLocker validation.", "College verifies enrollment and approved course fee breakdown.", "Direct fund release (60% Central + 40% State share) directly to student."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://socialjustice.gov.in/public/ckeditor_assets/files/pms_sc_revised_guidelines.pdf', 'Section 4 ''Income Ceilings & Component Entitlement'', Clause 4.1, Page 6',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOTA-ST-POSTMATRIC', 'Post-Matric Scholarship for ST Students', 'Welfare-based', 'Ministry of Tribal Affairs (MoTA)', 'Undergraduate',
            'All India', 'All', 40.0, 250000.0,
            '100% Course Fee Reimbursement + Books & Maintenance Allowance', 32000.0, 'Substantial financial assistance for Scheduled Tribe students studying at post-matriculation or post-secondary stages across India.', 'https://tribal.nic.in/ScholarshiP.aspx',
            'National Scholarship Portal / MoTA', '30th November 2026', true,
            '["All India"]', '["ST"]', '["Higher Secondary", "Diploma", "Undergraduate", "Postgraduate", "Ph.D."]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["ST Tribe Certificate issued by Sub-Divisional Officer / Tehsildar", "Income Certificate (<= \u20b92.50 Lakh per annum)", "Previous Year Marksheet & Passing Certificate", "Fee Structure issued by the college/university", "Aadhaar card with active bank account"]', '["Submit application on NSP or respective State Tribal Welfare portal.", "Upload digital ST certificate and income proof.", "Verification by Institute Nodal Officer and District Welfare Officer.", "Direct Benefit Transfer to Aadhaar seeded bank account."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://tribal.nic.in/downloads/Education/PMS-ST-Revised-Guidelines.pdf', 'Section 5 ''Conditions of Eligibility'', Page 5',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOSJE-OBC-YASASVI', 'PM-YASASVI Post-Matric Scholarship for OBC, EBC & DNT Students', 'Welfare-based', 'Ministry of Social Justice and Empowerment (MoSJE)', 'Undergraduate',
            'All India', 'All', 45.0, 150000.0,
            'Up to ₹20,000/yr academic allowance + Tuition fee reimbursement', 20000.0, 'Central welfare initiative for Other Backward Classes (OBC), Economically Backward Classes (EBC), and De-notified, Nomadic Tribes (DNT).', 'https://yet.nta.ac.in/',
            'National Scholarship Portal', '31st October 2026', true,
            '["All India"]', '["OBC", "EWS"]', '["Higher Secondary", "Diploma", "Undergraduate", "Postgraduate"]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["OBC Non-Creamy Layer / EBC Certificate", "Income certificate proving annual income <= \u20b91.5 Lakh", "Class 10th / 12th Marks Memo", "College Bonafide and Enrollment Slip", "Aadhaar-seeded bank account details"]', '["Apply under PM-YASASVI scheme on NSP Portal.", "Verify OBC Non-Creamy Layer status.", "Institute scrutiny and district level sanctioning.", "DBT disbursement via Public Financial Management System (PFMS)."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://socialjustice.gov.in/writereaddata/UploadFile/PM_YASASVI_Guidelines_2023.pdf', 'Section 3 ''Target Beneficiary Groups & Income Norms'', Page 4',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'UGC-ISHAN-UDAY', 'Ishan Uday Special Scholarship for North Eastern Region (NER)', 'Merit-based', 'University Grants Commission (UGC), MoE', 'Undergraduate',
            'North Eastern States', 'All', 50.0, 450000.0,
            '₹5,400/mo (General Degree) to ₹7,800/mo (Technical/Medical)', 93600.0, 'Exclusive scholarship for permanent residents of Assam, Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, and Tripura for undergraduate study.', 'https://www.ugc.gov.in/ner/',
            'National Scholarship Portal / UGC', '15th November 2026', true,
            '["Assam", "Arunachal Pradesh", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Sikkim", "Tripura", "North Eastern States"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate"]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Permanent Resident Certificate (PRC) / Domicile of 8 NER States", "Class 12th passing marksheet", "Income Certificate (< \u20b94.5 Lakh)", "Bonafide certificate from recognized college/university in India", "Aadhaar linked bank account"]', '["Register on NSP and choose UGC -> Ishan Uday scheme.", "Upload Domicile Certificate issued by Deputy Commissioner / Competent Authority.", "College verification via UGC Samarth / NSP nodal login.", "Monthly DBT credit: \u20b95,400/month or \u20b97,800/month."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.ugc.gov.in/pdfnews/3400325_Ishan-Uday-Revised-Guidelines.pdf', 'Section 4 ''Eligibility Criteria'', Clause 4.2 ''Domicile'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'KAR-SSP-POSTMATRIC', 'Karnataka State Post-Matric Scholarship (SSP Karnataka)', 'State Welfare', 'Social Welfare & Backward Classes Dept, Government of Karnataka', 'Undergraduate',
            'Karnataka', 'All', 40.0, 250000.0,
            'Full Tuition & Exam Fee Reimbursement + Vidyasiri Food/Hostel Grant', 45000.0, 'Comprehensive Karnataka state scholarship covering tuition fees, lab fees, examination fees, and monthly food/accommodation assistance for domicile students.', 'https://ssp.postmatric.karnataka.gov.in/',
            'State Scholarship Portal (SSP Karnataka)', '31st December 2026', true,
            '["Karnataka"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Diploma", "Undergraduate", "Postgraduate", "Ph.D."]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Karnataka RD-numbered Caste & Income Certificate (from Nadakacheri)", "Student College Registration Number / USN", "e-Attestation of Marksheet, Fee Receipt, and Bonafide via e-Attestation portal", "Kutumba Family ID / Ration Card", "Aadhaar NPCI mapped bank account"]', '["Complete e-Attestation of marks card and fee receipt at college.", "Login to SSP Karnataka with Aadhaar and Kutumba ID.", "Fetch online Caste & Income certificate details via RD number.", "Submit application and track status through Taluk Welfare Officer."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://ssp.postmatric.karnataka.gov.in/docs/SSP_User_Manual_and_Guidelines_2024.pdf', 'Section 2 ''e-Attestation & Post-Matric Fee Reimbursement Guidelines'', Page 5',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOMA-BEGUM-HAZRAT', 'Begum Hazrat Mahal National Scholarship for Minority Girls', 'Girls & Minority', 'Ministry of Minority Affairs (MoMA)', 'Higher Secondary',
            'All India', 'Female Only', 50.0, 200000.0,
            '₹6,000 per annum (Direct Benefit Transfer)', 6000.0, 'Special educational assistance for meritorious girl students belonging to national minority communities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi).', 'https://scholarships.gov.in/All-Scholarships',
            'National Scholarship Portal', '31st October 2026', true,
            '["All India"]', '["Minority"]', '["Higher Secondary"]', '["Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": true, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Self-declaration / Minority Certificate", "Previous Class 10th marks card with >= 50% marks", "Annual family income certificate (< \u20b92.0 Lakh)", "School verification certificate signed by Principal", "Aadhaar card with student bank account details"]', '["Apply online through National Scholarship Portal under Ministry of Minority Affairs.", "Upload self-declaration of minority community and income proof.", "School level verification on portal.", "Direct benefit transfer of \u20b96,000 directly to student''s bank account."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://scholarships.gov.in/public/schemeGuidelines/MOMA_BegumHazratMahal.pdf', 'Section 3 ''Eligibility Criteria & Transition from MAEF'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOD-PMSS-EXSERVICEMEN', 'Prime Minister''s Scholarship Scheme (PMSS) for Wards of Ex-Servicemen & CAPF', 'Special Hardship', 'Kendriya Sainik Board (KSB), Ministry of Defence / MHA', 'Undergraduate',
            'All India', 'All', 60.0, 999999999.0,
            '₹36,000/yr (Girls: ₹3,000/mo) & ₹30,000/yr (Boys: ₹2,500/mo)', 36000.0, 'Encouraging higher technical and professional education for dependent wards and widows of Ex-Servicemen and Central Armed Police Forces / Assam Rifles.', 'https://ksb.gov.in/',
            'Kendriya Sainik Board / NSP', '30th November 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate"]', '["Engineering", "Medicine", "Technology", "Pharmacy", "Law", "Management", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": true, "single_girl_child": false}',
            '["Ex-Servicemen / Ex-Coast Guard / CAPF Discharge Book / PPO copy", "Certificate of Serving / Gallantry / Martyr status from Zilla Sainik Board", "Class 12th marksheet (Minimum 60% aggregate)", "College Admission Slip & Bonafide Certificate", "Bank passbook with Aadhaar linkage"]', '["Register on KSB website (ksb.gov.in) or National Scholarship Portal.", "Submit Zila Sainik Board (ZSB) / Rajya Sainik Board (RSB) verification.", "College verifies bona-fide enrollment in recognized professional degree.", "Disbursement of monthly stipend credited directly via DBT."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://ksb.gov.in/writereaddata/Portal/Images/pdf/PMSS_Guidelines_AY_2024_25.pdf', 'Section 3 ''Priority Categories (Category 1 to Category 6)'', Page 4',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOSJE-TOPCLASS-SC', 'Top Class Education Scheme for SC Students in Premier Institutes', 'Merit-based', 'Ministry of Social Justice and Empowerment (MoSJE)', 'Undergraduate',
            'All India', 'All', 50.0, 800000.0,
            'Full Tuition Fee + ₹3,000/mo Living + ₹45,000 Computer Grant', 250000.0, 'Full funding for meritorious SC students securing admission in premier notified institutions (IITs, IIMs, NITs, AIIMS, National Law Universities, IISc).', 'https://scholarships.gov.in/All-Scholarships',
            'National Scholarship Portal', '31st October 2026', true,
            '["All India"]', '["SC"]', '["Undergraduate", "Postgraduate"]', '["Engineering", "Medicine", "Management", "Law", "Science", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["All India Entrance Exam Rank Card (JEE Adv, NEET, CAT, CLAT)", "Admission letter from notified Top-Class institute", "Caste Certificate issued by Revenue Authority", "Income certificate (< \u20b98.0 Lakh per annum)", "Purchase bill for laptop/computer and books"]', '["Apply through Top Class SC scheme on National Scholarship Portal.", "Institute verifies JEE/NEET rank and enrollment in notified institute.", "Full tuition fee reimbursed directly to institute.", "Living expense allowance (\u20b936,000/yr) and computer grant credited to student."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://socialjustice.gov.in/public/ckeditor_assets/files/Top_Class_Education_SC_2024.pdf', 'Section 2 ''Notified Institutes & Full Fee Entitlement'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOE-NMMSS', 'National Means-cum-Merit Scholarship Scheme (NMMSS)', 'Merit-based', 'Department of School Education & Literacy, MoE', 'Secondary',
            'All India', 'All', 55.0, 350000.0,
            '₹12,000 per annum (₹1,000/month from Class 9 to 12)', 12000.0, 'Awarded to meritorious students from economically weaker sections to arrest dropouts after Class 8 and encourage continuation of secondary stage education.', 'https://scholarships.gov.in/All-Scholarships',
            'National Scholarship Portal', '31st October 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Secondary", "Higher Secondary"]', '["Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Class 7th & 8th marks card (Minimum 55% marks, 50% for SC/ST)", "State-level NMMS Selection Test Scorecard", "Income certificate (< \u20b93.50 Lakh)", "Enrollment certificate in Government or Govt-Aided school", "Aadhaar card with student bank account"]', '["Appear in State Level NMMS Competitive Examination in Class 8.", "Selected candidates apply on NSP with roll number.", "School verification followed by state nodal clearance.", "Direct payment of \u20b91,000 monthly (\u20b912,000/yr) through Class 9 to 12."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.education.gov.in/sites/upload_files/mhrd/files/NMMSS_Guidelines_Revised.pdf', 'Section 3 ''Selection Exam & Eligibility'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOE-CSIS-LOAN', 'Central Sector Interest Subsidy Scheme (CSIS) on Education Loans', 'Technical Education', 'Department of Higher Education, Ministry of Education', 'Undergraduate',
            'All India', 'All', 50.0, 450000.0,
            '100% Full Interest Waiver during Moratorium Period (Course + 1 year)', 75000.0, 'Government pays complete interest accrued during moratorium on education loans taken from scheduled commercial banks by Economically Weaker Section (EWS) students.', 'https://www.vidyalakshmi.co.in/',
            'Vidya Lakshmi Portal / Canara Bank Nodal', 'Rolling / Academic Session 2026-27', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Postgraduate"]', '["Engineering", "Medicine", "Management", "Technology", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Education Loan Sanction Letter from Scheduled Bank under IBA Scheme", "Income certificate proving annual parental income <= \u20b94.5 Lakh", "Admission letter for recognized professional/technical course in India", "College Bonafide & Fee payment receipts", "Aadhaar Card of student and co-borrower"]', '["Apply through the lending bank under the Central Scheme CSIS.", "Bank submits student subsidy claim on Canara Bank CSIS Web Portal.", "MoE verifies eligibility and releases full interest amount directly to the bank account.", "Borrower is exempted from paying any interest until 1 year after graduation."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.education.gov.in/sites/upload_files/mhrd/files/CSIS_Guidelines_MoE.pdf', 'Section 2 ''Moratorium Interest Subsidy Scope'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'UGC-SINGLE-GIRL', 'UGC Indira Gandhi Single Girl Child Postgraduate Scholarship', 'Girls & Minority', 'University Grants Commission (UGC), MoE', 'Postgraduate',
            'All India', 'Female Only', 50.0, 999999999.0,
            '₹36,200 per annum for 2 years (Total ₹72,400)', 36200.0, 'Special UGC scholarship to promote higher education among single girl children in families pursuing regular Master''s degree courses.', 'https://scholarships.gov.in/All-Scholarships',
            'National Scholarship Portal / UGC', '15th November 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate"]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": true, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": true}',
            '["Affidavit on \u20b950 Stamp Paper by parents certifying single girl child status", "Proof of admission in regular, full-time Master''s program", "Undergraduate Degree Marksheet & Convocation/Provisional", "Age proof (Birth Certificate or Class 10th marksheet, age < 30 years)", "Aadhaar card with bank passbook"]', '["Apply under UGC schemes on NSP.", "Upload notarized Single Girl Child affidavit and admission slip.", "University Nodal Officer verifies regular enrollment.", "Disbursed in annual installments of \u20b936,200 via DBT."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.ugc.gov.in/pdfnews/9384592_Guidelines-IGSGC-PG.pdf', 'Section 3 ''Nature of Postgraduate Courses Eligible'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'NSDL-VIDYASAARATHI', 'Vidyasaarathi Higher Education Assistance & Foundation Grants', 'Merit-based', 'NSDL e-Governance & Corporate CSR Foundations', 'Undergraduate',
            'All India', 'All', 60.0, 500000.0,
            '₹25,000 to ₹75,000 per annum towards College Tuition Fees', 50000.0, 'Empowers deserving students from lower-income backgrounds pursuing ITI, Polytechnic, General and Engineering undergraduate degrees.', 'https://www.vidyasaarathi.co.in/',
            'Vidyasaarathi Portal (NSDL)', '31st December 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Diploma", "Undergraduate"]', '["Engineering", "Technology", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Class 10th and 12th / Diploma Marksheet", "Current Year College Fee Receipt / Bonafide", "Family Income Certificate (<= \u20b95.0 Lakh)", "College identity card and Aadhaar proof", "Bank passbook or cancelled cheque"]', '["Sign up on Vidyasaarathi portal with mobile number and email.", "Complete student profile and upload documents.", "Browse matched CSR foundation schemes and submit application.", "Online interview / tele-verification followed by fee reimbursement."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www.vidyasaarathi.co.in/Vidyasaarathi/resources/Vidyasaarathi_General_CSR_Charter.pdf', 'Corporate CSR Education Charter, Page 1',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'FULBRIGHT-NEHRU-MD', 'Fulbright-Nehru Master''s Fellowships (USIEF USA)', 'International Fellowship', 'United States-India Educational Foundation (USIEF) / US State Dept', 'Postgraduate',
            'International', 'All', 55.0, 9999999.0,
            'Full J-1 tuition, monthly living stipend, health insurance & round-trip airfare', 3800000.0, 'Prestigious government-level fellowship for outstanding Indian citizens to pursue a master''s degree at select U.S. colleges and universities in specific priority fields.', 'https://www.usief.org.in/Fulbright-Nehru-Master-Fellowships.aspx',
            'USIEF Official Portal', '15th May 2026', false,
            '["All India", "International"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate"]', '["Arts", "Science", "Commerce", "Engineering", "Medicine", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true, "work_experience_min_years": 3, "return_home_commitment": true}',
            '["Valid Indian Passport", "Four-year bachelor''s degree marksheet or master''s degree", "Proof of at least three years of full-time professional work experience", "Three Letters of Recommendation (Confidential)", "Statement of Purpose (SOP) & Study Objectives Essay", "Signed commitment to return to India for minimum 2 years post-degree"]', '["Review eligible fields of study on official USIEF portal.", "Complete the online Fulbright-Nehru online application via Slate portal.", "Upload work experience certificates, academic transcripts, and personal statement.", "Submit before the annual deadline (typically mid-May).", "Shortlisted candidates undergo national interview in New Delhi."]', 'October 2026', 'verified',
            'AY 2026-27', 'https://www.usief.org.in/upload/FN-Master-Fellowship-Announcement-2026.pdf', 'Eligibility & Grant Benefits, Section 2, Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'CHEVENING-INDIA-MD', 'Chevening Scholarships for One-Year Master''s in the UK', 'International Fellowship', 'Foreign, Commonwealth & Development Office (FCDO), United Kingdom', 'Postgraduate',
            'International', 'All', 60.0, 9999999.0,
            'Full UK university tuition, monthly living allowance, travel & arrival grants', 3200000.0, 'The UK government''s international awards programme offering future leaders fully funded master''s study at any top UK university.', 'https://www.chevening.org/scholarship/india/',
            'Chevening UK FCDO', '5th November 2026', false,
            '["All India", "International"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate"]', '["Engineering", "Science", "Commerce", "Arts", "Medicine", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true, "work_experience_min_hours": 2800, "return_home_commitment": true}',
            '["Valid Indian Passport", "Undergraduate degree equivalent to an upper second-class 2:1 honours degree", "Proof of 2 years work experience (minimum 2,800 hours)", "Three eligible UK master''s course choices with unconditional offer", "Two references from professional/academic evaluators", "Four Chevening essay answers (Leadership, Networking, Study in UK, Career Plan)"]', '["Submit online application via Chevening portal by November.", "Apply independently to three eligible UK university master''s courses.", "Interview invitation sent in February for British High Commission in India.", "Secure at least one unconditional UK university offer by July."]', 'October 2026', 'verified',
            'AY 2026-27', 'https://www.chevening.org/guidance/eligibility-criteria/', 'Eligibility Criteria Clause 1-4, Web Guidance',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'ERASMUS-MUNDUS-JM', 'Erasmus Mundus Joint Masters (EMJM) European Union', 'International Fellowship', 'European Commission, European Union', 'Postgraduate',
            'International', 'All', 65.0, 9999999.0,
            'Full tuition waiver, €1,400 monthly living stipend & travel allowance for 24 months', 3500000.0, 'High-level integrated master programmes jointly delivered by an international consortium of higher education institutions across at least 2 European countries.', 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
            'European Commission Portal', '15th January 2027', false,
            '["All India", "International"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate"]', '["Engineering", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true}',
            '["Valid Passport", "Bachelor''s degree or equivalent (minimum 180 ECTS)", "Proof of English proficiency (IELTS/TOEFL or English medium certificate)", "Curriculum Vitae (Europass format)", "Motivation Letter tailored to the specific Joint Masters programme", "Two Academic Letters of Recommendation"]', '["Browse Erasmus Mundus Catalogue (EMJMD Catalogue) for chosen specialisation.", "Apply directly to the consortium coordinator website between October and January.", "Select ''Apply for Erasmus+ Scholarship'' in the course application.", "Ranking results announced by April for autumn intake."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://erasmus-plus.ec.europa.eu/sites/default/files/2024-programme-guide.pdf', 'Part B: Erasmus Mundus Actions, Section ''Scholarship Contribution'', Page 112',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'DAAD-STUDY-SCHOLAR', 'DAAD Study Scholarships for Postgraduate Studies (Germany)', 'International Fellowship', 'German Academic Exchange Service (DAAD), Germany', 'Postgraduate',
            'International', 'All', 70.0, 9999999.0,
            '€934 monthly stipend, health/accident insurance & lump-sum travel allowance', 1800000.0, 'Scholarships for international students to complete a full master''s or postgraduate degree at a state or state-recognized university in Germany.', 'https://www.daad.de/en/study-and-research-in-germany/scholarships/',
            'DAAD Official Portal', '15th October 2026', false,
            '["All India", "International"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate"]', '["Engineering", "Science", "Commerce", "Arts", "Medicine", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true}',
            '["Valid Passport", "Bachelor''s degree certificate (completed no more than 6 years ago)", "DAAD application form", "Detailed Letter of Motivation", "Admission letter from German university or proof of contact with department", "Language certificate (English or German depending on course)"]', '["Identify eligible German master''s programme via DAAD database.", "Register on DAAD portal and upload certificates and motivation letter.", "Submit by regional deadline (typically mid-October for India).", "Selection committee meets in February; awards notified in March."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/?status=3&origin=62&subjectGrps=&daad=&q=&page=1&detail=50026200', 'Call for Applications: Study Scholarships, Section ''Application Requirements'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MOSJE-NOS-OVERSEAS', 'National Overseas Scholarship (NOS) for SC, DNT and Landless Labourers', 'Central Government Overseas Fellowship', 'Ministry of Social Justice & Empowerment (MoSJE), Govt of India', 'Postgraduate',
            'All India', 'All', 60.0, 800000.0,
            'Full overseas tuition fee, USD 15,400 / GBP 9,900 annual allowance + airfare', 4500000.0, 'Government of India flagship scheme to facilitate low-income SC, DNT, and rural landless agricultural labour students to pursue Master''s and Ph.D. degrees in top 500 QS world ranked universities.', 'https://nosmsje.gov.in/',
            'MoSJE NOS Portal', '31st March 2026', false,
            '["All India", "International"]', '["SC", "DNT"]', '["Postgraduate", "Doctoral / Ph.D."]', '["Science", "Engineering", "Medicine", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true, "age_limit_years": 35}',
            '["Valid Indian Passport", "Caste Certificate (SC / DNT / Nomadic Tribe)", "Family Income Certificate (< Rs. 8.00 Lakhs issued by competent state authority)", "Unconditional Offer Letter from Top 500 QS World Ranking foreign university", "Class 10th age proof (Age must be below 35 years as on 1st April)", "Affidavit confirming no other family member has availed NOS in the same cycle"]', '["Obtain unconditional offer letter from foreign institution ranked within top 500 in QS.", "Register on nosmsje.gov.in when the portal opens (typically Feb-March).", "Upload caste, income, offer letter and academic credentials.", "Scrutiny by MoSJE verification committee.", "Disbursement of funds directly to student foreign account and university bursar."]', 'October 2026', 'verified',
            'AY 2025-26', 'https://nosmsje.gov.in/sites/default/files/NOS_Guidelines_2024-25.pdf', 'Section 4 ''Eligibility Criteria'', Clause 4.1 ''Income Cap'' & Clause 4.3 ''Ranked University'', Page 4',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'MAHA-DBT-POSTMATRIC', 'Government of Maharashtra Post-Matric Scholarship (MahaDBT)', 'State Welfare', 'Social Justice & Special Assistance Department, Govt of Maharashtra', 'Postgraduate',
            'Maharashtra', 'All', 50.0, 250000.0,
            '100% Tuition & Exam fee reimbursement + monthly maintenance allowance', 65000.0, 'Comprehensive fee reimbursement and subsistence allowance for Scheduled Caste and Neo-Buddhist students pursuing post-matric courses in Maharashtra.', 'https://mahadbt.maharashtra.gov.in/',
            'MahaDBT Official Portal, Directorate of Higher Education', '31st January 2026', true,
            '["Maharashtra"]', '["SC", "Neo-Buddhist"]', '["Undergraduate", "Postgraduate", "Diploma", "Professional Degree"]', '["Engineering", "Medicine", "Arts", "Science", "Commerce", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "maharashtra_domicile": true}',
            '["Maharashtra Domicile Certificate", "Caste Certificate & Caste Validity Certificate", "Tahsildar Certified Annual Income Certificate (<= Rs. 2.5 Lakh)", "Previous Year Marksheet (SSC / HSC / Degree)", "CAP Allotment Letter for professional courses", "Fee Receipt and College Bonafide Certificate"]', '["Register on mahadbt.maharashtra.gov.in with Aadhaar authentication.", "Create applicant profile and fill domicile and caste details.", "Select Social Justice & Special Assistance Department and Post-Matric scheme.", "Upload verified certificates and college admission receipt.", "Submit online application and track scrutiny status through institute nodal officer."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://mahadbt.maharashtra.gov.in/PDF/Post_Matric_Scholarship_Scheme_Rules.pdf', 'Section 4.1 ''Eligible Beneficiaries & Income Limit'', Page 6',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'TN-ADW-POSTMATRIC', 'Tamil Nadu Post-Matric Scholarship Scheme for SC/ST/SCA', 'State Welfare', 'Adi Dravidar and Tribal Welfare Department, Govt of Tamil Nadu', 'Undergraduate',
            'Tamil Nadu', 'All', 50.0, 250000.0,
            'Compulsory non-refundable fee waiver + special academic maintenance allowance', 55000.0, 'Full educational concession and maintenance allowance for SC, SCA, and ST candidates pursuing recognized higher education degree and diploma courses in Tamil Nadu.', 'https://tnescholarship.tn.gov.in/',
            'Adi Dravidar & Tribal Welfare Department Portal', '28th February 2026', true,
            '["Tamil Nadu"]', '["SC", "ST", "SCA"]', '["Undergraduate", "Postgraduate", "Diploma"]', '["Engineering", "Medicine", "Arts", "Science", "Commerce", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "tamil_nadu_domicile": true}',
            '["Tamil Nadu Domicile / Nativity Certificate", "Community Certificate from Competent Revenue Authority", "Current Annual Income Certificate (< Rs. 2.5 Lakhs)", "HSC / Class 12 Marksheet", "Institutional Admission & Fee Structure Certificate", "Bank Passbook linked with Aadhaar"]', '["Apply via TN e-Scholarship portal (tnescholarship.tn.gov.in).", "Verify institutional recognition and enter student admission number.", "Upload nativity and community digital certificates.", "Institutional verification by designated college nodal officer.", "Direct Benefit Transfer of maintenance allowance to bank account."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://www.tn.gov.in/scheme/data_view/6857', 'Government Order G.O. Ms. No. 6, AD&TW Dept, Clause 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'UP-SAMS-POSTMATRIC', 'Uttar Pradesh Post-Matric Scholarship & Fee Reimbursement', 'State Welfare', 'Social Welfare Department, Government of Uttar Pradesh', 'Undergraduate',
            'Uttar Pradesh', 'All', 50.0, 200000.0,
            'Non-refundable fee reimbursement up to ₹50,000 + monthly allowance', 50000.0, 'Financial assistance for higher education students residing in Uttar Pradesh covering tuition fee reimbursement and maintenance allowance across General, OBC, SC, ST and Minority groups.', 'https://scholarship.up.gov.in/',
            'UP Scholarship & Fee Reimbursement Online System', '15th January 2026', true,
            '["Uttar Pradesh"]', '["General", "OBC", "SC", "ST", "Minority"]', '["Undergraduate", "Postgraduate", "Diploma"]', '["Engineering", "Medicine", "Management", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "up_domicile": true}',
            '["UP Domicile Certificate (Niwas Praman Patra)", "Aadhaar Number and Aadhaar-seeded NPCI Bank Account", "Cast Certificate (Jati Praman Patra)", "Income Certificate (Aay Praman Patra - max 2L for General/OBC, 2.5L for SC/ST)", "Previous Qualifying Exam Marksheet", "Fee Receipt & Institute Verification Code"]', '["Register on scholarship.up.gov.in with high school roll number and Aadhaar.", "Complete student dashboard details and upload photo/signature.", "Verify Aadhaar with DigiLocker and OTP.", "Submit final lock to educational institute for online forwarding.", "Track scholarship status through Public Financial Management System (PFMS)."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://scholarship.up.gov.in/Rules_Regulations.aspx', 'Section 2 ''Rules for Post-Matric other than Inter'', Page 4',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'KER-EGRANTZ-POSTMATRIC', 'Kerala e-Grantz 3.0 Post-Matric Educational Concession', 'State Welfare', 'SC/ST Development Department, Government of Kerala', 'Undergraduate',
            'Kerala', 'All', 50.0, 250000.0,
            'Lump sum grant, actual tuition fee waiver, and monthly boarding assistance', 42000.0, 'State-wide educational assistance portal providing pre-matric and post-matric concessions to SC, ST, and OEC students in Kerala across all universities and accredited colleges.', 'https://egrantz.kerala.gov.in/',
            'Kerala e-Grantz Direct Benefit Portal', '28th February 2026', true,
            '["Kerala"]', '["SC", "ST", "OEC", "OBC"]', '["Undergraduate", "Postgraduate", "Diploma"]', '["Engineering", "Medicine", "Arts", "Science", "Commerce", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "kerala_domicile": true}',
            '["Kerala Nativity / Domicile Certificate", "Caste Certificate issued by Revenue Officer", "Family Annual Income Certificate (Revenue Department)", "Secondary & Higher Secondary Marksheets", "Aadhaar-linked Bank Passbook copy"]', '["One-time registration on egrantz.kerala.gov.in using Aadhaar.", "Select current academic course and educational institution.", "Upload e-District certified revenue documents.", "College verification and departmental sanction.", "Direct disbursement into student bank account via e-Kuber."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://egrantz.kerala.gov.in/Guidelines.pdf', 'Section 3 ''Post-Matric Fee Concession Guidelines'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'WB-SVMCM-HIGHERED', 'Swami Vivekananda Merit-cum-Means Scholarship (SVMCM West Bengal)', 'State Merit-cum-Means', 'Higher Education Department, Government of West Bengal', 'Undergraduate',
            'West Bengal', 'All', 60.0, 250000.0,
            '₹12,000 to ₹60,000 per annum depending on stream and academic level', 60000.0, 'Premier West Bengal merit-cum-means scholarship assisting deserving students from economically disadvantaged families to pursue higher education, engineering, medical, and postgraduate studies.', 'https://svmcm.wbhed.gov.in/',
            'West Bengal Higher Education Department', '31st December 2026', true,
            '["West Bengal"]', '["General", "OBC", "SC", "ST", "Minority", "Any"]', '["Undergraduate", "Postgraduate", "Diploma"]', '["Engineering", "Medicine", "Science", "Commerce", "Arts", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "wb_domicile": true}',
            '["West Bengal Domicile Certificate (Voter ID, Ration Card or Domicile proof)", "Marksheet of Madhyamik examination and subsequent qualifying examination (Min 60%)", "Annual Family Income Certificate (issued by SDO/BDO/Executive Officer)", "Admission Receipt of current semester/year", "Front page of Bank Passbook with IFSC and Account Number"]', '["Register at svmcm.wbhed.gov.in with Madhyamik roll number.", "Complete student profile and upload qualifying marksheets.", "Submit online application to the registered Directorate.", "Forwarded by Head of the Institution upon document verification.", "Fund sanctioned directly by Government of West Bengal."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://svmcm.wbhed.gov.in/assets/guidelines_svmcm.pdf', 'Section 2.1 ''Minimum Marks Eligibility'', Table 1, Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'TATA-TRUSTS-MEDICAL', 'Tata Trusts Medical and Healthcare Higher Education Grants', 'Private & CSR', 'Tata Trusts Individual Grants Programme, Mumbai', 'Undergraduate',
            'All India', 'All', 60.0, 600000.0,
            'Up to ₹50,000 towards institutional tuition fees', 50000.0, 'Philanthropic financial grant by Tata Trusts for students pursuing Bachelor of Medicine and Bachelor of Surgery (MBBS), BDS, Nursing, and Allied Health Sciences in recognized Indian colleges.', 'https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants',
            'Tata Trusts Official Philanthropic Portal', '15th November 2026', false,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Postgraduate"]', '["Medicine", "Allied Healthcare"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "medical_student": true}',
            '["NEET Scorecard and Allotment Letter", "College Bonafide Certificate mentioning current academic year", "Breakup of Annual Fee Structure on Official College Letterhead", "Family Income Certificate / Form 16 / ITR of parents", "Academic Transcripts of Class 10 and Class 12 (Minimum 60%)"]', '["Visit tatatrusts.org during the annual application window (typically August-November).", "Complete online application under Medical & Healthcare Grants.", "Upload fee receipts, NEET scorecard, and parent income proof.", "Applications reviewed by Tata Trusts selection committee.", "Direct disbursement of scholarship cheque or RTGS to college bursar."]', 'October 2026', 'verified_upcoming',
            'AY 2025-26', 'https://www.tatatrusts.org/upload/pdf/education-grants-guidelines.pdf', 'Healthcare Grants Policy 2024, Section 2 ''Eligible Courses'', Page 1',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'RELIANCE-FOUNDATION-UG', 'Reliance Foundation Undergraduate Scholarships', 'Private & CSR', 'Reliance Foundation CSR Initiatives, Mumbai', 'Undergraduate',
            'All India', 'All', 60.0, 1500000.0,
            'Up to ₹2,00,000 over degree duration + leadership development mentorship', 200000.0, 'Prestigious CSR scholarship supporting 5,000 meritorious first-year undergraduate students in any stream across India with financial aid and comprehensive leadership programs.', 'https://www.scholarships.reliancefoundation.org/',
            'Reliance Foundation Scholarship Desk', '6th October 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate"]', '["Engineering", "Science", "Commerce", "Arts", "Medicine", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "first_year_ug": true}',
            '["Class 12 Marksheet (Minimum 60% aggregate)", "Proof of full-time undergraduate admission in a recognized Indian college", "Household Income Proof (ITR / Salary Slip / Revenue Income Certificate)", "Aadhaar Card", "Disability Certificate if applicable"]', '["Check eligibility on scholarships.reliancefoundation.org.", "Complete online application form with personal and academic details.", "Take mandatory online aptitude screening test (60 mins: verbal, analytical, numerical).", "Selection based on aptitude test performance and socio-economic background.", "Results announced in December; direct fund transfer to scholar account."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://www.scholarships.reliancefoundation.org/UG_Scholarship_Information.pdf', 'Eligibility Criteria 2024-25, Section ''Aptitude Test & Income Bands'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'ADITYA-BIRLA-CAPITAL', 'Aditya Birla Capital Scholarship for School & Higher Education', 'Private & CSR', 'Aditya Birla Capital Foundation CSR', 'Undergraduate',
            'All India', 'All', 60.0, 600000.0,
            'Up to ₹60,000 for undergraduate professional and general degree courses', 60000.0, 'CSR initiative providing financial assistance to meritorious students from low-income families to prevent school dropouts and support uninterrupted college education.', 'https://www.adityabirlacapital.com/',
            'Aditya Birla Capital CSR Initiative', '30th November 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "School"]', '["Engineering", "Commerce", "Arts", "Science", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Marksheet of previous academic year (Min 60%)", "Government identity proof (Aadhaar Card / Voter ID)", "Current year college admission proof (Fee receipt, ID card, bonafide)", "Family income certificate (Salary slip / Form 16 / Tehsildar certificate)", "Bank account details of applicant or guardian"]', '["Apply online through designated CSR education portal.", "Fill academic details and family economic circumstances.", "Upload scanned documents and bank passbook.", "Telephonic interview and document verification by CSR partner.", "Direct disbursement of scholarship funds."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://www.adityabirlacapital.com/csr-policy', 'Education CSR Schedule, Clause 3 ''Scholarship Grant Norms'', Page 5',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'HDFC-BADHTE-KADAM', 'HDFC Bank Parivartan''s Badhte Kadam Scholarship', 'Private & CSR', 'HDFC Bank Parivartan CSR Programme, Mumbai', 'Undergraduate',
            'All India', 'All', 60.0, 600000.0,
            'Up to ₹1,00,000 per academic year for professional degree courses', 100000.0, 'High-impact CSR scholarship supporting high-performing students who are going through severe economic hardships or family crises to complete higher education.', 'https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility',
            'HDFC Bank Parivartan CSR Education Portal', '31st December 2026', true,
            '["All India"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Undergraduate", "Postgraduate", "Diploma"]', '["Engineering", "Medicine", "Commerce", "Arts", "Science", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false}',
            '["Previous educational marksheet (minimum 60% marks)", "Government issued ID proof (Aadhaar / Voter ID)", "Current year college admission letter and fee receipt", "Income proof (ITR / BPL card / Salary certificate / Income certificate)", "Proof of family crisis/hardship if applicable"]', '["Register on the official Parivartan Badhte Kadam portal.", "Complete student profile and upload income and academic documents.", "Submit application before the designated cycle deadline.", "Tele-verification and committee evaluation.", "Direct disbursement into verified student bank account."]', 'October 2026', 'verified_open',
            'AY 2025-26', 'https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility/parivartan', 'Badhte Kadam Guidelines 2024, Section 2 ''Special Crisis Category'', Page 3',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'COMMONWEALTH-UK-CSC', 'Commonwealth Master''s Scholarships (UK CSC & FCDO)', 'International Fellowship', 'Commonwealth Scholarship Commission in the UK / Ministry of Education, Govt of India', 'Postgraduate',
            'International', 'All', 65.0, 9999999.0,
            'Full UK tuition fees, monthly stipend (£1,347 or £1,652 London), airfare & visa', 3600000.0, 'Funded by the UK Foreign, Commonwealth & Development Office (FCDO) for talented individuals from Commonwealth countries to pursue full-time taught master''s courses at UK universities.', 'https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarships/',
            'Commonwealth Scholarship Commission UK', '17th October 2026', false,
            '["All India", "International"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate"]', '["Engineering", "Science", "Commerce", "Arts", "Medicine", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true, "return_home_commitment": true}',
            '["Valid Indian Passport / Proof of Indian Citizenship", "Undergraduate degree certificate (Minimum Upper Second Class 2:1 honours equivalent)", "Full academic transcripts of all higher education qualifications", "Two confidential references submitted via CSC online application system", "At least one offer of admission from a participating UK university", "Development Impact Statement across 4 distinct areas"]', '["Apply via the CSC online application system before the annual October deadline.", "Apply simultaneously to Indian nominating agency (Ministry of Education, Govt of India) portal if required.", "Secure an admission offer to an eligible UK university master''s programme.", "CSC selection committee reviews applications against academic merit and development impact.", "Awards confirmed in May; pre-departure briefings conducted by British Council India."]', 'October 2026', 'verified_upcoming',
            'AY 2026-27', 'https://cscuk.fcdo.gov.uk/wp-content/uploads/2024/08/terms-conditions-masters-scholarships-2025.pdf', 'CSC Terms and Conditions 2025, Section 3 ''General Eligibility'', Page 2',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;
INSERT INTO scholarships (
            code, name, category, ministry, level, state, gender, min_marks, max_income,
            benefit_amount, benefit_value_num, description, official_url, source_name, deadline,
            is_dbt, states_json, categories_json, levels_json, streams_json, special_conditions_json,
            documents_required_json, application_steps_json, verified_on, verification_status,
            academic_cycle, primary_source_doc_url, guideline_clause_locator, last_source_review
        ) VALUES (
            'RHODES-OXFORD-INDIA', 'Rhodes Scholarships for India (University of Oxford, UK)', 'International Fellowship', 'The Rhodes Trust, Rhodes House, Oxford University', 'Postgraduate',
            'International', 'All', 75.0, 9999999.0,
            'Full Oxford University tuition + annual living stipend (£19,092 p.a.) + airfare', 4800000.0, 'World''s preeminent postgraduate scholarship bringing five exceptional Indian scholars each year to the University of Oxford for two or more years of fully funded study.', 'https://www.rhodeshouse.ox.ac.uk/scholarships/the-rhodes-scholarship/',
            'The Rhodes Trust Oxford Portal', '1st August 2026', false,
            '["All India", "International"]', '["General", "OBC", "SC", "ST", "EWS", "Minority", "Any"]', '["Postgraduate", "Doctoral / Ph.D."]', '["Engineering", "Science", "Commerce", "Arts", "Medicine", "Any"]', '{"pwd_only": false, "girls_only": false, "orphan_covid": false, "ex_servicemen": false, "single_girl_child": false, "international_study": true, "age_limit_years": 25}',
            '["Valid Indian Passport", "Class 10 school leaving certificate (Proof of age; typically 18-24 years)", "Official undergraduate degree transcripts (First Class Honours or GPA >= 3.7)", "Curriculum Vitae (detailed leadership and extracurricular activities)", "Personal Statement (max 750 words) & Academic Statement of Study (max 350 words)", "Four to five confidential letters of recommendation (at least 3 academic)"]', '["Register on rhodeshouse.ox.ac.uk during open cycle (June to August).", "Submit personal essays, academic transcripts, and reference contact details.", "Regional preliminary interviews conducted in September/October.", "Final national interview in New Delhi before the Rhodes India Selection Committee.", "Selected scholars apply for Oxford university admission with guaranteed Rhodes funding."]', 'October 2026', 'verified_open',
            'AY 2026-27', 'https://www.rhodeshouse.ox.ac.uk/media/44882/information-for-candidates-india.pdf', 'Information for Candidates - India 2025, Section ''Eligibility Criteria'', Page 1',
            '2026-11-21'
        ) ON CONFLICT (code) DO NOTHING;