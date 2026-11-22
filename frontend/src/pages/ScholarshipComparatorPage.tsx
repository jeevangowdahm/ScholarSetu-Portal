import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Layers,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  Trash2,
  Plus,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { Scholarship } from '../types';

export const ScholarshipComparatorPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [comparedSchemes, setComparedSchemes] = useState<Scholarship[]>([]);
  const [allSchemes, setAllSchemes] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedToAdd, setSelectedToAdd] = useState<string>('');

  useEffect(() => {
    const fetchComparisonData = async () => {
      setLoading(true);
      try {
        // Fetch all schemes for the add dropdown
        const all = await api.get<{ items: Scholarship[]; total: number }>('/api/v1/schemes/?limit=100');
        setAllSchemes(all.items);

        // Determine IDs to compare
        const queryIds = searchParams.get('ids');
        let ids: number[] = [];
        if (queryIds) {
          ids = queryIds.split(',').map(Number).filter(Boolean);
        } else {
          const stored = localStorage.getItem('scholarsetu_compare');
          if (stored) {
            ids = JSON.parse(stored);
          }
        }

        // If no ids, default to the first 2 or 3 verified schemes
        if (ids.length === 0 && all.items.length >= 2) {
          ids = [all.items[0].id, all.items[1].id];
        }

        if (ids.length > 0) {
          const res = await api.post<any>('/api/v1/schemes/compare', { scheme_ids: ids });
          const list = res?.data?.schemes || res?.schemes || (Array.isArray(res) ? res : []);
          setComparedSchemes(list);
          localStorage.setItem('scholarsetu_compare', JSON.stringify(ids));
        }
      } catch (err) {
        console.error('Failed to load comparison schemes', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComparisonData();
  }, [searchParams]);

  const handleRemove = (idToRemove: number) => {
    const updated = comparedSchemes.filter((s) => s.id !== idToRemove);
    setComparedSchemes(updated);
    const updatedIds = updated.map((s) => s.id);
    localStorage.setItem('scholarsetu_compare', JSON.stringify(updatedIds));
    setSearchParams(updatedIds.length ? { ids: updatedIds.join(',') } : {});
  };

  const handleAdd = async (schemeId: number) => {
    if (comparedSchemes.some((s) => s.id === schemeId)) return;
    if (comparedSchemes.length >= 4) {
      alert('You can compare a maximum of 4 schemes side-by-side.');
      return;
    }
    const updatedIds = [...comparedSchemes.map((s) => s.id), schemeId];
    try {
      const res = await api.post<Scholarship[]>('/api/v1/schemes/compare', { scheme_ids: updatedIds });
      setComparedSchemes(res);
      localStorage.setItem('scholarsetu_compare', JSON.stringify(updatedIds));
      setSearchParams({ ids: updatedIds.join(',') });
      setSelectedToAdd('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-aurora-purple mb-1">
              <Layers className="w-4 h-4" />
              <span>Multi-Scheme Evaluation</span>
            </div>
            <h1 className="text-3xl font-extrabold text-navy font-display tracking-tight">
              Scholarship Comparison Matrix
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Compare benefits, academic cutoffs, income limits and gazette citations side-by-side.
            </p>
          </div>

          {/* Add Scheme Dropdown */}
          {comparedSchemes.length < 4 && (
            <div className="flex items-center gap-2">
              <select
                value={selectedToAdd}
                onChange={(e) => {
                  setSelectedToAdd(e.target.value);
                  if (e.target.value) handleAdd(Number(e.target.value));
                }}
                className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40 shadow-xs"
              >
                <option value="">+ Add Scheme to Compare...</option>
                {allSchemes
                  .filter((s) => !comparedSchemes.some((c) => c.id === s.id))
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="bg-white/70 p-12 rounded-3xl text-center shadow-glass animate-pulse">
            <div className="w-10 h-10 border-4 border-aurora-purple/30 border-t-aurora-purple rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs font-semibold text-slate-500">Building comparison matrix...</p>
          </div>
        ) : comparedSchemes.length === 0 ? (
          <div className="bg-white/80 rounded-3xl p-12 text-center shadow-glass border border-white/60">
            <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-navy mb-2">No Schemes Selected for Comparison</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
              Browse our verified catalog and click the compare icon on any scheme to compare them side-by-side.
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
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-glass border border-white/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/70">
                    <th className="p-4 sm:p-6 text-xs font-bold text-slate-400 uppercase tracking-wider w-48 sm:w-64">
                      Attribute
                    </th>
                    {comparedSchemes.map((scheme) => (
                      <th key={scheme.id} className="p-4 sm:p-6 min-w-[240px] sm:min-w-[280px] align-top">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="px-2.5 py-0.5 bg-aurora-purple/10 text-aurora-purple text-[10px] font-bold rounded-md uppercase">
                            {scheme.code}
                          </span>
                          <button
                            onClick={() => handleRemove(scheme.id)}
                            className="text-slate-400 hover:text-rose-500 transition p-1"
                            title="Remove from comparison"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h3 className="text-sm font-bold text-navy font-display line-clamp-2 mb-2">
                          {scheme.name}
                        </h3>
                        <Link
                          to={`/scholarships/${scheme.id}`}
                          className="text-[11px] font-semibold text-aurora-purple hover:underline inline-flex items-center gap-1"
                        >
                          <span>Full Details</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {/* Financial Benefit */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Financial Benefit
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-extrabold text-navy font-display text-sm">
                        {s.benefit_amount}
                      </td>
                    ))}
                  </tr>

                  {/* DBT Transfer */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      DBT Direct Transfer
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6">
                        {s.is_dbt ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                            <CheckCircle2 className="w-4 h-4" />
                            Direct to Bank (DBT)
                          </span>
                        ) : (
                          <span className="text-slate-500 font-medium">Institutional Disbursal</span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Academic Cutoff */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Academic Cutoff (%)
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-semibold text-slate-800">
                        {s.min_marks ? `${s.min_marks}% Marks / Equivalent` : 'Passing Marks'}
                      </td>
                    ))}
                  </tr>

                  {/* Max Family Income */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Income Ceiling (₹/yr)
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-semibold text-slate-800">
                        {s.max_income ? `₹${s.max_income.toLocaleString('en-IN')}` : 'No ceiling specified'}
                      </td>
                    ))}
                  </tr>

                  {/* Target Education Level */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Education Level
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-medium text-slate-700">
                        {s.level}
                      </td>
                    ))}
                  </tr>

                  {/* Social Category */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Eligible Category
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-medium text-slate-700">
                        {s.category}
                      </td>
                    ))}
                  </tr>

                  {/* Gender */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Gender Requirement
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-medium text-slate-700">
                        {s.gender || 'Any Gender'}
                      </td>
                    ))}
                  </tr>

                  {/* Domicile State */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      State / Domicile
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-medium text-slate-700">
                        {s.state === 'all' || s.state === 'All India' ? 'All Indian States' : s.state}
                      </td>
                    ))}
                  </tr>

                  {/* Application Deadline */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Deadline
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 font-bold text-rose-600">
                        {s.deadline}
                      </td>
                    ))}
                  </tr>

                  {/* Legal Source Citation */}
                  <tr>
                    <td className="p-4 sm:p-6 font-bold text-slate-700 bg-slate-50/40">
                      Official Citation
                    </td>
                    {comparedSchemes.map((s) => (
                      <td key={s.id} className="p-4 sm:p-6 text-slate-600">
                        <span className="font-semibold text-navy block mb-0.5">{s.source_name}</span>
                        {s.guideline_clause_locator && (
                          <span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                            {s.guideline_clause_locator}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScholarshipComparatorPage;
