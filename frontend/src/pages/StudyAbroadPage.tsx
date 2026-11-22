import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  GraduationCap,
  Plane,
  Building2,
  DollarSign,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Filter,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import api from '../services/api';
import { Scholarship } from '../types';
import { useAuth } from '../context/AuthContext';

const COUNTRIES = [
  'All Destinations',
  'United Kingdom',
  'Germany',
  'United States',
  'European Union (France, Germany, Netherlands, Sweden, etc.)',
  'Japan',
  'Australia',
  'Canada',
];

export const StudyAbroadPage: React.FC = () => {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState('All Destinations');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [fullyFundedOnly, setFullyFundedOnly] = useState(false);

  const [shortlistedIds, setShortlistedIds] = useState<number[]>([]);

  useEffect(() => {
    const fetchGlobalSchemes = async () => {
      setLoading(true);
      try {
        const res = await api.get<any>('/api/v1/schemes?limit=100');
        const allList: Scholarship[] = res?.items || res?.data || [];
        // Filter for international & study abroad schemes
        const abroad = allList.filter((s: any) => 
          s.provider_type === 'international' || 
          s.category?.toLowerCase().includes('abroad') ||
          (s.destination_country && s.destination_country !== 'India')
        );
        setSchemes(abroad);

        if (user) {
          const savedRes = await api.get<any>('/api/v1/shortlist').catch(() => []);
          const savedList = Array.isArray(savedRes) ? savedRes : (savedRes?.data || []);
          setShortlistedIds(savedList.map((item: any) => item.scheme_id));
        }
      } catch (err) {
        console.error('Failed to load study abroad schemes', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGlobalSchemes();
  }, [user]);

  const handleToggleShortlist = async (schemeId: number) => {
    if (!user) {
      window.location.href = `/login?redirect=/study-abroad`;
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
    const matchesCountry =
      selectedCountry === 'All Destinations' ||
      s.destination_country === selectedCountry ||
      s.destination_country?.includes(selectedCountry);

    const matchesLevel =
      selectedLevel === 'all' || s.level === selectedLevel;

    const matchesSearch =
      (s.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (s.description?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (s.ministry?.toLowerCase() || '').includes(searchQuery.toLowerCase());

    const matchesFunded =
      !fullyFundedOnly || (s.benefit_amount && s.benefit_amount.toLowerCase().includes('100%'));

    return matchesCountry && matchesLevel && matchesSearch && matchesFunded;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#1E293B] text-white p-8 sm:p-12 mb-8 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-aurora-purple/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-3">
              <Globe className="w-3.5 h-3.5 text-aurora-cyan" />
              <span>Study Abroad & Global Fellowships</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight mb-3">
              Fund Your Global Education
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
              Verified full and partial scholarships for Indian students pursuing Master's and PhD programs across the UK, USA, Germany, Japan, Australia, and the European Union.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-aurora-cyan">
                <CheckCircle2 className="w-4 h-4" /> 100% Tuition Waivers
              </span>
              <span className="flex items-center gap-1.5 text-aurora-cyan">
                <CheckCircle2 className="w-4 h-4" /> Monthly Living Stipends
              </span>
              <span className="flex items-center gap-1.5 text-aurora-cyan">
                <CheckCircle2 className="w-4 h-4" /> Roundtrip Flight Grants
              </span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-8 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search Chevening, DAAD, Fulbright, Erasmus..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
              />
            </div>

            {/* Country */}
            <div className="md:col-span-4">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Fully Funded Toggle */}
            <div className="md:col-span-3 flex items-center">
              <button
                onClick={() => setFullyFundedOnly(!fullyFundedOnly)}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-1.5 ${
                  fullyFundedOnly
                    ? 'bg-aurora-cyan/20 text-aurora-cyan-dark border-aurora-cyan'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Fully Funded Only</span>
              </button>
            </div>
          </div>
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl animate-pulse space-y-3 border border-slate-200">
                <div className="h-5 bg-slate-200 rounded w-1/3"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-12 bg-slate-100 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : filteredSchemes.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <Globe className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-navy mb-1">No International Opportunities Matched</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Try selecting "All Destinations" or clearing the fully funded filter.
            </p>
            <button
              onClick={() => { setSelectedCountry('All Destinations'); setFullyFundedOnly(false); setSearchQuery(''); }}
              className="px-4 py-2 bg-aurora-purple text-white text-xs font-bold rounded-xl"
            >
              Reset Filters
            </button>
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
                    {/* Destination & Meta */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 bg-aurora-purple/15 text-aurora-purple text-[10px] font-bold rounded-lg uppercase tracking-wider">
                          {scheme.destination_country}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md">
                          {scheme.level}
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

                    {/* Scheme Title */}
                    <Link to={`/scholarships/${scheme.id}`} className="hover:text-aurora-purple transition block mb-2">
                      <h3 className="text-lg font-bold text-navy font-display leading-snug">
                        {scheme.name}
                      </h3>
                    </Link>

                    {/* Sponsoring Ministry / Body */}
                    <p className="text-xs text-slate-500 mb-3">
                      {scheme.ministry || scheme.source_name}
                    </p>

                    {/* Description */}
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                      {scheme.description}
                    </p>

                    {/* Benefit Highlighting */}
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 mb-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Coverage</span>
                        <span className="font-extrabold text-navy font-display">{scheme.benefit_amount}</span>
                      </div>
                      {scheme.monthly_stipend && scheme.monthly_stipend !== 'None' && (
                        <div className="flex items-center justify-between text-slate-600 text-[11px]">
                          <span>Living Allowance:</span>
                          <span className="font-semibold text-emerald-700">{scheme.monthly_stipend}</span>
                        </div>
                      )}
                      {scheme.ielts_toefl_req && scheme.ielts_toefl_req !== 'None' && (
                        <div className="flex items-center justify-between text-slate-600 text-[11px]">
                          <span>Language Proof:</span>
                          <span className="font-mono">{scheme.ielts_toefl_req}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-600">
                      Deadline: {scheme.deadline}
                    </span>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/scholarships/${scheme.id}`}
                        className="px-3.5 py-1.5 bg-aurora-purple text-white text-xs font-bold rounded-xl hover:bg-aurora-purple/90 transition flex items-center gap-1"
                      >
                        <span>Details & Criteria</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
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

export default StudyAbroadPage;
