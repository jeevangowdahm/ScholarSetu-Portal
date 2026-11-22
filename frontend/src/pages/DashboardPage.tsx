import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle,
  Clock,
  Bookmark,
  FolderLock,
  Layers,
  ArrowRight,
  User,
  AlertCircle,
  FileText,
  Calendar,
  ExternalLink
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Scholarship } from '../types';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<any>({
    eligible_count: 0,
    potential_count: 0,
    saved_count: 0,
    application_count: 0,
    vault_count: 0,
    profile_completion_pct: 70
  });
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Scholarship[]>([]);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get<{
          success: boolean;
          metrics: any;
          recommendations: any[];
          upcoming_deadlines: Scholarship[];
          recent_applications: any[];
        }>('/api/v1/student/dashboard');

        if (res && res.metrics) {
          setMetrics(res.metrics);
          setRecommendations(res.recommendations || []);
          setUpcomingDeadlines(res.upcoming_deadlines || []);
          setRecentApplications(res.recent_applications || []);
        }
      } catch {
        // Fallback
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#3a5294] text-white p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 relative z-10 flex-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#65CFC3]/20 text-[#65CFC3] text-xs font-bold border border-[#65CFC3]/30 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Student Intelligence Center</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
            Welcome back, {user?.full_name || 'Scholar'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed">
            Your profile is being actively evaluated across 41+ verified Central DBT, State, and CSR scholarships with zero hallucination.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/scholarships"
              className="px-4 py-2 bg-[#65CFC3] text-[#145A53] hover:bg-[#8bf4e8] font-bold text-xs rounded-xl shadow-md transition inline-flex items-center gap-1.5"
            >
              <span>Explore Schemes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/applications"
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition"
            >
              Track Applications
            </Link>
          </div>
        </div>

        {/* 3D Dashboard Visual & Profile Maturity Dial */}
        <div className="flex items-center gap-4 relative z-10 shrink-0">
          <div className="hidden sm:block w-36 h-28 rounded-2xl overflow-hidden ring-2 ring-white/30 shadow-2xl relative group">
            <img
              src="/images/generated/scholarship_analytics_dashboard.jpg"
              alt="Analytics Dashboard Preview"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
            <span className="absolute bottom-1.5 left-2 text-[10px] font-bold text-white tracking-wider uppercase">Live Metrics</span>
          </div>

          <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/20 shadow-lg text-white">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="4"
                  fill="transparent"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#65CFC3"
                  strokeWidth="4"
                  strokeDasharray="125"
                  strokeDashoffset={125 - (125 * (metrics.profile_completion_pct || 75)) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-[11px] font-extrabold text-white">
                {metrics.profile_completion_pct}%
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-white block">Profile Maturity</span>
              <Link to="/profile" className="text-[11px] text-[#65CFC3] hover:underline font-semibold">
                Complete details →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-card rounded-2xl p-5 border border-white space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#172746] block">
            {metrics.eligible_count}
          </span>
          <span className="text-xs font-semibold text-[#485c96]">Verified Matches (PASS)</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#172746] block">
            {metrics.potential_count}
          </span>
          <span className="text-xs font-semibold text-[#485c96]">Needs Info (UNKNOWN)</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#DCEAFF] text-[#263B73] flex items-center justify-center">
            <Bookmark className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#172746] block">
            {metrics.saved_count}
          </span>
          <span className="text-xs font-semibold text-[#485c96]">Saved Scholarships</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#65CFC3]/20 text-[#145A53] flex items-center justify-center">
            <FolderLock className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#172746] block">
            {metrics.vault_count}
          </span>
          <span className="text-xs font-semibold text-[#485c96]">Vault Documents</span>
        </div>
      </div>

      {/* Main Content: Recommendations & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Recommended Scholarships */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-[#8798F7]" />
              <h2 className="font-display font-bold text-xl text-[#172746]">
                Eligible Scholarships for You
              </h2>
            </div>
            <Link
              to="/scholarships"
              className="text-xs font-bold text-[#263B73] hover:text-[#8798F7] flex items-center space-x-1"
            >
              <span>View All 32</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {recommendations.length > 0 ? (
              recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="glass-card rounded-2xl p-5 border border-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-lg">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        100% Eligible
                      </span>
                      <span className="text-xs text-[#485c96] font-medium">{rec.scheme_code}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#172746]">
                      {rec.scheme_name}
                    </h3>
                    <p className="text-xs text-[#485c96] line-clamp-1">{rec.summary}</p>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <Link
                      to={`/scholarships/${rec.scheme_id}`}
                      className="px-4 py-2 rounded-xl bg-[#263B73] hover:bg-[#1a2b54] text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Inspect Criteria
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl glass-panel p-8 text-center space-y-3">
                <CheckCircle className="w-10 h-10 text-[#8798F7] mx-auto opacity-80" />
                <h4 className="font-display font-bold text-base text-[#172746]">
                  Configure Profile to Unlock Recommendations
                </h4>
                <p className="text-xs text-[#485c96] max-w-md mx-auto">
                  Add your education level, state domicile, and marks to immediately view verified matching scholarships.
                </p>
                <Link
                  to="/profile"
                  className="px-5 py-2.5 rounded-xl bg-[#263B73] text-white font-bold text-xs inline-block shadow-md"
                >
                  Update Profile Details
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right: Upcoming Deadlines & Action Shortcuts */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-[#8798F7]" />
            <h2 className="font-display font-bold text-xl text-[#172746]">
              Upcoming Deadlines
            </h2>
          </div>

          <div className="rounded-3xl glass-panel p-6 border border-white space-y-4">
            {upcomingDeadlines.map((scheme, sIdx) => (
              <div
                key={sIdx}
                className="pb-3 border-b border-[#A9C8FF]/30 last:border-0 last:pb-0 space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#172746] truncate max-w-[180px]">
                    {scheme.name}
                  </span>
                  <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                    {scheme.deadline}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#485c96]">
                  <span>{scheme.benefit_amount}</span>
                  <Link
                    to={`/scholarships/${scheme.id}`}
                    className="text-[#263B73] font-bold hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-3xl glass-card p-6 border border-white space-y-3">
            <h3 className="font-display font-bold text-base text-[#172746]">
              Quick Shortcuts
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <Link
                to="/vault"
                className="p-3 rounded-xl bg-[#DCEAFF]/60 hover:bg-[#A9C8FF]/50 text-[#263B73] flex flex-col items-center justify-center space-y-1.5 transition-colors"
              >
                <FolderLock className="w-4 h-4 text-[#8798F7]" />
                <span>Upload Vault</span>
              </Link>
              <Link
                to="/eligibility"
                className="p-3 rounded-xl bg-[#DCEAFF]/60 hover:bg-[#A9C8FF]/50 text-[#263B73] flex flex-col items-center justify-center space-y-1.5 transition-colors"
              >
                <CheckCircle className="w-4 h-4 text-[#65CFC3]" />
                <span>Test Eligibility</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
