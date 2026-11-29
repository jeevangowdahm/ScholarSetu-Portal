import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Building2,
  Search,
  MapPin,
  Award,
  ExternalLink,
  BookOpen,
  Filter,
  CheckCircle,
  Globe,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';

interface College {
  id: number;
  name: string;
  type: string;
  country: string;
  state: string;
  city: string;
  accreditation: string;
  website_url: string;
  image_url: string;
  courses: string[];
  associated_scholarships: string[];
  is_autonomous: boolean;
}

export const CollegesDiscoveryPage: React.FC = () => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [filteredColleges, setFilteredColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<'All' | 'India' | 'Global'>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        setLoading(true);
        const res = await api.get<{ success: boolean; total: number; data: College[] }>('/api/v1/colleges');
        if (res && res.data) {
          setColleges(res.data);
          setFilteredColleges(res.data);
        }
      } catch (err) {
        console.error('Failed to load institutions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, []);

  useEffect(() => {
    let result = colleges;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.state.toLowerCase().includes(q) ||
          c.country.toLowerCase().includes(q) ||
          (c.associated_scholarships || []).some((s) => s.toLowerCase().includes(q)) ||
          (c.courses || []).some((course) => course.toLowerCase().includes(q))
      );
    }

    if (selectedCountry === 'India') {
      result = result.filter((c) => c.country === 'India');
    } else if (selectedCountry === 'Global') {
      result = result.filter((c) => c.country !== 'India');
    }

    if (selectedType !== 'All') {
      result = result.filter((c) => c.type.toLowerCase().includes(selectedType.toLowerCase()));
    }

    setFilteredColleges(result);
  }, [searchQuery, selectedCountry, selectedType, colleges]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-white via-slate-50 to-slate-100 border-b border-slate-200/80 pt-12 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#8798F7]/15 border border-[#8798F7]/30 text-[#263B73] text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#263B73]" />
                <span>Verified Higher Education Intelligence</span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#172746] tracking-tight">
                Top Colleges &amp; Universities
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Explore premier national and international campuses, NIRF and QS rankings, verified accreditations, eligible degree streams, and accepted scholarship schemes.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">NIRF &amp; QS Listed</span>
                  <p className="text-base font-extrabold text-[#172746]">100% Verified</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters Bar */}
          <div className="mt-8 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-md space-y-4">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by college name, city, course, or scholarship (e.g. IISc, Mumbai, DAAD, Computer Science)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-[#172746] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#263B73]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> Scope:
                </span>
                {(['All', 'India', 'Global'] as const).map((country) => (
                  <button
                    key={country}
                    onClick={() => setSelectedCountry(country)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      selectedCountry === country
                        ? 'bg-[#263B73] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {country === 'All' ? 'All Campuses' : country === 'India' ? 'Indian (NIRF)' : 'Global (QS World)'}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Category:
                </span>
                {['All', 'Eminence', 'National Importance', 'Ivy League', 'Autonomous'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      selectedType === type
                        ? 'bg-[#8798F7] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Listing Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Showing <strong className="text-[#172746]">{filteredColleges.length}</strong> accredited institutions
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                <div className="h-20 bg-slate-100 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredColleges.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
            <GraduationCap className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-[#172746]">No institutions match your search</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">Try relaxing your search terms or selecting 'All Campuses'.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCountry('All');
                setSelectedType('All');
              }}
              className="px-4 py-2 bg-[#263B73] text-white text-xs font-bold rounded-xl"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredColleges.map((college) => (
              <div
                key={college.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-[#8798F7]/50 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                {/* Campus Image Header */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={college.image_url}
                    alt={college.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  
                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/90 text-[#263B73] shadow-xs mb-1 backdrop-blur-xs">
                      {college.type}
                    </span>
                    <h3 className="font-display font-extrabold text-base text-white drop-shadow-sm leading-snug line-clamp-1">
                      {college.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Location */}
                    <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-medium mb-3">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {college.city}, {college.state ? `${college.state}, ` : ''}{college.country}
                      </span>
                    </div>

                    {/* Accreditation Badge */}
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 text-xs mb-3 flex items-center gap-2">
                      <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-bold text-[#172746] text-[11px] truncate">{college.accreditation}</span>
                    </div>

                    {/* Popular Degrees */}
                    {college.courses && college.courses.length > 0 && (
                      <div className="mb-3">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                          Popular Programs
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {college.courses.slice(0, 3).map((crs, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700"
                            >
                              {crs}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Accepted Scholarships */}
                    {college.associated_scholarships && college.associated_scholarships.length > 0 && (
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                          Accepted Scholarships
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {college.associated_scholarships.map((sch, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#8798F7]/10 text-[#263B73] border border-[#8798F7]/20"
                            >
                              {sch}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer Action Links */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <a
                      href={college.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#263B73] hover:text-[#172746] transition group-hover:underline"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <a
                      href={
                        college.country === 'India'
                          ? `/scholarships?state=${encodeURIComponent(college.state)}`
                          : '/study-abroad'
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#263B73] hover:bg-[#172746] text-white text-xs font-bold transition shadow-xs"
                    >
                      Find Schemes
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default CollegesDiscoveryPage;
