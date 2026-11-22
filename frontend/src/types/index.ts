export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  auth_provider: 'local' | 'google';
  is_verified: boolean;
  mfa_enabled?: boolean;
  created_at: string;
}

export interface StudentProfile {
  id: number;
  user_id: number;
  dob?: string;
  gender?: string;
  state?: string;
  district?: string;
  education_level?: string;
  current_course?: string;
  institution?: string;
  academic_score?: number;
  family_income?: number;
  caste_category?: string;
  parent_govt_service?: string;
  study_abroad_target_country?: string;
  ielts_score?: number;
  preferred_language?: string;
  preferences_json?: string;
}

export interface ScholarshipSource {
  id: number;
  source_name: string;
  circular_title: string;
  official_doc_url: string;
  clause_locator: string;
  verified_date: string;
}

export interface Scholarship {
  id: number;
  code: string;
  name: string;
  category: string;
  provider_type?: string;
  ministry?: string;
  level: string;
  state: string;
  gender: string;
  min_marks: number;
  max_income: number;
  benefit_amount: string;
  benefit_value_num: number;
  description: string;
  official_url: string;
  source_name: string;
  deadline: string;
  is_dbt: boolean;
  states_json: string;
  categories_json: string;
  levels_json: string;
  streams_json: string;
  special_conditions_json: string;
  documents_required_json: string;
  application_steps_json: string;
  verified_on: string;
  verification_status: string;
  academic_cycle: string;
  primary_source_doc_url: string;
  guideline_clause_locator: string;
  last_source_review: string;
  sources?: ScholarshipSource[];
}

export interface EligibilityResult {
  scheme_id: number;
  scheme_code: string;
  scheme_name: string;
  status: 'PASS' | 'FAIL' | 'UNKNOWN';
  match_score: number;
  summary: string;
  passed_criteria: Array<{ criterion: string; rule: string; value: string }>;
  failed_criteria: Array<{ criterion: string; rule: string; value: string; clause_citation: string }>;
  unknown_criteria: Array<{ criterion: string; missing_field: string }>;
  primary_source_url: string;
  clause_locator: string;
}

export interface VaultDocument {
  id: number;
  user_id: number;
  category: string;
  doc_name: string;
  original_filename: string;
  storage_path: string;
  mime_type: string;
  file_size_bytes: number;
  sha256_hash: string;
  encryption_cipher: string;
  key_envelope_id: string;
  is_quarantined: boolean;
  quarantine_reason?: string;
  expiry_date?: string;
  verified_status: string;
  uploaded_at: string;
}

export type ApplicationStage =
  | 'interested'
  | 'preparing'
  | 'ready_to_apply'
  | 'submitted'
  | 'under_review'
  | 'additional_info_required'
  | 'interview'
  | 'approved'
  | 'rejected'
  | 'waitlisted'
  | 'disbursed'
  | 'withdrawn';

export interface ApplicationTimelineEvent {
  from_status: string | null;
  to_status: string;
  timestamp: string;
  note: string;
}

export interface ApplicationChecklistItem {
  id: number;
  title: string;
  required: boolean;
  verified: boolean;
  linked_vault_id?: number | null;
  completed: boolean;
}

export interface ApplicationTaskItem {
  id: number;
  title: string;
  due_date?: string;
  completed: boolean;
}

export interface ApplicationReminderItem {
  id: number;
  days_before: number;
  label: string;
  enabled: boolean;
}

export interface ScholarshipApplication {
  id: number;
  user_id: number;
  scheme_id?: number | null;
  scheme?: Scholarship;
  reference_no?: string;
  status: ApplicationStage;
  academic_year: string;
  is_manual: boolean;
  custom_scholarship_name?: string;
  custom_provider?: string;
  custom_official_url?: string;
  custom_amount?: string;
  display_name: string;
  display_provider: string;
  display_url?: string;
  display_amount?: string;
  deadline?: string;
  submission_date?: string;
  notes?: string;
  approved_amount: number;
  disbursed_amount: number;
  timeline: ApplicationTimelineEvent[];
  checklist: ApplicationChecklistItem[];
  tasks: ApplicationTaskItem[];
  reminders: ApplicationReminderItem[];
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'deadline' | 'status' | 'vault' | 'security' | 'info';
  is_read: boolean;
  deep_link?: string;
  created_at: string;
}

export interface SaarthiMessage {
  id?: number;
  sender: 'user' | 'saarthi';
  content: string;
  citations?: Array<{
    scheme_code: string;
    source_url: string;
    clause: string;
  }>;
  created_at?: string;
}
