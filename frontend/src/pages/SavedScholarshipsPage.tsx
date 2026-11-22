import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Trash2,
  ExternalLink,
  Calendar,
  DollarSign,
  ChevronRight,
  Edit2,
  Check,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  Layers,
} from 'lucide-react';
import api from '../services/api';
import { Scholarship } from '../types';
import { useAuth } from '../context/AuthContext';

interface ShortlistEntry {
  id: number;
  user_id: number;
  scheme_id: number;
  notes: string;
  scheme?: Scholarship;
  created_at: string;
}

export const SavedScholarshipsPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<ShortlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteText, setNoteText] = useState('');

  const fetchShortlist = async () => {
    setLoading(true);
    try {
      const data = await api.get<ShortlistEntry[]>('/api/v1/shortlist/');
      setItems(data);
    } catch (err) {
      console.error('Failed to load shortlist', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShortlist();
  }, []);

  const handleRemove = async (schemeId: number) => {
    try {
      await api.delete(`/api/v1/shortlist/${schemeId}`);
      setItems((prev) => prev.filter((item) => item.scheme_id !== schemeId));
    } catch (err) {
      console.error('Failed to remove from shortlist', err);
    }
  };

  const handleSaveNote = async (schemeId: number) => {
    try {
      await api.post('/api/v1/shortlist/', { scheme_id: schemeId, notes: noteText });
      setItems((prev) =>
        prev.map((item) => (item.scheme_id === schemeId ? { ...item, notes: noteText } : item))
      );
      setEditingNoteId(null);
    } catch (err) {
      console.error('Failed to save note', err);
    }
  };

  const handleStartApplication = async (schemeId: number) => {
    try {
      await api.post('/api/v1/applications/', {
        scheme_id: schemeId,
        status: 'preparing',
        notes: 'Initiated from saved shortlist',
      });
      window.location.href = '/applications';
    } catch (err: any) {
      alert(err.message || 'Application already tracked or error occurred');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-aurora-purple mb-1">
              <Bookmark className="w-4 h-4 fill-aurora-purple" />
              <span>Personal Shortlist</span>
            </div>
            <h1 className="text-3xl font-extrabold text-navy font-display tracking-tight">
              Saved Scholarships ({items.length})
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Keep track of target schemes, prepare documents, and monitor approaching deadlines.
            </p>
          </div>

          <Link
            to="/scholarships"
            className="px-4 py-2.5 bg-aurora-purple text-white text-xs font-semibold rounded-xl hover:bg-aurora-purple/90 transition shadow-sm inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>Browse More Schemes</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white/70 p-6 rounded-2xl animate-pulse space-y-3">
                <div className="h-5 bg-slate-200 rounded w-1/4"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white/80 rounded-3xl p-12 text-center shadow-glass border border-white/60">
            <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-navy mb-1">No Saved Scholarships Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
              When exploring our catalog, click the bookmark icon on any scholarship to save it here for fast access.
            </p>
            <Link
              to="/scholarships"
              className="px-5 py-2.5 bg-aurora-purple text-white text-xs font-semibold rounded-xl hover:bg-aurora-purple/90 transition shadow-sm inline-flex items-center gap-1.5"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const scheme = item.scheme;
              if (!scheme) return null;

              return (
                <div
                  key={item.id}
                  className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-glass border border-white/80 hover:border-aurora-purple/30 transition-all duration-200"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="px-2.5 py-0.5 bg-aurora-purple/10 text-aurora-purple text-[10px] font-bold rounded-md uppercase">
                          {scheme.code}
                        </span>
                        {scheme.is_dbt && (
                          <span className="px-2 py-0.5 bg-aurora-cyan/15 text-aurora-cyan-dark text-[10px] font-bold rounded-md">
                            DBT Direct
                          </span>
                        )}
                        <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Deadline: {scheme.deadline}
                        </span>
                      </div>

                      <Link to={`/scholarships/${scheme.id}`} className="hover:text-aurora-purple transition">
                        <h3 className="text-lg font-bold text-navy font-display">
                          {scheme.name}
                        </h3>
                      </Link>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-auto">
                      <button
                        onClick={() => handleStartApplication(scheme.id)}
                        className="px-3.5 py-2 bg-aurora-purple text-white hover:bg-aurora-purple/90 text-xs font-semibold rounded-xl shadow-xs transition"
                      >
                        Start Application
                      </button>
                      <button
                        onClick={() => handleRemove(scheme.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-slate-50 transition"
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Benefit & Details Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-slate-50/70 text-xs mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Benefit</span>
                      <span className="font-bold text-navy font-display">{scheme.benefit_amount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Cutoff</span>
                      <span className="font-semibold text-slate-800">{scheme.min_marks ? `${scheme.min_marks}%` : 'Passing'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Income Limit</span>
                      <span className="font-semibold text-slate-800">
                        {scheme.max_income ? `₹${scheme.max_income.toLocaleString('en-IN')}` : 'No limit'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Category</span>
                      <span className="font-semibold text-slate-800">{scheme.category}</span>
                    </div>
                  </div>

                  {/* Personal Notes Section */}
                  <div className="bg-slate-50/50 rounded-xl p-3 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Edit2 className="w-3 h-3 text-aurora-purple" />
                        <span>Personal Application Notes</span>
                      </span>
                      {editingNoteId !== item.scheme_id && (
                        <button
                          onClick={() => {
                            setEditingNoteId(item.scheme_id);
                            setNoteText(item.notes || '');
                          }}
                          className="text-[11px] font-semibold text-aurora-purple hover:underline"
                        >
                          {item.notes ? 'Edit Note' : '+ Add Note'}
                        </button>
                      )}
                    </div>

                    {editingNoteId === item.scheme_id ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="e.g. Need to renew caste validity from Tahsildar office by Oct 15..."
                          rows={2}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingNoteId(null)}
                            className="px-2.5 py-1 text-xs text-slate-500 hover:text-navy"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveNote(item.scheme_id)}
                            className="px-3 py-1 bg-aurora-purple text-white text-xs font-semibold rounded-lg shadow-xs hover:bg-aurora-purple/90"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-600 italic">
                        {item.notes ? `"${item.notes}"` : 'No notes added yet.'}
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
