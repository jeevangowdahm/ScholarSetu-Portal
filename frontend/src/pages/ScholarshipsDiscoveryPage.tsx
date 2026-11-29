import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  ShieldCheck,
  Award,
  Layers,
  ArrowUpDown,
  Sparkles,
  SlidersHorizontal,
  X,
  Plus,
  Check,
} from 'lucide-react';
import api from '../services/api';
import { Scholarship } from '../types';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/translations';

export const ScholarshipsDiscoveryPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [schemes, setSchemes] = useState<Scholarship[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get('level') || 'all');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [selectedState, setSelectedState] = useState(searchParams.get('state') || 'all');
  const [selectedGender, setSelectedGender] = useState(searchParams.get('gender') || 'all');
  const [dbtOnly, setDbtOnly] = useState(searchParams.get('dbt') === 'true');
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [sortBy, setSortBy] = useState<'deadline' | 'benefit' | 'name'>('deadline');

  // Shortlist and compare states
  const [shortlistedIds, setShortlistedIds] = useState<number[]>([]);
  const [compareIds, setCompareIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('scholarsetu_compare');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filter options loaded dynamically
  const [filterOptions, setFilterOptions] = useState<{
    levels: string[];
    categories: string[];
    states: string[];
    genders: string[];
  }>({
    levels: ['All Levels', 'School', 'Higher Secondary', 'Undergraduate', 'Postgraduate', 'PhD/Doctoral'],
    categories: ['All Categories', 'General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    states: ['All India', 'National', 'Karnataka', 'Maharashtra', 'Delhi', 'Uttar Pradesh', 'Tamil Nadu'],
    genders: ['All Genders', 'Any', 'Female', 'Male', 'Transgender'],
  });

  // Fetch filter options and shortlist
  useEffect(() => {
    api.get<{ levels: string[]; categories: string[]; states: string[]; genders: string[] }>(
      '/api/v1/schemes/filter-options'
    )
      .then((opts) => setFilterOptions(opts))
      .catch(() => {});

    if (user) {
      api.get<any>('/api/v1/shortlist/')
        .then((res) => {
          const items: Array<{ scheme_id: number }> = Array.isArray(res) ? res : (res?.data || []);
          setShortlistedIds(items.map((i) => i.scheme_id));
        })
        .catch(() => {});
    }
  }, [user]);

  // Save compareIds to localStorage
  useEffect(() => {
    localStorage.setItem('scholarsetu_compare', JSON.stringify(compareIds));
  }, [compareIds]);

  // Fetch schemes when filters change
  useEffect(() => {
    const fetchSchemes = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('q', searchQuery.trim());
        if (selectedLevel !== 'all' && selectedLevel !== 'All Levels') params.set('level', selectedLevel);
        if (selectedCategory !== 'all' && selectedCategory !== 'All Categories') params.set('category', selectedCategory);
        if (selectedState !== 'all' && selectedState !== 'All India') params.set('state', selectedState);
        if (selectedGender !== 'all' && selectedGender !== 'All Genders') params.set('gender', selectedGender);
        if (dbtOnly) params.set('is_dbt', 'true');
        if (verifiedOnly) params.set('status', 'verified');
        params.set('limit', '50');

        const data = await api.get<{ items: Scholarship[]; data?: Scholarship[]; total: number }>(`/api/v1/schemes/?${params.toString()}`);
        
        const rawList = Array.isArray(data.items) ? data.items : Array.isArray(data.data) ? data.data : [];
        let sorted = [...rawList];
        if (sortBy === 'benefit') {
          sorted.sort((a, b) => (b.benefit_value_num || 0) - (a.benefit_value_num || 0));
        } else if (sortBy === 'name') {
          sorted.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'deadline') {
          sorted.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        }

        setSchemes(sorted);
        setTotalCount(data.total);
      } catch (err) {
        console.error('Failed to fetch schemes', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchSchemes();
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedLevel, selectedCategory, selectedState, selectedGender, dbtOnly, verifiedOnly, sortBy]);

  const handleToggleShortlist = async (schemeId: number) => {
    if (!user) {
      window.location.href = '/login?redirect=/scholarships';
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

  const handleToggleCompare = (schemeId: number) => {
    if (compareIds.includes(schemeId)) {
      setCompareIds((prev) => prev.filter((id) => id !== schemeId));
    } else {
      if (compareIds.length >= 4) {
        alert('You can compare a maximum of 4 scholarships at a time.');
        return;
      }
      setCompareIds((prev) => [...prev, schemeId]);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedLevel('all');
    setSelectedCategory('all');
    setSelectedState('all');
    setSelectedGender('all');
    setDbtOnly(false);
    setVerifiedOnly(true);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero Banner with 3D Visual */}
        <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#485C96] text-white p-6 sm:p-8 mb-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#65CFC3]" />
              <span className="text-[#65CFC3]">Verified Academic Catalog (2025–26)</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight mb-2">
              National & Global Scholarship Catalog
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed max-w-xl">
              Explore {totalCount} verified schemes across Central DBT Ministries, State Welfare Departments, Corporate CSR trusts, and Global fellowships.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200 mt-4">
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <ShieldCheck className="w-4 h-4" /> 100% Circular Provenance
              </span>
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <Award className="w-4 h-4" /> Direct DBT Bank Transfer
              </span>
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <Clock className="w-4 h-4" /> Live Deadline Calendar
              </span>
            </div>
          </div>

          <div className="relative z-10 shrink-0 w-44 h-32 rounded-2xl overflow-hidden ring-2 ring-white/30 shadow-2xl hidden md:block group">
            <img
              src="/images/generated/scholarship_discovery_banner.jpg"
              alt="Scholarship Discovery Banner"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
          </div>
        </div>

        {/* Quick Actions / Compare Bar Trigger */}
        {compareIds.length > 0 && (
          <div className="mb-6 flex items-center justify-between gap-3 bg-white px-5 py-3 rounded-2xl shadow-md border border-[#8798F7]/30 animate-pulse">
            <span className="text-xs font-bold text-navy">
              {compareIds.length} schemes selected for side-by-side comparison
            </span>
            <div className="flex items-center gap-2">
              <Link
                to={`/compare?ids=${compareIds.join(',')}`}
                className="px-4 py-1.5 bg-[#263B73] text-white text-xs font-bold rounded-xl hover:bg-[#172746] transition shadow-sm"
              >
                Compare Now
              </Link>
              <button
                onClick={() => setCompareIds([])}
                className="text-slate-400 hover:text-slate-600 p-1"
                title="Clear comparison selection"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Search & Quick Filters Bar */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 shadow-glass border border-white/60 mb-8">
          <div className="flex flex-col lg:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search scholarship name, ministry, keyword, code or eligibility..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-aurora-purple/40 text-navy placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
              <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 whitespace-nowrap">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent font-semibold text-navy focus:outline-none cursor-pointer"
                >
                  <option value="deadline">Upcoming Deadline</option>
                  <option value="benefit">Highest Benefit</option>
                  <option value="name">Alphabetical (A-Z)</option>
                </select>
              </div>

              <button
                onClick={() => setDbtOnly(!dbtOnly)}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                  dbtOnly
                    ? 'bg-aurora-cyan/15 text-aurora-cyan-dark border-aurora-cyan/40'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>DBT Direct Transfer</span>
              </button>

              <button
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                  verifiedOnly
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Only</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Layout: Filters Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-glass border border-white/60 sticky top-24">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-aurora-purple" />
                  <h2 className="text-sm font-bold text-navy uppercase tracking-wider">{t('filters')}</h2>
                </div>
                <button
                  onClick={handleClearFilters}
                  className="text-xs text-slate-500 hover:text-aurora-purple font-medium"
                >
                  {t('resetAll')}
                </button>
              </div>

              <div className="space-y-5">
                {/* Education Level */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    {t('educationLevel')}
                  </label>
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="all">All Levels</option>
                    {filterOptions.levels.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                {/* Social Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    {t('casteCategory')}
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="all">All Categories</option>
                    {filterOptions.categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Domicile State */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    {t('stateDomicile')}
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="all">All India / Any</option>
                    {filterOptions.states.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    {t('gender')}
                  </label>
                  <select
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="all">All Genders</option>
                    {filterOptions.genders.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Saarthi Recommendation Box */}
              <div className="mt-8 p-4 rounded-xl bg-gradient-to-br from-aurora-purple/10 to-aurora-cyan/10 border border-aurora-purple/20">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-aurora-purple" />
                  <span className="text-xs font-bold text-navy">{t('saarthiAdvisor')}</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                  Unsure which scheme fits your caste certificate or family income slab? Ask Saarthi with zero hallucinations.
                </p>
                <Link
                  to="/eligibility"
                  className="inline-block w-full text-center py-2 bg-white text-navy font-semibold text-xs rounded-lg border border-slate-200 hover:border-aurora-purple transition shadow-xs"
                >
                  {t('runEvaluation')}
                </Link>
              </div>
            </div>
          </div>

          {/* Scheme Cards Grid */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white/60 p-6 rounded-2xl animate-pulse space-y-4 border border-slate-100">
                    <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-12 bg-slate-200 rounded w-full"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : schemes.length === 0 ? (
              <div className="bg-white/80 rounded-2xl p-12 text-center border border-white/60 shadow-glass">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-navy mb-1">No scholarships found</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                  We couldn't find any verified scholarship matching your selected criteria. Try resetting your filters or searching with general terms.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="px-5 py-2.5 bg-aurora-purple text-white text-xs font-semibold rounded-xl hover:bg-aurora-purple/90 transition shadow-sm"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {schemes.map((scheme) => {
                  const isSaved = shortlistedIds.includes(scheme.id);
                  const isCompared = compareIds.includes(scheme.id);

                  return (
                    <div
                      key={scheme.id}
                      className="bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-glass border border-white/80 hover:shadow-xl hover:border-aurora-purple/40 transition-all duration-300 flex flex-col justify-between group"
                    >
                      <div>
                        {/* Top Meta: Code, DBT, Save */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-1 bg-aurora-purple/10 text-aurora-purple text-[11px] font-bold rounded-lg tracking-wide uppercase">
                              {scheme.code}
                            </span>
                            {scheme.is_dbt && (
                              <span className="px-2 py-0.5 bg-aurora-cyan/15 text-aurora-cyan-dark text-[10px] font-bold rounded-md">
                                DBT Active
                              </span>
                            )}
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              Verified
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {/* Compare toggle button */}
                            <button
                              onClick={() => handleToggleCompare(scheme.id)}
                              className={`p-1.5 rounded-lg transition ${
                                isCompared
                                  ? 'bg-aurora-purple text-white'
                                  : 'text-slate-400 hover:text-navy hover:bg-slate-100'
                              }`}
                              title={isCompared ? 'Remove from comparison' : 'Add to compare'}
                            >
                              <Layers className="w-4 h-4" />
                            </button>

                            {/* Shortlist bookmark button */}
                            <button
                              onClick={() => handleToggleShortlist(scheme.id)}
                              className={`p-1.5 rounded-lg transition ${
                                isSaved
                                  ? 'text-aurora-purple bg-aurora-purple/10'
                                  : 'text-slate-400 hover:text-aurora-purple hover:bg-slate-100'
                              }`}
                              title={isSaved ? 'Remove from saved' : 'Save scholarship'}
                            >
                              {isSaved ? <BookmarkCheck className="w-4 h-4 fill-aurora-purple" /> : <Bookmark className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Title */}
                        <Link to={`/scholarships/${scheme.id}`} className="block group-hover:text-aurora-purple transition">
                          <h3 className="text-base font-bold text-navy font-display line-clamp-2 mb-2 leading-snug">
                            {scheme.name}
                          </h3>
                        </Link>

                        {/* Ministry / Authority */}
                        {scheme.ministry && (
                          <p className="text-[11px] text-slate-500 line-clamp-1 mb-3">
                            {scheme.ministry}
                          </p>
                        )}

                        {/* Description */}
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                          {scheme.description}
                        </p>

                        {/* Tags Pill Row */}
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md">
                            {scheme.level}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md">
                            {scheme.category}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md">
                            {scheme.state === 'all' || scheme.state === 'All India' ? 'All India' : scheme.state}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Benefit & CTA */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                            {t('financialBenefit')}
                          </span>
                          <span className="text-sm font-extrabold text-navy font-display">
                            {scheme.benefit_amount}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            to={`/scholarships/${scheme.id}`}
                            className="px-3 py-1.5 bg-slate-100 text-navy hover:bg-aurora-purple hover:text-white transition rounded-xl text-xs font-semibold flex items-center gap-1 shadow-xs"
                          >
                            <span>{t('details')}</span>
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
      </div>
    </div>
  );
};

export default ScholarshipsDiscoveryPage;
