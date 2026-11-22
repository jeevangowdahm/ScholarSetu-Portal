import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Search,
  ExternalLink,
  ShieldCheck,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Sparkles,
  Heart,
  Award,
} from 'lucide-react';
import api from '../services/api';
import { Scholarship } from '../types';
import { useAuth } from '../context/AuthContext';

export const PrivateScholarshipsPage: React.FC = () => {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [shortlistedIds, setShortlistedIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchPrivateSchemes = async () => {
      setLoading(true);
      try {
        const res = await api.get<any>('/api/v1/schemes?limit=100');
        const allList: Scholarship[] = res?.items || res?.data || [];
        const priv = allList.filter((s: any) => 
          s.provider_type === 'private_csr' ||
          s.ministry?.toLowerCase().includes('foundation') ||
          s.ministry?.toLowerCase().includes('trust') ||
          s.ministry?.toLowerCase().includes('csr')
        );
        setSchemes(priv);

        if (user) {
          const savedRes = await api.get<any>('/api/v1/shortlist').catch(() => []);
          const savedList = Array.isArray(savedRes) ? savedRes : (savedRes?.data || []);
          setShortlistedIds(savedList.map((item: any) => item.scheme_id));
        }
      } catch (err) {
        console.error('Failed to load private schemes', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrivateSchemes();
  }, [user]);

  const handleToggleShortlist = async (schemeId: number) => {
    if (!user) {
      window.location.href = `/login?redirect=/scholarships/private`;
      return;
    }
    const isSaved = shortlistedIds.includes(schemeId);
    if (isSaved) {
      setShortlistedIds((prev) => prev.filter((id) => id !== schemeId));
      await api.delete(`/api/v1/shortlist/${schemeId}`).catch(() => {});
    } else {
      setShortlistedIds((prev) => [...prev, schemeId]);
      await api.post('/api/v1/shortlist/', { scheme_id: schemeId }).catch(() => {});
    }
  };

  const filteredSchemes = schemes.filter((s: any) => {
    return (
      (s.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (s.description?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (s.ministry?.toLowerCase() || '').includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#485C96] text-white p-8 sm:p-12 mb-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-3">
              <Building2 className="w-3.5 h-3.5 text-aurora-cyan" />
              <span>Corporate CSR & Philanthropic Foundations</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight mb-3">
              Private Foundation Scholarships
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
              Empowering talented Indian students through corporate CSR initiatives by Reliance Foundation, Tata Trusts, HDFC Bank, Kotak Education, and Infosys.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-aurora-cyan">
                <CheckCircle2 className="w-4 h-4" /> 100% Verified Guidelines
              </span>
              <span className="flex items-center gap-1.5 text-aurora-cyan">
                <CheckCircle2 className="w-4 h-4" /> Direct Bank Grants
              </span>
              <span className="flex items-center gap-1.5 text-aurora-cyan">
                <CheckCircle2 className="w-4 h-4" /> Women in STEM Grants
              </span>
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-8">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by foundation name (e.g. Tata, Reliance, Kotak, HDFC, Infosys)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
            />
          </div>
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl animate-pulse space-y-3 border border-slate-200">
                <div className="h-5 bg-slate-200 rounded w-1/3"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : filteredSchemes.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-navy mb-1">No Matching Private Schemes</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Try adjusting your search query to find relevant corporate CSR programs.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSchemes.map((scheme: any) => {
              const isSaved = shortlistedIds.includes(scheme.id);

              return (
                <div
                  key={scheme.id}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 hover:border-aurora-purple/50 hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 bg-aurora-purple/15 text-aurora-purple text-[10px] font-bold rounded-lg uppercase tracking-wider">
                          {scheme.code}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          Corporate CSR
                        </span>
                      </div>

                      <button
                        onClick={() => handleToggleShortlist(scheme.id)}
                        className={`p-1.5 rounded-lg transition ${
                          isSaved ? 'text-aurora-purple bg-aurora-purple/10' : 'text-slate-400 hover:text-navy'
                        }`}
                        title="Bookmark scheme"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 fill-aurora-purple" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>

                    <Link to={`/scholarships/${scheme.id}`} className="hover:text-aurora-purple transition block mb-1.5">
                      <h3 className="text-lg font-bold text-navy font-display leading-snug">
                        {scheme.name}
                      </h3>
                    </Link>

                    <p className="text-xs font-semibold text-aurora-purple mb-3">
                      {scheme.ministry || scheme.source_name}
                    </p>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                      {scheme.description}
                    </p>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 mb-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Financial Award</span>
                        <span className="font-extrabold text-navy font-display">{scheme.benefit_amount}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600 text-[11px]">
                        <span>Income Ceiling:</span>
                        <span className="font-semibold text-navy">
                          {scheme.max_income < 99999999 ? `Up to ₹${scheme.max_income.toLocaleString('en-IN')}` : 'No ceiling'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-600">
                      Deadline: {scheme.deadline}
                    </span>

                    <Link
                      to={`/scholarships/${scheme.id}`}
                      className="px-3.5 py-1.5 bg-aurora-purple text-white text-xs font-bold rounded-xl hover:bg-aurora-purple/90 transition flex items-center gap-1"
                    >
                      <span>View Guidelines</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrivateScholarshipsPage;
