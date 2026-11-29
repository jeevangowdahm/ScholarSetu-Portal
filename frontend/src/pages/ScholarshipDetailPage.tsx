import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Calendar,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  DollarSign,
  GraduationCap,
  Users,
  MapPin,
  Sparkles,
  ChevronRight,
  ArrowLeft,
  Share2,
  Clock,
  Layers,
  Check,
} from 'lucide-react';
import api from '../services/api';
import { Scholarship, EligibilityResult, VaultDocument } from '../types';
import { useAuth } from '../context/AuthContext';

export const ScholarshipDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [scheme, setScheme] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Shortlist state
  const [isSaved, setIsSaved] = useState(false);
  const [shortlistNotes, setShortlistNotes] = useState('');

  // Eligibility evaluation state
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<EligibilityResult | null>(null);

  // Vault docs for matching required documents
  const [vaultDocs, setVaultDocs] = useState<VaultDocument[]>([]);

  useEffect(() => {
    if (!id) return;

    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<any>(`/api/v1/schemes/${id}`);
        setScheme(res?.data || res);

        // Check if shortlisted
        if (user) {
          const shortlistRes = await api.get<any>('/api/v1/shortlist/').catch(() => []);
          const shortlist: Array<{ scheme_id: number; notes: string }> = Array.isArray(shortlistRes) ? shortlistRes : (shortlistRes?.data || []);
          const match = shortlist.find((item) => item.scheme_id === Number(id));
          if (match) {
            setIsSaved(true);
            setShortlistNotes(match.notes || '');
          }

          // Fetch user's vault documents to cross-check requirements
          const docsRes = await api.get<any>('/api/v1/vault/documents').catch(() => []);
          const docs: VaultDocument[] = Array.isArray(docsRes) ? docsRes : (docsRes?.documents || docsRes?.data || []);
          setVaultDocs(docs);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load scholarship details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id, user]);

  const handleToggleShortlist = async () => {
    if (!user) {
      window.location.href = `/login?redirect=/scholarships/${id}`;
      return;
    }
    try {
      if (isSaved) {
        await api.delete(`/api/v1/shortlist/${id}`);
        setIsSaved(false);
      } else {
        await api.post('/api/v1/shortlist/', { scheme_id: Number(id), notes: shortlistNotes });
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEvaluateEligibility = async () => {
    if (!scheme) return;
    setEvaluating(true);
    try {
      // Evaluate against current logged in student profile or default parameters
      const result = await api.post<EligibilityResult>(`/api/v1/eligibility/evaluate-scheme/${scheme.id}`);
      setEvalResult(result);
    } catch (err: any) {
      console.error('Evaluation error', err);
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-aurora-purple/30 border-t-aurora-purple rounded-full animate-spin"></div>
          <p className="text-xs font-semibold text-slate-500">Loading verified circular details...</p>
        </div>
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-glass text-center max-w-md border border-slate-200">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-navy mb-1">Scholarship Not Found</h2>
          <p className="text-xs text-slate-500 mb-6">{error || 'The requested scheme could not be retrieved.'}</p>
          <Link
            to="/scholarships"
            className="px-4 py-2 bg-aurora-purple text-white text-xs font-semibold rounded-xl hover:bg-aurora-purple/90 transition shadow-sm inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Discovery</span>
          </Link>
        </div>
      </div>
    );
  }

  // Parse required documents list safely
  let requiredDocs: string[] = [];
  try {
    if (scheme.documents_required_json) {
      const parsed = JSON.parse(scheme.documents_required_json);
      requiredDocs = Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    requiredDocs = ['Aadhaar Card', 'Academic Marksheet', 'Income Certificate', 'Bank Passbook / Cancelled Cheque'];
  }
  if (requiredDocs.length === 0) {
    requiredDocs = ['Aadhaar Card', 'Income Certificate', 'Previous Year Marksheet', 'Bank Passbook with DBT Linking'];
  }

  // Parse application steps safely
  let appSteps: string[] = [];
  try {
    if (scheme.application_steps_json) {
      const parsed = JSON.parse(scheme.application_steps_json);
      appSteps = Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    appSteps = [
      'Register on official portal with verified mobile and Aadhaar.',
      'Upload genuine income, domicile and academic credentials.',
      'Submit application before the designated deadline.',
      'Monitor status via National Scholarship Portal / State DBT system.'
    ];
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/scholarships"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-aurora-purple transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Catalog</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                alert('Scholarship link copied to clipboard!');
              }}
              className="p-2 bg-white text-slate-500 hover:text-navy rounded-xl border border-slate-200 shadow-xs transition"
              title="Share Scholarship"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleToggleShortlist}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
                isSaved
                  ? 'bg-aurora-purple/10 text-aurora-purple border-aurora-purple/30'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4 fill-aurora-purple" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? 'Saved in Shortlist' : 'Save to Shortlist'}</span>
            </button>
          </div>
        </div>

        {/* Hero Header Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-glass border border-white/80 mb-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="px-3 py-1 bg-aurora-purple/15 text-aurora-purple text-xs font-bold rounded-lg tracking-wider uppercase">
              {scheme.code}
            </span>
            {scheme.is_dbt && (
              <span className="px-2.5 py-1 bg-aurora-cyan/15 text-aurora-cyan-dark text-xs font-bold rounded-lg">
                Direct Benefit Transfer (DBT)
              </span>
            )}
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Official Verification: {scheme.verification_status || 'Verified'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy font-display mb-3 leading-tight">
            {scheme.name}
          </h1>

          {scheme.ministry && (
            <p className="text-sm font-medium text-slate-500 mb-6">
              Department / Ministry: <span className="text-slate-800 font-semibold">{scheme.ministry}</span>
            </p>
          )}

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
            <div>
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Financial Benefit
              </span>
              <span className="text-lg font-bold text-navy font-display">
                {scheme.benefit_amount}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Target Level
              </span>
              <span className="text-sm font-bold text-navy">
                {scheme.level}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Category
              </span>
              <span className="text-sm font-bold text-navy">
                {scheme.category}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Application Deadline
              </span>
              <span className="text-sm font-bold text-rose-600 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {scheme.deadline}
              </span>
            </div>
          </div>
        </div>

        {/* Two-Column Details & Interactive Evaluator */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Scheme Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Description */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/60">
              <h2 className="text-base font-bold text-navy mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-aurora-purple" />
                <span>Overview & Objective</span>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {scheme.description}
              </p>
            </div>

            {/* Official Sources & Circular Citations */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/60">
              <h2 className="text-base font-bold text-navy mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Official Circular Citation & Legal Reference</span>
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Every requirement for this scheme is grounded in primary gazette notifications and official ministry guidelines.
              </p>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-navy">
                  <span>Source Authority:</span>
                  <span className="text-aurora-purple">{scheme.source_name || 'Ministry Guidelines Portal'}</span>
                </div>
                {scheme.guideline_clause_locator && (
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-medium">Clause Reference:</span>
                    <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                      {scheme.guideline_clause_locator}
                    </span>
                  </div>
                )}
                {scheme.primary_source_doc_url && (
                  <div className="pt-2">
                    <a
                      href={scheme.primary_source_doc_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-aurora-purple hover:underline"
                    >
                      <span>View Primary Circular Document (PDF / Gazette)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Eligibility Rule Matrix */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/60">
              <h2 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-aurora-purple" />
                <span>Specific Eligibility Rules</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1 font-semibold uppercase text-[10px]">Academic Cutoff</span>
                  <span className="font-bold text-navy">
                    {scheme.min_marks ? `Minimum ${scheme.min_marks}% or equivalent CGPA` : 'Satisfactory passing grade'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1 font-semibold uppercase text-[10px]">Family Income Ceiling</span>
                  <span className="font-bold text-navy">
                    {scheme.max_income ? `Up to ₹${scheme.max_income.toLocaleString('en-IN')}/year` : 'No specific income ceiling'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1 font-semibold uppercase text-[10px]">Domicile State</span>
                  <span className="font-bold text-navy">
                    {scheme.state === 'all' || scheme.state === 'All India' ? 'All Indian States & UTs' : scheme.state}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-1 font-semibold uppercase text-[10px]">Gender Eligibility</span>
                  <span className="font-bold text-navy">
                    {scheme.gender || 'Any Gender'}
                  </span>
                </div>
              </div>
            </div>

            {/* Required Documents Checklist */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/60">
              <h2 className="text-base font-bold text-navy mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-aurora-purple" />
                <span>Mandatory Supporting Documents</span>
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Keep verified digital copies stored in your Document Vault for one-click application submission.
              </p>

              <div className="space-y-2.5">
                {requiredDocs.map((docName, idx) => {
                  const hasInVault = vaultDocs.some((d) => 
                    d.category.toLowerCase().includes(docName.toLowerCase()) || 
                    d.doc_name.toLowerCase().includes(docName.toLowerCase())
                  );

                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[10px]">
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-slate-800">{docName}</span>
                      </div>

                      {hasInVault ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                          <Check className="w-3.5 h-3.5" />
                          Ready in Vault
                        </span>
                      ) : (
                        <Link
                          to="/vault"
                          className="text-[11px] font-semibold text-aurora-purple hover:underline"
                        >
                          Upload to Vault
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Application Steps */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/60">
              <h2 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-aurora-purple" />
                <span>How to Apply</span>
              </h2>

              <ol className="relative border-l border-slate-200 ml-3 space-y-6 py-2">
                {appSteps.map((step, idx) => (
                  <li key={idx} className="ml-6">
                    <span className="absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full bg-aurora-purple text-white text-[11px] font-bold ring-4 ring-white">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right Column: Interactive Eligibility & Official Portal */}
          <div className="space-y-6">
            
            {/* Deterministic Eligibility Evaluation Card */}
            <div className="bg-gradient-to-br from-white via-white to-aurora-purple/5 backdrop-blur-md rounded-3xl p-6 shadow-glass border border-aurora-purple/20">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-aurora-purple" />
                <h3 className="text-base font-bold text-navy font-display">
                  3-Valued Deterministic Check
                </h3>
              </div>
              <p className="text-xs text-slate-500 mb-5">
                Evaluates your registered academic, income & domicile criteria against the official gazette rule table.
              </p>

              {!evalResult ? (
                <button
                  onClick={handleEvaluateEligibility}
                  disabled={evaluating}
                  className="w-full py-3 px-4 bg-aurora-purple hover:bg-aurora-purple/90 text-white text-xs font-bold rounded-xl transition shadow-md flex items-center justify-center gap-2"
                >
                  {evaluating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Evaluating Against Rules...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Check My Eligibility Now</span>
                    </>
                  )}
                </button>
              ) : (
                <div className="space-y-4">
                  {/* Status Banner */}
                  <div
                    className={`p-4 rounded-2xl flex items-center gap-3 ${
                      evalResult.status === 'PASS'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : evalResult.status === 'UNKNOWN'
                        ? 'bg-amber-50 border border-amber-200 text-amber-800'
                        : 'bg-rose-50 border border-rose-200 text-rose-800'
                    }`}
                  >
                    {evalResult.status === 'PASS' && <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />}
                    {evalResult.status === 'UNKNOWN' && <AlertCircle className="w-6 h-6 text-amber-600 shrink-0" />}
                    {evalResult.status === 'FAIL' && <XCircle className="w-6 h-6 text-rose-600 shrink-0" />}
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider">
                        Evaluation: {evalResult.status}
                      </div>
                      <div className="text-[11px] font-medium leading-tight">
                        {evalResult.summary}
                      </div>
                    </div>
                  </div>

                  {/* Passed Criteria */}
                  {evalResult.passed_criteria.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-emerald-700 uppercase">Passed Rules:</span>
                      {evalResult.passed_criteria.map((c, i) => (
                        <div key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span><strong>{c.criterion}:</strong> {c.rule}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Failed Criteria */}
                  {evalResult.failed_criteria.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-rose-700 uppercase">Failed Rules:</span>
                      {evalResult.failed_criteria.map((c, i) => (
                        <div key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                          <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                          <span><strong>{c.criterion}:</strong> {c.rule}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Unknown Criteria */}
                  {evalResult.unknown_criteria.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-amber-700 uppercase">Missing Information:</span>
                      {evalResult.unknown_criteria.map((c, i) => (
                        <div key={i} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <span>Update your student profile to verify: <strong>{c.missing_field}</strong></span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={handleEvaluateEligibility}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-navy text-xs font-semibold rounded-xl transition"
                  >
                    Re-evaluate
                  </button>
                </div>
              )}
            </div>

            {/* Official Portal Link Card */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/60">
              <h3 className="text-sm font-bold text-navy mb-2">Apply on Official Portal</h3>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                ScholarSetu AI guides your preparation with zero charges. Final submission must occur on the government portal.
              </p>

              <a
                href={scheme.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-navy hover:bg-navy/90 text-white text-xs font-bold rounded-xl transition shadow flex items-center justify-center gap-2"
              >
                <span>Proceed to Official Government Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Saarthi Help Card */}
            <div className="bg-aurora-purple/10 rounded-2xl p-5 border border-aurora-purple/20">
              <h4 className="text-xs font-bold text-navy mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-aurora-purple" />
                <span>Ask Saarthi About This Scheme</span>
              </h4>
              <p className="text-[11px] text-slate-600 mb-3">
                Need clarification on caste validities, income certificate thresholds, or family limits? Saarthi cites official clauses directly.
              </p>
              <button
                onClick={() => {
                  const event = new CustomEvent('open-saarthi-with-query', {
                    detail: { query: `Can you explain the detailed eligibility and documents for ${scheme.name}?` }
                  });
                  window.dispatchEvent(event);
                }}
                className="w-full py-2 bg-white text-aurora-purple border border-aurora-purple/30 rounded-xl text-xs font-semibold hover:bg-aurora-purple hover:text-white transition shadow-xs"
              >
                Chat with Saarthi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScholarshipDetailPage;
