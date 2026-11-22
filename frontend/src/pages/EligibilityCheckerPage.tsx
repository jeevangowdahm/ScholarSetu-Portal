import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  Sliders,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  BookOpen,
  DollarSign,
  GraduationCap,
  ChevronRight,
  ExternalLink,
  Printer,
  Download,
  FileText,
  X,
} from 'lucide-react';
import api from '../services/api';
import { EligibilityResult, StudentProfile } from '../types';
import { useAuth } from '../context/AuthContext';

export const EligibilityCheckerPage: React.FC = () => {
  const { user } = useAuth();

  // Profile criteria input state
  const [level, setLevel] = useState('Undergraduate');
  const [category, setCategory] = useState('OBC');
  const [state, setState] = useState('Karnataka');
  const [gender, setGender] = useState('Female');
  const [score, setScore] = useState<number | string>(78);
  const [income, setIncome] = useState<number | string>(220000);
  const [parentGovtService, setParentGovtService] = useState('None');
  const [studyAbroadTargetCountry, setStudyAbroadTargetCountry] = useState('India Only');
  const [ieltsScore, setIeltsScore] = useState<number | string>('');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<EligibilityResult[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PASS' | 'UNKNOWN' | 'FAIL'>('PASS');
  const [showReportModal, setShowReportModal] = useState(false);

  // Load existing profile if logged in
  useEffect(() => {
    if (user) {
      api.get<any>('/api/v1/student/profile')
        .then((res) => {
          const profile = res?.profile || res?.data || res;
          if (profile) {
            if (profile.education_level) setLevel(profile.education_level);
            if (profile.caste_category) setCategory(profile.caste_category);
            if (profile.state) setState(profile.state);
            if (profile.gender) setGender(profile.gender);
            if (profile.academic_score) setScore(profile.academic_score);
            if (profile.family_income) setIncome(profile.family_income);
            if (profile.parent_govt_service) setParentGovtService(profile.parent_govt_service);
            if (profile.study_abroad_target_country) setStudyAbroadTargetCountry(profile.study_abroad_target_country);
            if (profile.ielts_score) setIeltsScore(profile.ielts_score);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleRunEvaluation = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        education_level: level,
        caste_category: category,
        state: state,
        gender: gender,
        academic_score: score !== '' ? Number(score) : undefined,
        family_income: income !== '' ? Number(income) : undefined,
        parent_govt_service: parentGovtService,
        destination_country: studyAbroadTargetCountry !== 'India Only' ? studyAbroadTargetCountry : undefined,
        ielts_score: ieltsScore !== '' ? Number(ieltsScore) : undefined,
      };

      const evaluated = await api.post<any>('/api/v1/eligibility/evaluate', payload);
      const items = Array.isArray(evaluated) ? evaluated : (evaluated?.results || evaluated?.data || []);
      setResults(items);
    } catch (err) {
      console.error('Failed to run deterministic evaluation', err);
    } finally {
      setLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    handleRunEvaluation();
  }, []);

  const passList = results.filter((r) => r.status === 'PASS');
  const unknownList = results.filter((r) => r.status === 'UNKNOWN');
  const failList = results.filter((r) => r.status === 'FAIL');

  const displayedList =
    activeTab === 'ALL'
      ? results
      : activeTab === 'PASS'
      ? passList
      : activeTab === 'UNKNOWN'
      ? unknownList
      : failList;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-aurora-purple/10 border border-aurora-purple/20 text-aurora-purple text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Deterministic 3-Valued Rule Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy font-display tracking-tight mb-3">
            Scholarship Eligibility Calculator
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Unlike probabilistic AI models that guess or hallucinate eligibility, our engine applies strict Boolean logic (PASS / UNKNOWN / FAIL) with verified gazette citations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Criteria Input Form (4 cols) */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-200 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-aurora-purple" />
                  <h2 className="text-sm font-bold text-navy uppercase tracking-wider">Your Parameters</h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLevel('Undergraduate');
                    setCategory('General');
                    setState('All India');
                    setGender('Any');
                    setScore(75);
                    setIncome(250000);
                  }}
                  className="text-xs text-slate-400 hover:text-navy flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <form onSubmit={handleRunEvaluation} className="space-y-4">
                {/* Level */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Education Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="School">School (Class 9-10)</option>
                    <option value="Higher Secondary">Higher Secondary (Class 11-12)</option>
                    <option value="Undergraduate">Undergraduate (UG / College)</option>
                    <option value="Postgraduate">Postgraduate (PG / Masters)</option>
                    <option value="PhD/Doctoral">PhD / Doctoral Research</option>
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Social Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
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

                {/* State */}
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

                {/* Gender */}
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
                    <option value="Any">Any / Not Specified</option>
                  </select>
                </div>

                {/* Score */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Academic Marks / Score (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    placeholder="e.g. 78.5"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                {/* Income */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Annual Family Income (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    placeholder="e.g. 250000"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {Number(income) > 0 ? `₹${Number(income).toLocaleString('en-IN')} / year` : 'No income specified'}
                  </span>
                </div>

                {/* Parent Govt Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Parent Govt Service
                  </label>
                  <select
                    value={parentGovtService}
                    onChange={(e) => setParentGovtService(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="None">None / Private / Self-Employed</option>
                    <option value="Group A / Class 1">Group A / Class 1 Gazetted (Excluded from Means Grants)</option>
                    <option value="Group B">Group B Officer</option>
                    <option value="Group C / D">Group C / Group D Employee</option>
                    <option value="PSU / Bank">PSU / Nationalized Bank / Defense</option>
                  </select>
                </div>

                {/* Target Country */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Destination Country
                  </label>
                  <select
                    value={studyAbroadTargetCountry}
                    onChange={(e) => setStudyAbroadTargetCountry(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="India Only">India Only</option>
                    <option value="United Kingdom">United Kingdom (Chevening)</option>
                    <option value="Germany">Germany (DAAD)</option>
                    <option value="United States">United States (Fulbright)</option>
                    <option value="Japan">Japan (MEXT)</option>
                    <option value="European Union">European Union (Erasmus)</option>
                  </select>
                </div>

                {/* IELTS / TOEFL */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    IELTS / TOEFL Score (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="120"
                    value={ieltsScore}
                    onChange={(e) => setIeltsScore(e.target.value)}
                    placeholder="e.g. 7.5"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: '#263B73', color: '#ffffff' }}
                  className="w-full mt-4 py-3.5 bg-[#263B73] hover:bg-[#172746] text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Evaluating 41+ Schemes...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Run Evaluation</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Results & Tabs (8 cols) */}
          <div className="lg:col-span-8">
            
            {/* Header bar with Export Audit Report */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-navy font-display">
                  Evaluated Verification Results
                </h2>
                <span className="text-xs text-slate-500">
                  {results.length} total schemes tested against gazette criteria
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-navy font-bold text-xs border border-slate-200 shadow-xs transition"
              >
                <FileText className="w-4 h-4 text-aurora-purple" />
                <span>Export Official Audit Report</span>
              </button>
            </div>

            {/* Status Summary Cards */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <button
                onClick={() => setActiveTab('PASS')}
                className={`p-4 rounded-2xl text-left transition border ${
                  activeTab === 'PASS'
                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-md'
                    : 'bg-white/80 text-navy border-slate-200/80 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold uppercase tracking-wider ${activeTab === 'PASS' ? 'text-emerald-100' : 'text-emerald-600'}`}>
                    Eligible
                  </span>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-2xl font-extrabold font-display">{passList.length}</span>
                <span className={`block text-[10px] mt-0.5 ${activeTab === 'PASS' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Passed all criteria
                </span>
              </button>

              <button
                onClick={() => setActiveTab('UNKNOWN')}
                className={`p-4 rounded-2xl text-left transition border ${
                  activeTab === 'UNKNOWN'
                    ? 'bg-amber-500 text-white border-amber-500 shadow-md'
                    : 'bg-white/80 text-navy border-slate-200/80 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold uppercase tracking-wider ${activeTab === 'UNKNOWN' ? 'text-amber-100' : 'text-amber-600'}`}>
                    Need Info
                  </span>
                  <AlertCircle className="w-4 h-4" />
                </div>
                <span className="text-2xl font-extrabold font-display">{unknownList.length}</span>
                <span className={`block text-[10px] mt-0.5 ${activeTab === 'UNKNOWN' ? 'text-amber-100' : 'text-slate-400'}`}>
                  Missing specific data
                </span>
              </button>

              <button
                onClick={() => setActiveTab('FAIL')}
                className={`p-4 rounded-2xl text-left transition border ${
                  activeTab === 'FAIL'
                    ? 'bg-rose-500 text-white border-rose-500 shadow-md'
                    : 'bg-white/80 text-navy border-slate-200/80 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold uppercase tracking-wider ${activeTab === 'FAIL' ? 'text-rose-100' : 'text-rose-600'}`}>
                    Ineligible
                  </span>
                  <XCircle className="w-4 h-4" />
                </div>
                <span className="text-2xl font-extrabold font-display">{failList.length}</span>
                <span className={`block text-[10px] mt-0.5 ${activeTab === 'FAIL' ? 'text-rose-100' : 'text-slate-400'}`}>
                  Failed hard constraints
                </span>
              </button>
            </div>

            {/* Results List */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white/70 p-6 rounded-2xl animate-pulse space-y-3">
                    <div className="h-5 bg-slate-200 rounded w-1/4"></div>
                    <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-10 bg-slate-200 rounded w-full"></div>
                  </div>
                ))}
              </div>
            ) : displayedList.length === 0 ? (
              <div className="bg-white/80 rounded-2xl p-12 text-center border border-white/60 shadow-glass">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-navy mb-1">
                  No scholarships in '{activeTab}' category
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try adjusting your parameters or switch to another tab to view other schemes.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedList.map((item) => (
                  <div
                    key={item.scheme_id}
                    className="bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-glass border border-white/80 hover:border-aurora-purple/40 transition-all duration-200"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 bg-aurora-purple/10 text-aurora-purple text-[10px] font-bold rounded-md uppercase">
                          {item.scheme_code}
                        </span>
                        
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-md flex items-center gap-1 ${
                            item.status === 'PASS'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'UNKNOWN'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {item.status === 'PASS' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                          {item.status === 'UNKNOWN' && <AlertCircle className="w-3 h-3 text-amber-600" />}
                          {item.status === 'FAIL' && <XCircle className="w-3 h-3 text-rose-600" />}
                          <span>{item.status}</span>
                        </span>

                        <span className="text-[10px] font-bold text-slate-400">
                          Match Score: {item.match_score}%
                        </span>
                      </div>

                      <Link
                        to={`/scholarships/${item.scheme_id}`}
                        className="text-xs font-semibold text-aurora-purple hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
                      >
                        <span>View Scheme</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <h3 className="text-base font-bold text-navy font-display mb-2">
                      {item.scheme_name}
                    </h3>

                    <p className="text-xs text-slate-600 mb-4 bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                      {item.summary}
                    </p>

                    {/* Criteria Details Breakdowns */}
                    <div className="space-y-2 text-xs">
                      {item.passed_criteria.length > 0 && (
                        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                            Passed Requirements ({item.passed_criteria.length})
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {item.passed_criteria.map((p, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 text-slate-700 text-[11px]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span><strong>{p.criterion}:</strong> {p.rule}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.failed_criteria.length > 0 && (
                        <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-100">
                          <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block mb-1">
                            Disqualifying Criteria ({item.failed_criteria.length})
                          </span>
                          <div className="space-y-1">
                            {item.failed_criteria.map((f, idx) => (
                              <div key={idx} className="flex items-start gap-1.5 text-slate-700 text-[11px]">
                                <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                                <div>
                                  <span><strong>{f.criterion}:</strong> {f.rule} (Your input: {f.value})</span>
                                  {f.clause_citation && (
                                    <span className="block text-[10px] font-mono text-slate-500">
                                      Citation: {f.clause_citation}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.unknown_criteria.length > 0 && (
                        <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100">
                          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
                            Information Needed ({item.unknown_criteria.length})
                          </span>
                          <div className="space-y-1">
                            {item.unknown_criteria.map((u, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 text-slate-700 text-[11px]">
                                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                <span>Please specify: <strong>{u.missing_field}</strong> to determine rule outcome</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Official Eligibility Audit Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Header with Print and Close */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#263B73] to-[#8798F7] text-white flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-black text-lg text-navy tracking-tight">
                    ScholarSetu AI — Eligibility Audit Certificate
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                    Certificate No: SSA-AUDIT-{Date.now().toString().slice(-6)} • Issued: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-xs flex items-center space-x-1.5 shadow-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Candidate Parameter Snapshot */}
            <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold text-navy uppercase tracking-wider mb-2">
                Evaluated Student Parameters (Source Profile)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Education Level</span>
                  <span className="font-bold text-navy">{level}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Social Category</span>
                  <span className="font-bold text-navy">{category}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Domicile State</span>
                  <span className="font-bold text-navy">{state}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Family Income</span>
                  <span className="font-bold text-navy">₹{Number(income).toLocaleString('en-IN')} / yr</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Academic Score</span>
                  <span className="font-bold text-navy">{score}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Parent Employment</span>
                  <span className="font-bold text-navy">{parentGovtService}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Target Destination</span>
                  <span className="font-bold text-navy">{studyAbroadTargetCountry}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">IELTS / English</span>
                  <span className="font-bold text-navy">{ieltsScore || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Verdict Summary Box */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Eligible Schemes</span>
                <span className="text-2xl font-black text-emerald-800">{passList.length}</span>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-[10px] font-bold text-amber-700 uppercase block">Info Incomplete</span>
                <span className="text-2xl font-black text-amber-800">{unknownList.length}</span>
              </div>
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                <span className="text-[10px] font-bold text-rose-700 uppercase block">Disqualified</span>
                <span className="text-2xl font-black text-rose-800">{failList.length}</span>
              </div>
            </div>

            {/* Eligible Schemes Table */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-navy uppercase tracking-wider mb-2">
                Verified Eligible Schemes ({passList.length})
              </h4>
              {passList.length === 0 ? (
                <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl border border-slate-200">
                  No schemes fully met all hard criteria under current parameters.
                </p>
              ) : (
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">Code</th>
                        <th className="p-2.5">Scheme Name</th>
                        <th className="p-2.5">Gazette Clause Locator</th>
                        <th className="p-2.5 text-right">Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {passList.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono font-bold text-aurora-purple">{item.scheme_code}</td>
                          <td className="p-2.5 font-bold text-navy">{item.scheme_name}</td>
                          <td className="p-2.5 font-mono text-[10px] text-slate-500">{item.clause_locator || 'Official Guidelines Sec 4'}</td>
                          <td className="p-2.5 text-right text-emerald-700 font-bold">100% PASS</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Official Provenance Statement */}
            <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-500 leading-relaxed">
              <strong>Provenance Disclaimer:</strong> This deterministic audit was conducted using ScholarSetu AI rule engine version 2.4.0. No probabilistic large language models are involved in eligibility rule evaluation. All rules are matched 1:1 against published gazette notifications and ministry operating guidelines. Official disbursements occur solely via direct DBT transfer from the awarding body.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EligibilityCheckerPage;
