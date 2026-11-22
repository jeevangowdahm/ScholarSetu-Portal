import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  GraduationCap,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Bell,
  Lock,
  Mail,
  Building,
  DollarSign,
  MapPin,
  Sparkles,
  KeyRound,
  Copy,
  Check,
  X,
  Smartphone,
  Download,
  Trash2,
  Share2,
  Phone,
  FileText,
} from 'lucide-react';
import api from '../services/api';
import { StudentProfile } from '../types';
import { useAuth } from '../context/AuthContext';

export const ProfileSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Female');
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('');
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  const [currentCourse, setCurrentCourse] = useState('');
  const [institution, setInstitution] = useState('');
  const [academicScore, setAcademicScore] = useState<number | ''>(78);
  const [familyIncome, setFamilyIncome] = useState<number | ''>(220000);
  const [casteCategory, setCasteCategory] = useState('OBC');
  const [parentGovtService, setParentGovtService] = useState('None');
  const [studyAbroadTargetCountry, setStudyAbroadTargetCountry] = useState('India Only');
  const [ieltsScore, setIeltsScore] = useState<number | ''>('');

  // MFA State
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaSetupData, setMfaSetupData] = useState<{
    secret: string;
    qr_code_url: string;
    recovery_codes: string[];
  } | null>(null);
  const [mfaCodeInput, setMfaCodeInput] = useState('');
  const [mfaActionLoading, setMfaActionLoading] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');

  // Preferences
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [deadlineReminders, setDeadlineReminders] = useState(true);

  // Phone OTP Verification
  const [phoneInput, setPhoneInput] = useState((user as any)?.phone || '');
  const [phoneVerified, setPhoneVerified] = useState(!!(user as any)?.phone_verified);
  const [otpSent, setOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Data Export & Share
  const [exportLoading, setExportLoading] = useState(false);

  // Account Deletion
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get<any>('/api/v1/student/profile');
        const profile = res?.profile || res?.data || res;
        if (profile) {
          if (profile.dob) setDob(profile.dob);
          if (profile.gender) setGender(profile.gender);
          if (profile.state) setState(profile.state);
          if (profile.district) setDistrict(profile.district);
          if (profile.education_level) setEducationLevel(profile.education_level);
          if (profile.current_course) setCurrentCourse(profile.current_course);
          if (profile.institution) setInstitution(profile.institution);
          if (profile.academic_score !== undefined && profile.academic_score !== null) {
            setAcademicScore(profile.academic_score);
          }
          if (profile.family_income !== undefined && profile.family_income !== null) {
            setFamilyIncome(profile.family_income);
          }
          if (profile.caste_category) setCasteCategory(profile.caste_category);
          if (profile.parent_govt_service) setParentGovtService(profile.parent_govt_service);
          if (profile.study_abroad_target_country) setStudyAbroadTargetCountry(profile.study_abroad_target_country);
          if (profile.ielts_score !== undefined && profile.ielts_score !== null) setIeltsScore(profile.ielts_score);
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const payload: Partial<StudentProfile> = {
        dob: dob || undefined,
        gender,
        state,
        district: district || undefined,
        education_level: educationLevel,
        current_course: currentCourse || undefined,
        institution: institution || undefined,
        academic_score: academicScore !== '' ? Number(academicScore) : undefined,
        family_income: familyIncome !== '' ? Number(familyIncome) : undefined,
        caste_category: casteCategory,
        parent_govt_service: parentGovtService,
        study_abroad_target_country: studyAbroadTargetCountry || undefined,
        ielts_score: ieltsScore !== '' ? Number(ieltsScore) : undefined,
      };

      await api.put('/api/v1/student/profile', payload);
      setSuccessMsg('Profile updated successfully! Eligibility engine rules updated.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const initiateMfaSetup = async () => {
    setMfaError(null);
    setMfaActionLoading(true);
    try {
      const data = await api.get<any>('/api/v1/auth/mfa/setup');
      setMfaSetupData(data);
      setShowMfaModal(true);
    } catch (err: any) {
      setMfaError(err.message || 'Failed to initialize MFA setup');
    } finally {
      setMfaActionLoading(false);
    }
  };

  const confirmMfaEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaError(null);
    setMfaActionLoading(true);
    try {
      await api.post('/api/v1/auth/mfa/enable', { code: mfaCodeInput.trim() });
      setShowMfaModal(false);
      setMfaSetupData(null);
      setMfaCodeInput('');
      setSuccessMsg('Two-Factor Authentication (TOTP) successfully activated!');
      if (refreshUser) await refreshUser();
    } catch (err: any) {
      setMfaError(err.message || 'Invalid 6-digit TOTP code. Please try again.');
    } finally {
      setMfaActionLoading(false);
    }
  };

  const confirmMfaDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaError(null);
    setMfaActionLoading(true);
    try {
      await api.post('/api/v1/auth/mfa/disable', { password: disablePassword });
      setShowDisableModal(false);
      setDisablePassword('');
      setSuccessMsg('Two-Factor Authentication has been disabled.');
      if (refreshUser) await refreshUser();
    } catch (err: any) {
      setMfaError(err.message || 'Failed to disable MFA. Please check your password.');
    } finally {
      setMfaActionLoading(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    if (!phoneInput || phoneInput.trim().length < 10) {
      setPhoneMsg({ type: 'error', text: 'Please enter a valid 10-digit mobile number' });
      return;
    }
    setPhoneLoading(true);
    setPhoneMsg(null);
    try {
      const res: any = await api.post('/api/v1/auth/phone/send-otp', { phone: phoneInput.trim() });
      setOtpSent(true);
      const hint = res.debug_otp ? ` (Dev Test Code: ${res.debug_otp})` : '';
      setPhoneMsg({ type: 'success', text: (res.message || 'Verification OTP sent to your phone.') + hint });
    } catch (err: any) {
      setPhoneMsg({ type: 'error', text: err.message || 'Failed to dispatch phone OTP' });
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (!phoneOtp || phoneOtp.trim().length !== 6) {
      setPhoneMsg({ type: 'error', text: 'Enter the 6-digit OTP code received' });
      return;
    }
    setPhoneLoading(true);
    setPhoneMsg(null);
    try {
      const res: any = await api.post('/api/v1/auth/phone/verify-otp', {
        phone: phoneInput.trim(),
        otp: phoneOtp.trim(),
      });
      setPhoneVerified(true);
      setOtpSent(false);
      setPhoneOtp('');
      setPhoneMsg({ type: 'success', text: res.message || 'Phone number verified successfully!' });
      if (refreshUser) await refreshUser();
    } catch (err: any) {
      setPhoneMsg({ type: 'error', text: err.message || 'Invalid or expired OTP code' });
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleExportData = async () => {
    setExportLoading(true);
    try {
      const data = await api.get<any>('/api/v1/student/export');
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scholarsetu_export_${user?.full_name?.replace(/\s+/g, '_') || 'student'}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => window.URL.revokeObjectURL(url), 5000);
      setSuccessMsg('Your personal data archive was exported successfully.');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to export profile data');
    } finally {
      setExportLoading(false);
    }
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent(`ScholarSetu Academic Profile Snapshot - ${user?.full_name || 'Student'}`);
    const body = encodeURIComponent(
      `Hello,\n\nHere is my verified academic profile snapshot from ScholarSetu AI:\n\n` +
      `Name: ${user?.full_name}\n` +
      `Email: ${user?.email}\n` +
      `Education Level: ${educationLevel}\n` +
      `Current Course: ${currentCourse || 'N/A'}\n` +
      `Institution: ${institution || 'N/A'}\n` +
      `State: ${state}\n` +
      `Category: ${casteCategory}\n\n` +
      `Generated by ScholarSetu AI — India's Premier Scholarship Platform.`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmation !== 'DELETE MY ACCOUNT') {
      setDeleteError('You must type "DELETE MY ACCOUNT" exactly to confirm.');
      return;
    }
    if (!deletePassword) {
      setDeleteError('Please enter your account password.');
      return;
    }
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      await api.post('/api/v1/auth/delete-account', {
        confirmation: deleteConfirmation,
        password: deletePassword,
      });
      alert('Your account and all associated data have been permanently deleted.');
      logout();
      navigate('/');
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete account. Please verify your password.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-aurora-purple mb-1">
            <User className="w-4 h-4" />
            <span>Account & Identity</span>
          </div>
          <h1 className="text-3xl font-extrabold text-navy font-display tracking-tight">
            Student Profile & Settings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Accurate profile data powers deterministic eligibility matching and automated document checklist verification.
          </p>
        </div>

        {successMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8">
          
          {/* Section 1: Personal & Identification */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <h2 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-aurora-purple" />
              <span>Personal Identity</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.full_name || ''}
                  className="w-full px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Transgender">Transgender</option>
                  <option value="Any">Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Academic Details */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <h2 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-aurora-purple" />
              <span>Academic Background</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Current Education Level
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                >
                  <option value="School">School (Class 9-10)</option>
                  <option value="Higher Secondary">Higher Secondary (Class 11-12)</option>
                  <option value="Undergraduate">Undergraduate (UG / Degree)</option>
                  <option value="Postgraduate">Postgraduate (PG / Masters)</option>
                  <option value="PhD/Doctoral">PhD / Doctoral Research</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Current Course / Degree
                </label>
                <input
                  type="text"
                  value={currentCourse}
                  onChange={(e) => setCurrentCourse(e.target.value)}
                  placeholder="e.g. B.Tech Computer Science"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Institution / University
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g. National Institute of Technology"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Academic Score / Cutoff (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={academicScore}
                  onChange={(e) => setAcademicScore(e.target.value !== '' ? Number(e.target.value) : '')}
                  placeholder="e.g. 82.4"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Social Category & Domicile */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <h2 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-aurora-purple" />
              <span>Social Category & Domicile</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Caste / Social Category
                </label>
                <select
                  value={casteCategory}
                  onChange={(e) => setCasteCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                >
                  <option value="General">General (Unreserved)</option>
                  <option value="OBC">OBC (Other Backward Classes)</option>
                  <option value="SC">SC (Scheduled Caste)</option>
                  <option value="ST">ST (Scheduled Tribe)</option>
                  <option value="EWS">EWS (Economically Weaker Section)</option>
                  <option value="Minority">Religious Minority</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Annual Family Income (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={familyIncome}
                  onChange={(e) => setFamilyIncome(e.target.value !== '' ? Number(e.target.value) : '')}
                  placeholder="e.g. 200000"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Domicile State
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                >
                  <option value="All India">All India / National</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Delhi">Delhi NCR</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Bihar">Bihar</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="West Bengal">West Bengal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  District (Optional)
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Bengaluru Urban"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Parent Govt Employment Status
                </label>
                <select
                  value={parentGovtService}
                  onChange={(e) => setParentGovtService(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                >
                  <option value="None">None / Private / Self-Employed / Agriculture</option>
                  <option value="Group A / Class 1">Group A / Class 1 Gazetted (Excluded from Means Grants)</option>
                  <option value="Group B">Group B Officer</option>
                  <option value="Group C / D">Group C / Group D Employee</option>
                  <option value="PSU / Bank">PSU / Nationalized Bank / Defense</option>
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Mandatory for central means-cum-merit and post-matric government restrictions.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Target Study Abroad Country
                </label>
                <select
                  value={studyAbroadTargetCountry}
                  onChange={(e) => setStudyAbroadTargetCountry(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                >
                  <option value="India Only">None / India Only</option>
                  <option value="United Kingdom">United Kingdom (Chevening, Commonwealth)</option>
                  <option value="Germany">Germany (DAAD, Research Fellowships)</option>
                  <option value="United States">United States (Fulbright-Nehru, AAUW)</option>
                  <option value="Japan">Japan (MEXT Scholarship)</option>
                  <option value="European Union">European Union (Erasmus Mundus)</option>
                  <option value="Australia">Australia (Australia Awards)</option>
                  <option value="Canada">Canada</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  English Test Score (IELTS / TOEFL)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="120"
                  value={ieltsScore}
                  onChange={(e) => setIeltsScore(e.target.value !== '' ? Number(e.target.value) : '')}
                  placeholder="e.g. 7.5 (IELTS band) or 100 (TOEFL)"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Preferences & Alerts */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <h2 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
              <Bell className="w-4 h-4 text-aurora-purple" />
              <span>Notifications & Reminders</span>
            </h2>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-navy block">Deadline Expiration Reminders</span>
                  <span className="text-[11px] text-slate-500">Receive alerts 7 days and 48 hours before scholarship submission closes.</span>
                </div>
                <input
                  type="checkbox"
                  checked={deadlineReminders}
                  onChange={(e) => setDeadlineReminders(e.target.checked)}
                  className="w-4 h-4 text-aurora-purple rounded focus:ring-aurora-purple"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-navy block">New Matching Scheme Digest</span>
                  <span className="text-[11px] text-slate-500">Weekly email when new state or central schemes match your profile.</span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 text-aurora-purple rounded focus:ring-aurora-purple"
                />
              </label>
            </div>
          </div>

          {/* Section 5: Enterprise Security & Multi-Factor Authentication (MFA) */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base font-bold text-navy">
                  Two-Factor Authentication (TOTP / 2FA)
                </h2>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  user?.mfa_enabled
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {user?.mfa_enabled ? 'Active & Enforced' : 'Not Configured'}
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Enhance account security using RFC 6238 Time-based One-Time Passwords (TOTP). Compatible with Google Authenticator, Authy, Microsoft Authenticator, and 1Password.
            </p>

            {user?.mfa_enabled ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                <div className="flex items-center space-x-3">
                  <Smartphone className="w-5 h-5 text-emerald-600" />
                  <div>
                    <span className="block text-xs font-bold text-emerald-900">Authenticator App Protection Active</span>
                    <span className="block text-[11px] text-emerald-700">6-digit dynamic code is required on every new device login.</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDisableModal(true)}
                  className="px-4 py-2 text-xs font-bold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition"
                >
                  Disable 2FA
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center space-x-3">
                  <KeyRound className="w-5 h-5 text-aurora-purple" />
                  <div>
                    <span className="block text-xs font-bold text-navy">Standard Password-Only Mode</span>
                    <span className="block text-[11px] text-slate-500">Protect your government document vault from credential stuffing attacks.</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={initiateMfaSetup}
                  disabled={mfaActionLoading}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#263B73] hover:bg-[#1a2b54] rounded-xl shadow-sm transition flex items-center space-x-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{mfaActionLoading ? 'Loading...' : 'Set Up Two-Factor Auth'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Section 6: Mobile Phone & SMS/OTP Verification */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-indigo-600" />
                <h2 className="text-base font-bold text-navy">Mobile Number &amp; OTP Verification</h2>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  phoneVerified
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {phoneVerified ? 'Phone Verified' : 'Unverified'}
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Verify your mobile number to receive critical DBT release notices, scheme deadline warnings, and document verification updates.
            </p>

            {phoneMsg && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  phoneMsg.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border border-rose-200 text-rose-700'
                }`}
              >
                {phoneMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{phoneMsg.text}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    disabled={phoneVerified}
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40 disabled:opacity-60"
                  />
                </div>
                {!phoneVerified && (
                  <button
                    type="button"
                    onClick={handleSendPhoneOtp}
                    disabled={phoneLoading || !phoneInput}
                    className="px-5 py-2.5 bg-[#263B73] hover:bg-[#1a2b54] text-white text-xs font-bold rounded-xl transition shadow-xs disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>{phoneLoading ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}</span>
                  </button>
                )}
              </div>

              {otpSent && !phoneVerified && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 animate-in fade-in">
                  <label className="block text-xs font-bold text-navy">
                    Enter the 6-Digit OTP sent to +91 {phoneInput}:
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={6}
                      value={phoneOtp}
                      onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-36 px-3 py-2 bg-white border border-slate-300 rounded-xl text-center text-sm font-mono font-bold tracking-widest text-navy focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyPhoneOtp}
                      disabled={phoneLoading || phoneOtp.length !== 6}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-xs disabled:opacity-50"
                    >
                      {phoneLoading ? 'Verifying...' : 'Verify Phone'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 7: Data Privacy & Export (GDPR & DPDP Act Compliance) */}
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/70">
            <div className="flex items-center gap-2 mb-4">
              <Download className="w-5 h-5 text-[#263B73]" />
              <h2 className="text-base font-bold text-navy">Personal Data Export &amp; Privacy</h2>
            </div>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              In accordance with data protection regulations, you can download a complete structured export of your academic records, shortlisted schemes, and verification timestamps, or share a snapshot directly.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportData}
                disabled={exportLoading}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#172746] text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-2 shadow-xs disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-[#263B73]" />
                <span>{exportLoading ? 'Generating Export...' : 'Download My Data (JSON)'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareEmail}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#172746] text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-2 shadow-xs"
              >
                <Share2 className="w-4 h-4 text-aurora-purple" />
                <span>Share Snapshot via Email</span>
              </button>
            </div>
          </div>

          {/* Section 8: Danger Zone - Permanent Account Deletion */}
          <div className="bg-rose-50/50 rounded-3xl p-6 sm:p-8 border border-rose-200/90 shadow-xs">
            <div className="flex items-center gap-2 mb-2 text-rose-800">
              <Trash2 className="w-5 h-5 text-rose-600" />
              <h2 className="text-base font-bold">Danger Zone: Permanent Account Deletion</h2>
            </div>
            <p className="text-xs text-rose-700 mb-4 leading-relaxed">
              Permanently delete your ScholarSetu AI account, academic profile, application tracking history, and completely purge all encrypted documents stored in your private Document Vault. <strong>This action cannot be undone.</strong>
            </p>

            {deleteError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="space-y-3 max-w-lg bg-white p-5 rounded-2xl border border-rose-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Type <span className="font-mono text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">DELETE MY ACCOUNT</span> to confirm:
                </label>
                <input
                  type="text"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder="DELETE MY ACCOUNT"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Your Account Password:
                </label>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleteLoading || deleteConfirmation !== 'DELETE MY ACCOUNT' || !deletePassword}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition disabled:opacity-50 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{deleteLoading ? 'Purging Account & Data...' : 'Permanently Delete My Account'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-aurora-purple hover:bg-aurora-purple/90 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile & Update Matching</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* MFA Setup Modal */}
        {showMfaModal && mfaSetupData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-display font-extrabold text-lg text-navy">Set Up Authenticator App</h3>
                </div>
                <button
                  onClick={() => setShowMfaModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {mfaError && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{mfaError}</span>
                </div>
              )}

              <div className="mt-4 space-y-4">
                <div>
                  <span className="text-xs font-bold text-navy block mb-1">Step 1: Scan QR Code</span>
                  <p className="text-[11px] text-slate-500 mb-3">
                    Open Google Authenticator, Authy, or Microsoft Authenticator and scan this QR code:
                  </p>
                  <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <img
                      src={mfaSetupData.qr_code_url}
                      alt="TOTP QR Code"
                      className="w-44 h-44 rounded-xl shadow-xs"
                    />
                    <div className="mt-3 text-center">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Or enter manual key</span>
                      <code className="text-xs font-mono font-bold text-navy tracking-widest bg-white px-2 py-1 rounded-md border border-slate-200 select-all">
                        {mfaSetupData.secret}
                      </code>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-navy block">Step 2: Save Emergency Recovery Codes</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(mfaSetupData.recovery_codes.join('\n'));
                        alert('Recovery codes copied to clipboard!');
                      }}
                      className="text-[11px] text-aurora-purple font-bold hover:underline flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy All</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Save these single-use codes safely. If you lose your phone, these are the only way to recover access.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {mfaSetupData.recovery_codes.map((code, idx) => (
                      <span key={idx} className="font-mono text-[11px] text-center font-bold text-navy bg-white py-1 px-1.5 rounded border border-slate-200">
                        {code}
                      </span>
                    ))}
                  </div>
                </div>

                <form onSubmit={confirmMfaEnable} className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-navy block mb-1">Step 3: Confirm 6-Digit Code</span>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      required
                      value={mfaCodeInput}
                      onChange={(e) => setMfaCodeInput(e.target.value)}
                      placeholder="e.g. 123456"
                      className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-center text-base font-mono font-bold tracking-widest text-navy focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="submit"
                      disabled={mfaActionLoading || mfaCodeInput.trim().length !== 6}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition disabled:opacity-50"
                    >
                      {mfaActionLoading ? 'Activating...' : 'Activate 2FA'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* MFA Disable Modal */}
        {showDisableModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-display font-extrabold text-base text-navy">Disable Two-Factor Authentication</h3>
                <button
                  onClick={() => setShowDisableModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {mfaError && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{mfaError}</span>
                </div>
              )}

              <form onSubmit={confirmMfaDisable} className="mt-4 space-y-4">
                <p className="text-xs text-slate-600">
                  Please enter your account password to confirm disabling Two-Factor Authentication.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Account Password</label>
                  <input
                    type="password"
                    required
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDisableModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={mfaActionLoading || !disablePassword}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition disabled:opacity-50"
                  >
                    {mfaActionLoading ? 'Disabling...' : 'Confirm Disable'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
