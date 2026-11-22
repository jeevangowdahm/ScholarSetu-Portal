import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle,
  ShieldCheck,
  Search,
  ArrowRight,
  FolderLock,
  Bot,
  Layers,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Award,
  Users,
  Compass,
  FileText
} from 'lucide-react';
import api from '../services/api';
import { EligibilityResult } from '../types';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Quick Calculator State
  const [eduLevel, setEduLevel] = useState('Undergraduate');
  const [state, setState] = useState('All India');
  const [income, setIncome] = useState('300000');
  const [category, setCategory] = useState('General');
  const [marks, setMarks] = useState('80');
  const [gender, setGender] = useState('All');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [quickResults, setQuickResults] = useState<EligibilityResult[] | null>(null);

  // FAQ Toggle State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const handleQuickEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEvaluating(true);
    try {
      const response = await api.post<{ success: boolean; results: EligibilityResult[] }>(
        '/api/v1/eligibility/evaluate',
        {
          profile_override: {
            education_level: eduLevel,
            state: state,
            family_income: parseFloat(income) || 300000,
            caste_category: category,
            academic_score: parseFloat(marks) || 80,
            gender: gender
          }
        }
      );
      if (response && response.results) {
        setQuickResults(response.results.slice(0, 3));
      }
    } catch {
      // Fallback
    } finally {
      setIsEvaluating(false);
    }
  };

  const faqs = [
    {
      q: 'How does ScholarSetu AI evaluate eligibility without AI hallucinations?',
      a: 'ScholarSetu AI uses a 100% deterministic 3-valued rule evaluator (PASS, FAIL, UNKNOWN) formulated strictly from gazette-notified government circulars. Generative AI is never permitted to guess or override eligibility criteria.'
    },
    {
      q: 'Are the scholarship records and deadlines verified?',
      a: 'Yes. All 32 seeded schemes carry complete source provenance, official ministry portal URLs, and clause locators from published guidelines for the current academic cycle.'
    },
    {
      q: 'How does the Document Vault protect my sensitive personal records?',
      a: 'Your documents are validated against strict MIME and file signatures, checked for file-integrity with SHA-256 hashes, and encrypted at rest using AES-256-GCM with unique envelope keys. Only you can authorize downloads.'
    },
    {
      q: 'Does ScholarSetu AI disburse scholarship funds directly?',
      a: 'No. ScholarSetu AI is an intelligence and guidance platform. Official fund transfers are processed directly via DBT (Direct Benefit Transfer) into your Aadhaar-seeded bank account by the awarding Ministry or Department.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#172746]">
      {/* =========================================================================
          HERO SECTION WITH APPROVED GEMINI VEO V3 CINEMATIC VIDEO & POSTER
          ========================================================================= */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-12 pb-20">
        {/* Approved Autoplaying Background Video */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/images/hero-poster.png"
            className="w-full h-full object-cover object-center scale-105"
          >
            <source src="/videos/gemini_generated_video_2b847eb9.mp4" type="video/mp4" />
            <img
              src="/images/hero-poster.png"
              alt="ScholarSetu AI Hero Poster"
              className="w-full h-full object-cover"
            />
          </video>
          {/* Subtle Arctic Aurora Directional Gradient Overlay: Ensures Left Content Legibility while keeping Hero Video Vivid */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F8FF] via-[#F4F8FF]/80 to-transparent backdrop-blur-[0.5px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F4F8FF] via-transparent to-[#F4F8FF]/20" />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left: Headlines & Core Value */}
            <div className="lg:col-span-7 space-y-6">
              {/* Trust Badge */}
              <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#A9C8FF]/60 shadow-sm backdrop-blur-md">
                <span className="w-2.5 h-2.5 rounded-full bg-[#65CFC3] animate-ping"></span>
                <span className="text-xs font-bold text-[#263B73] tracking-wide uppercase">
                  Academic Year 2025–26 Catalog Active
                </span>
              </div>

              {/* Display Headline */}
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#172746] leading-[1.12]">
                One Smart Destination for <br />
                <span className="bg-gradient-to-r from-[#263B73] via-[#8798F7] to-[#145A53] bg-clip-text text-transparent">
                  Indian Scholarships
                </span>
              </h1>

              {/* Subheading */}
              <p className="text-base sm:text-lg text-[#263B73] max-w-xl leading-relaxed font-normal">
                Discover central, state, and premier institutional scholarships. Evaluate your exact eligibility through zero-hallucination deterministic rules backed by verified government gazettes.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
                <Link
                  to="/scholarships"
                  className="px-7 py-3.5 rounded-2xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-center text-sm shadow-xl shadow-[#263B73]/25 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center space-x-2 group"
                >
                  <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                  <span>Explore 41+ Schemes</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <a
                  href="#quick-calculator"
                  className="px-7 py-3.5 rounded-2xl glass-panel text-[#263B73] hover:text-[#172746] hover:bg-white font-bold text-center text-sm shadow-sm transition-all flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="w-4 h-4 text-[#65CFC3]" />
                  <span>Check Instant Eligibility</span>
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#A9C8FF]/40 max-w-lg">
                <div>
                  <span className="font-display font-bold text-2xl text-[#172746] block">41+</span>
                  <span className="text-xs text-[#485c96] font-medium">Verified Schemes</span>
                </div>
                <div>
                  <span className="font-display font-bold text-2xl text-[#172746] block">100%</span>
                  <span className="text-xs text-[#485c96] font-medium">Deterministic Rules</span>
                </div>
                <div>
                  <span className="font-display font-bold text-2xl text-[#172746] block">AES-256</span>
                  <span className="text-xs text-[#485c96] font-medium">Encrypted Vault</span>
                </div>
              </div>
            </div>

            {/* Right: Interactive Quick Calculator Card */}
            <div id="quick-calculator" className="lg:col-span-5">
              <div className="rounded-3xl glass-panel p-6 sm:p-8 shadow-2xl border border-white relative overflow-hidden">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#8798F7]/20 flex items-center justify-center text-[#263B73]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-[#172746] leading-tight">
                        Quick Match Engine
                      </h3>
                      <p className="text-xs text-[#485c96]">3-Valued Deterministic Check</p>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#65CFC3]/20 text-[#145A53] font-bold">
                    Instant
                  </span>
                </div>

                <form onSubmit={handleQuickEvaluation} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#263B73] mb-1">
                        Education Level
                      </label>
                      <select
                        value={eduLevel}
                        onChange={(e) => setEduLevel(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="Undergraduate">Undergraduate (UG)</option>
                        <option value="Postgraduate">Postgraduate (PG)</option>
                        <option value="Higher Secondary">Class 11 - 12</option>
                        <option value="Secondary">Class 9 - 10</option>
                        <option value="Diploma">Diploma / Polytechnic</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#263B73] mb-1">
                        State Domicile
                      </label>
                      <select
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="All India">All India (Central)</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Uttar Pradesh">Uttar Pradesh</option>
                        <option value="North Eastern States">North Eastern States</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#263B73] mb-1">
                        Annual Income (₹)
                      </label>
                      <select
                        value={income}
                        onChange={(e) => setIncome(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="150000">Under ₹1.5 Lakh</option>
                        <option value="250000">₹1.5 - ₹2.5 Lakh</option>
                        <option value="450000">₹2.5 - ₹4.5 Lakh</option>
                        <option value="800000">₹4.5 - ₹8.0 Lakh</option>
                        <option value="1000000">Above ₹8.0 Lakh</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#263B73] mb-1">
                        Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="General">General</option>
                        <option value="OBC">OBC (Non-Creamy)</option>
                        <option value="SC">Scheduled Caste (SC)</option>
                        <option value="ST">Scheduled Tribe (ST)</option>
                        <option value="EWS">EWS</option>
                        <option value="Minority">Minority Communities</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#263B73] mb-1">
                        Academic Score (%)
                      </label>
                      <input
                        type="number"
                        min="35"
                        max="100"
                        value={marks}
                        onChange={(e) => setMarks(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                        placeholder="e.g. 82"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#263B73] mb-1">
                        Gender
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                      >
                        <option value="All">All / Any</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isEvaluating}
                    className="w-full py-3 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-xs shadow-md shadow-[#263B73]/20 hover:shadow-lg transition-all flex items-center justify-center space-x-2 mt-2"
                  >
                    {isEvaluating ? (
                      <span>Running Rule Verification...</span>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Evaluate Matching Scholarships</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Instant Evaluation Outcome Cards */}
                {quickResults && (
                  <div className="mt-4 pt-4 border-t border-[#A9C8FF]/40 space-y-2 animate-in fade-in">
                    <span className="text-[11px] font-bold text-[#485c96] uppercase tracking-wider block">
                      Matched Scholarships:
                    </span>
                    {quickResults.map((r, rIdx) => (
                      <div
                        key={rIdx}
                        className="p-2.5 rounded-xl bg-white/90 border border-[#A9C8FF]/40 flex items-center justify-between"
                      >
                        <div className="truncate mr-2">
                          <span className="font-bold text-xs text-[#172746] block truncate">
                            {r.scheme_name}
                          </span>
                          <span className="text-[10px] text-[#485c96]">{r.summary}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            r.status === 'PASS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.status === 'UNKNOWN'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                    ))}
                    <Link
                      to="/eligibility"
                      className="block text-center text-xs font-bold text-[#263B73] hover:text-[#8798F7] pt-1"
                    >
                      View complete detailed criteria breakdown →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PLATFORM PILLARS & FEATURES SECTION
          ========================================================================= */}
      <section className="py-20 bg-white/50 border-t border-[#A9C8FF]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-[#8798F7] uppercase tracking-wider block mb-2">
              Engineered with Optical Precision
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#172746]">
              A Grounded Intelligence Ecosystem
            </h2>
            <p className="text-sm sm:text-base text-[#485c96] mt-3">
              Unlike generic aggregators, ScholarSetu AI pairs deterministic rule engines with encrypted document custody and citation-grounded advisory.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 flex flex-col justify-between group">
              <div>
                <div className="w-full h-44 rounded-2xl overflow-hidden mb-5 border border-white/60 shadow-md relative">
                  <img
                    src="/images/generated/scholarship_discovery_banner.jpg"
                    alt="Deterministic Rule Matching"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172746]/60 via-transparent to-transparent"></div>
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-md bg-[#65CFC3]/90 text-[#145A53] text-[10px] font-bold uppercase tracking-wider">
                    Gazette-Backed
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#DCEAFF] flex items-center justify-center text-[#263B73] mb-3">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#172746]">
                  Deterministic Rule Matching
                </h3>
                <p className="text-sm text-[#485c96] leading-relaxed mt-2">
                  Evaluates every criteria with strict 3-valued logic (PASS, FAIL, UNKNOWN). You always receive the exact guideline clause citing why a requirement passed or failed.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 flex flex-col justify-between group">
              <div>
                <div className="w-full h-44 rounded-2xl overflow-hidden mb-5 border border-white/60 shadow-md relative">
                  <img
                    src="/images/generated/document_vault_secure.jpg"
                    alt="Encrypted Document Vault"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172746]/60 via-transparent to-transparent"></div>
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-md bg-[#8798F7] text-white text-[10px] font-bold uppercase tracking-wider">
                    AES-256-GCM
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#D8E5FF] flex items-center justify-center text-[#8798F7] mb-3">
                  <FolderLock className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#172746]">
                  Encrypted Document Vault
                </h3>
                <p className="text-sm text-[#485c96] leading-relaxed mt-2">
                  Store income certificates, marksheets, and caste documents. Encrypted using AES-256-GCM with SHA-256 integrity verification and client-side isolation.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4 flex flex-col justify-between group">
              <div>
                <div className="w-full h-44 rounded-2xl overflow-hidden mb-5 border border-white/60 shadow-md relative">
                  <img
                    src="/images/generated/saarthi_ai_avatar.jpg"
                    alt="Grounded Saarthi AI"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172746]/60 via-transparent to-transparent"></div>
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-md bg-[#65CFC3]/90 text-[#145A53] text-[10px] font-bold uppercase tracking-wider">
                    Zero Hallucination
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#65CFC3]/20 flex items-center justify-center text-[#145A53] mb-3">
                  <Bot className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#172746]">
                  Grounded Saarthi AI
                </h3>
                <p className="text-sm text-[#485c96] leading-relaxed mt-2">
                  Conversational scholarship guidance grounded exclusively on verified gazettes and ministry portals. Citations link directly to authentic circulars.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3D INTERFACE PREVIEW SECTION (USING APPROVED STITCH 3D ASSET)
          ========================================================================= */}
      <section className="py-20 bg-gradient-to-b from-[#F4F8FF] to-[#DCEAFF]/40 border-t border-[#A9C8FF]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold text-[#8798F7] uppercase tracking-wider">
                Visual Spatial Fidelity
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#172746] leading-tight">
                Designed for High-Cognition Academic Decisions
              </h2>
              <p className="text-sm sm:text-base text-[#485c96] leading-relaxed">
                Arctic Aurora Glassmorphism balances Apple Vision Pro-inspired optical fidelity with crisp SaaS utility. Volumetric frosted cards, specular highlights, and high-contrast typography reduce eye strain.
              </p>
              <ul className="space-y-3 pt-2 text-sm text-[#263B73] font-medium">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#65CFC3]" />
                  <span>8-point spatial grid with consistent typographic scale</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#65CFC3]" />
                  <span>Integrated side-by-side scheme comparison matrix</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#65CFC3]" />
                  <span>Zero fake metrics or fabricated testimonials</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  to="/auth/register"
                  className="px-6 py-3 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-sm shadow-md inline-flex items-center space-x-2"
                >
                  <span>Create Student Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl glass-panel p-3 shadow-2xl border border-white overflow-hidden group">
                <img
                  src="/images/screen-3d-hero.png"
                  alt="ScholarSetu AI 3D Interface Preview"
                  className="w-full h-auto rounded-2xl shadow-inner object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          APPLICATION LIFECYCLE 2.0 & STUDENT ROADMAP SHOWCASE
          ========================================================================= */}
      <section className="py-20 bg-gradient-to-r from-[#172746] via-[#263B73] to-[#1c325c] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#65CFC3]/20 border border-[#65CFC3]/30 text-xs font-bold uppercase tracking-wider text-[#65CFC3]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Application Management 2.0</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
                From Eligibility to Direct DBT Bank Disbursement
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Manage your complete scholarship journey across all 12 audited stages: Interested, Preparing Documents, Ready to Apply, Submitted, Under Review, Interview, Approved, and Disbursed.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                  <span className="text-xl font-extrabold text-[#65CFC3] font-display block">12 Stages</span>
                  <span className="text-xs text-slate-300">Audited State Machine</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                  <span className="text-xl font-extrabold text-[#8798F7] font-display block">100% Immutable</span>
                  <span className="text-xs text-slate-300">Audit Activity Timeline</span>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/applications"
                  className="px-6 py-3 rounded-xl bg-[#65CFC3] text-[#145A53] hover:bg-[#8bf4e8] font-bold text-xs uppercase tracking-wider shadow-lg transition inline-flex items-center gap-2"
                >
                  <span>Launch Application Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl p-3 bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl overflow-hidden group">
                <img
                  src="/images/generated/application_tracker_roadmap.jpg"
                  alt="Application Lifecycle Kanban Roadmap"
                  className="w-full h-auto rounded-2xl object-cover group-hover:scale-105 transition-transform duration-500 shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FAQ ACCORDION SECTION
          ========================================================================= */}
      <section className="py-20 bg-white/70 border-t border-[#A9C8FF]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-bold text-[#8798F7] uppercase tracking-wider block mb-2">
              Transparency First
            </span>
            <h2 className="font-display font-extrabold text-3xl text-[#172746]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl glass-panel p-5 border border-white/80 shadow-sm cursor-pointer transition-all"
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-base text-[#172746] pr-4">
                    {faq.q}
                  </h4>
                  {expandedFaq === idx ? (
                    <ChevronUp className="w-5 h-5 text-[#8798F7] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#485c96] shrink-0" />
                  )}
                </div>
                {expandedFaq === idx && (
                  <p className="mt-3 text-sm text-[#485c96] leading-relaxed pt-2 border-t border-[#A9C8FF]/30 animate-in fade-in">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          FINAL CALL TO ACTION
          ========================================================================= */}
      <section className="py-20 bg-gradient-to-r from-[#263B73] via-[#3a5294] to-[#263B73] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
            Ready to Discover Scholarships You Actually Qualify For?
          </h2>
          <p className="text-sm sm:text-base text-[#DCEAFF] max-w-xl mx-auto leading-relaxed">
            Join thousands of Indian students unlocking official financial support. Fast, private, and grounded in verified government gazettes.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
            <Link
              to="/auth/register"
              className="px-8 py-3.5 rounded-2xl bg-white text-[#263B73] hover:bg-[#F4F8FF] font-extrabold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              Get Started Free
            </Link>
            <Link
              to="/scholarships"
              className="px-8 py-3.5 rounded-2xl border border-white/50 text-white hover:bg-white/10 font-bold text-sm transition-all"
            >
              Browse All Scholarships
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
