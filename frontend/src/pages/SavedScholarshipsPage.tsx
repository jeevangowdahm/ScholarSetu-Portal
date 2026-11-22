import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Trash2,
  ExternalLink,
  Calendar,
  Clock,
  Edit3,
  Check,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Search,
  Filter,
  ArrowUpDown,
  ChevronRight,
  AlertCircle,
  X,
  FileText
} from 'lucide-react';
import { api } from '../services/api';
import { Scholarship } from '../types';
import { useAuth } from '../context/AuthContext';

interface ShortlistEntry {
  id: number;
  scheme_id: number;
  notes: string;
  created_at: string;
  scheme?: Scholarship;
}

export const SavedScholarshipsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<ShortlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'dbt' | 'csr' | 'study_abroad'>('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'amount' | 'name'>('deadline');

  // Notes editing state
  const [editingSchemeId, setEditingSchemeId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const fetchShortlist = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<any>('/api/v1/shortlist/');
      const list: ShortlistEntry[] = Array.isArray(res) ? res : (res?.data || []);
      setItems(list);
    } catch (err: any) {
      console.error('Failed to load saved scholarships', err);
      setError(err?.message || 'Failed to load your saved scholarships');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShortlist();
  }, [user]);

  const handleRemove = async (schemeId: number) => {
    try {
      setItems((prev) => prev.filter((item) => item.scheme_id !== schemeId));
      await api.delete(`/api/v1/shortlist/${schemeId}`);
    } catch (err) {
      console.error('Failed to remove from shortlist', err);
      fetchShortlist();
    }
  };

  const handleSaveNote = async (schemeId: number) => {
    setSavingNote(true);
    try {
      await api.put(`/api/v1/shortlist/${schemeId}`, { notes: noteDraft });
      setItems((prev) =>
        prev.map((item) => (item.scheme_id === schemeId ? { ...item, notes: noteDraft } : item))
      );
      setEditingSchemeId(null);
    } catch (err) {
      console.error('Failed to save note', err);
      alert('Failed to save note. Please try again.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleStartApplication = async (schemeId: number) => {
    try {
      await api.post('/api/v1/applications/', {
        scheme_id: schemeId,
        status: 'preparing',
        notes: 'Initiated from saved shortlist',
      });
      navigate('/applications');
    } catch (err: any) {
      navigate('/applications');
    }
  };

  // Filter & Sort
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const s = item.scheme;
      if (!s) return false;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (s.name || '').toLowerCase().includes(q) ||
        (s.code || '').toLowerCase().includes(q) ||
        (s.ministry || '').toLowerCase().includes(q) ||
        (item.notes || '').toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (selectedFilter === 'dbt') return !!s.is_dbt;
      if (selectedFilter === 'csr') {
        const isCsr = s.provider_type === 'private_csr' ||
          (s.ministry || '').toLowerCase().includes('foundation') ||
          (s.ministry || '').toLowerCase().includes('trust');
        return isCsr;
      }
      if (selectedFilter === 'study_abroad') {
        const isAbroad = s.provider_type === 'study_abroad' ||
          (s.category || '').toLowerCase().includes('abroad') ||
          (s.state || '').toLowerCase().includes('abroad');
        return isAbroad;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'deadline') {
        const da = a.scheme?.deadline || '9999-99-99';
        const db = b.scheme?.deadline || '9999-99-99';
        return da.localeCompare(db);
      }
      if (sortBy === 'amount') {
        return (b.scheme?.benefit_amount || '').localeCompare(a.scheme?.benefit_amount || '');
      }
      return (a.scheme?.name || '').localeCompare(b.scheme?.name || '');
    });
  }, [items, searchQuery, selectedFilter, sortBy]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F4F8FF] pb-24 pt-12">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white shadow-xl mx-auto flex items-center justify-center text-[#263B73] mb-4 border border-slate-200">
            <Bookmark className="w-8 h-8 fill-[#263B73]/20 text-[#263B73]" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#172746] font-display tracking-tight mb-3">
            Sign In to View Saved Scholarships
          </h1>
          <p className="text-slate-600 text-sm mb-6 max-w-md mx-auto leading-relaxed">
            Your personalized shortlist synchronizes securely across devices with custom notes, deadline countdowns, and instant application tracking.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              to="/login?redirect=/saved"
              className="px-6 py-2.5 bg-[#263B73] hover:bg-[#172746] text-white font-bold text-xs rounded-xl shadow-md transition"
            >
              Sign In to Account
            </Link>
            <Link
              to="/scholarships"
              className="px-6 py-2.5 bg-white hover:bg-slate-50 text-[#172746] font-bold text-xs rounded-xl border border-slate-200 transition"
            >
              Browse Discovery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF] pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#485C96] text-white p-8 sm:p-10 mb-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-3">
              <Bookmark className="w-3.5 h-3.5 fill-[#65CFC3] text-[#65CFC3]" />
              <span className="text-[#65CFC3]">Verified Personal Shortlist</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight mb-2">
              Saved Scholarships ({items.length})
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed mb-4">
              Track target government schemes, CSR grants, and global fellowships. Add personal application notes, monitor official deadlines, and initiate tracked applications.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200">
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <ShieldCheck className="w-4 h-4" /> Multi-Device Cloud Sync
              </span>
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <Edit3 className="w-4 h-4" /> Personal Note Attachments
              </span>
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <Clock className="w-4 h-4" /> Live Deadline Tracking
              </span>
            </div>
          </div>
        </div>

        {/* Toolbar: Search, Filters, Sorting */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search saved schemes by name, ministry, or your notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-[#172746] focus:outline-none focus:ring-2 focus:ring-[#8798F7]/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter buttons */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setSelectedFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition ${selectedFilter === 'all' ? 'bg-white text-[#172746] shadow-xs font-bold' : 'text-slate-600 hover:text-[#172746]'}`}
              >
                All ({items.length})
              </button>
              <button
                onClick={() => setSelectedFilter('dbt')}
                className={`px-3 py-1.5 rounded-lg transition ${selectedFilter === 'dbt' ? 'bg-white text-[#172746] shadow-xs font-bold' : 'text-slate-600 hover:text-[#172746]'}`}
              >
                DBT Central
              </button>
              <button
                onClick={() => setSelectedFilter('csr')}
                className={`px-3 py-1.5 rounded-lg transition ${selectedFilter === 'csr' ? 'bg-white text-[#172746] shadow-xs font-bold' : 'text-slate-600 hover:text-[#172746]'}`}
              >
                Corporate CSR
              </button>
              <button
                onClick={() => setSelectedFilter('study_abroad')}
                className={`px-3 py-1.5 rounded-lg transition ${selectedFilter === 'study_abroad' ? 'bg-white text-[#172746] shadow-xs font-bold' : 'text-slate-600 hover:text-[#172746]'}`}
              >
                Global
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-[#172746] focus:outline-none focus:ring-2 focus:ring-[#8798F7]/40 cursor-pointer"
              >
                <option value="deadline">Sort: Upcoming Deadline</option>
                <option value="amount">Sort: Benefit Amount</option>
                <option value="name">Sort: Scheme Name (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-pulse space-y-3">
                <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-10 bg-slate-100 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-2xl text-center">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
            <h3 className="font-bold text-sm mb-1">Failed to load saved scholarships</h3>
            <p className="text-xs mb-4">{error}</p>
            <button
              onClick={fetchShortlist}
              className="px-4 py-2 bg-[#263B73] text-white text-xs font-bold rounded-xl hover:bg-[#172746]"
            >
              Retry Connection
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[#172746] mb-1">
              {searchQuery ? 'No matching saved scholarships' : 'No Saved Scholarships Yet'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
              {searchQuery
                ? `No saved scholarships match "${searchQuery}". Try clearing search or selecting a different category.`
                : 'Save schemes from India Central, State DBT, Corporate CSR, or Study Abroad catalogs to access them quickly here.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200"
                >
                  Clear Search
                </button>
              )}
              <Link
                to="/scholarships"
                className="px-5 py-2.5 bg-[#263B73] hover:bg-[#172746] text-white text-xs font-bold rounded-xl shadow-md inline-flex items-center gap-1.5"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => {
              const scheme = item.scheme;
              if (!scheme) return null;
              const isEditingThisNote = editingSchemeId === item.scheme_id;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/90 hover:border-[#8798F7]/50 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="px-2.5 py-0.5 bg-[#8798F7]/15 text-[#263B73] text-[10px] font-bold rounded-md uppercase tracking-wider">
                          {scheme.code}
                        </span>
                        {scheme.is_dbt && (
                          <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-md">
                            DBT Direct Transfer
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-semibold rounded-md">
                          {scheme.ministry || scheme.provider_type}
                        </span>
                        <span className="text-xs font-bold text-rose-600 flex items-center gap-1 ml-auto lg:ml-0">
                          <Clock className="w-3.5 h-3.5" />
                          Deadline: {scheme.deadline || 'Open All Year'}
                        </span>
                      </div>

                      <Link
                        to={`/scholarships/${scheme.id}`}
                        className="text-lg font-bold text-[#172746] font-display hover:text-[#263B73] transition block leading-snug"
                      >
                        {scheme.name}
                      </Link>
                    </div>

                    <div className="flex items-center gap-2.5 self-start lg:self-center shrink-0">
                      <Link
                        to={`/scholarships/${scheme.id}`}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-[#172746] text-xs font-bold rounded-xl transition inline-flex items-center gap-1.5"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        onClick={() => handleStartApplication(scheme.id)}
                        className="px-4 py-2 bg-[#263B73] hover:bg-[#172746] text-white text-xs font-bold rounded-xl shadow-xs transition inline-flex items-center gap-1.5"
                      >
                        <span>Start Application</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleRemove(scheme.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition border border-transparent hover:border-rose-100"
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Benefit & Eligibility Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Financial Benefit</span>
                      <span className="font-extrabold text-[#172746] font-display">{scheme.benefit_amount || 'Full Support'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Academic Cutoff</span>
                      <span className="font-bold text-slate-700">{scheme.min_marks ? `${scheme.min_marks}% Marks` : 'Passing'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Family Income Ceiling</span>
                      <span className="font-bold text-slate-700">
                        {scheme.max_income ? `₹${scheme.max_income.toLocaleString('en-IN')}/yr` : 'No Limit'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Eligible Category</span>
                      <span className="font-bold text-slate-700">{scheme.category || 'All Categories'}</span>
                    </div>
                  </div>

                  {/* Personal Application Notes */}
                  <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/70 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Edit3 className="w-3.5 h-3.5 text-[#263B73]" />
                        <span>Personal Application Notes</span>
                      </span>
                      {!isEditingThisNote && (
                        <button
                          onClick={() => {
                            setEditingSchemeId(item.scheme_id);
                            setNoteDraft(item.notes || '');
                          }}
                          className="text-[11px] font-bold text-[#263B73] hover:underline"
                        >
                          {item.notes ? 'Edit Note' : '+ Add Note'}
                        </button>
                      )}
                    </div>

                    {isEditingThisNote ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="e.g., Gather caste certificate, income proof from Tahsildar office before Nov 15..."
                          rows={2}
                          className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs text-[#172746] focus:outline-none focus:ring-2 focus:ring-[#8798F7]/40 font-medium"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingSchemeId(null)}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-[#172746]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveNote(item.scheme_id)}
                            disabled={savingNote}
                            className="px-4 py-1.5 bg-[#263B73] hover:bg-[#172746] text-white text-xs font-bold rounded-lg shadow-xs transition"
                          >
                            {savingNote ? 'Saving...' : 'Save Note'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-700 italic">
                        {item.notes ? `"${item.notes}"` : 'No personal notes attached. Click "+ Add Note" to record deadlines, required certificates, or status.'}
                      </p>
                    )}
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

export default SavedScholarshipsPage;