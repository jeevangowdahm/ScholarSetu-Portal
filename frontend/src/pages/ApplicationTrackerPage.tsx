import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ExternalLink,
  Plus,
  Trash2,
  Calendar,
  Filter,
  Layers,
  ArrowRight,
  Sparkles,
  Edit2,
  X,
  ChevronDown,
} from 'lucide-react';
import api from '../services/api';
import { ScholarshipApplication, Scholarship } from '../types';
import { useAuth } from '../context/AuthContext';

const STAGES: Array<{ key: ScholarshipApplication['status']; label: string; color: string; badge: string }> = [
  { key: 'interested', label: 'Interested', color: 'border-slate-300', badge: 'bg-slate-100 text-slate-700' },
  { key: 'preparing', label: 'Preparing Documents', color: 'border-aurora-purple/50', badge: 'bg-aurora-purple/15 text-aurora-purple' },
  { key: 'submitted', label: 'Submitted on Portal', color: 'border-blue-400', badge: 'bg-blue-50 text-blue-700' },
  { key: 'under_review', label: 'Under Review / Verification', color: 'border-amber-400', badge: 'bg-amber-50 text-amber-700' },
  { key: 'approved', label: 'Approved', color: 'border-emerald-400', badge: 'bg-emerald-50 text-emerald-700' },
  { key: 'disbursed', label: 'Disbursed (DBT Received)', color: 'border-aurora-cyan-dark', badge: 'bg-aurora-cyan/20 text-aurora-cyan-dark' },
];

export const ApplicationTrackerPage: React.FC = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<ScholarshipApplication[]>([]);
  const [allSchemes, setAllSchemes] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  // New Application Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedSchemeId, setSelectedSchemeId] = useState<number | ''>('');
  const [refNo, setRefNo] = useState('');
  const [notes, setNotes] = useState('');

  // Edit Modal State
  const [editingApp, setEditingApp] = useState<ScholarshipApplication | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await api.get<ScholarshipApplication[]>('/api/v1/applications/');
      setApplications(data);

      const schemes = await api.get<{ items: Scholarship[]; total: number }>('/api/v1/schemes/?limit=100');
      setAllSchemes(schemes.items);
    } catch (err) {
      console.error('Failed to load applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchemeId) return;

    try {
      await api.post('/api/v1/applications/', {
        scheme_id: Number(selectedSchemeId),
        reference_no: refNo || undefined,
        status: 'preparing',
        notes: notes || undefined,
      });
      setIsAddModalOpen(false);
      setSelectedSchemeId('');
      setRefNo('');
      setNotes('');
      fetchApplications();
    } catch (err: any) {
      alert(err.message || 'Failed to create application');
    }
  };

  const handleUpdateStatus = async (appId: number, newStatus: ScholarshipApplication['status']) => {
    try {
      await api.put(`/api/v1/applications/${appId}`, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status: newStatus } : app))
      );
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;

    try {
      await api.put(`/api/v1/applications/${editingApp.id}`, {
        status: editingApp.status,
        reference_no: editingApp.reference_no,
        notes: editingApp.notes,
        submission_date: editingApp.submission_date,
      });
      setApplications((prev) =>
        prev.map((app) => (app.id === editingApp.id ? editingApp : app))
      );
      setEditingApp(null);
    } catch (err) {
      console.error('Failed to update application', err);
    }
  };

  const handleDeleteApplication = async (appId: number) => {
    if (!window.confirm('Are you sure you want to remove this tracked application?')) return;

    try {
      await api.delete(`/api/v1/applications/${appId}`);
      setApplications((prev) => prev.filter((app) => app.id !== appId));
    } catch (err) {
      console.error('Failed to delete application', err);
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
              <span>Application Lifecycle</span>
            </div>
            <h1 className="text-3xl font-extrabold text-navy font-display tracking-tight">
              Application Tracker
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track progress from document preparation to government verification and DBT disbursal.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  viewMode === 'kanban'
                    ? 'bg-aurora-purple text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy'
                }`}
              >
                Kanban
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  viewMode === 'list'
                    ? 'bg-aurora-purple text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy'
                }`}
              >
                List View
              </button>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 bg-aurora-purple text-white text-xs font-semibold rounded-xl hover:bg-aurora-purple/90 transition shadow-sm inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Track New Application</span>
            </button>
          </div>
        </div>

        {/* Kanban Board View */}
        {viewMode === 'kanban' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
            {STAGES.map((stage) => {
              const stageApps = applications.filter((app) => app.status === stage.key);

              return (
                <div
                  key={stage.key}
                  className={`bg-white/70 backdrop-blur-md rounded-2xl p-3.5 shadow-glass border ${stage.color} min-h-[500px] flex flex-col`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <span className="text-xs font-bold text-navy truncate">
                      {stage.label}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stage.badge}`}>
                      {stageApps.length}
                    </span>
                  </div>

                  {/* Cards inside column */}
                  <div className="space-y-3 flex-1 overflow-y-auto">
                    {stageApps.length === 0 ? (
                      <div className="h-32 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-center p-3">
                        <span className="text-[11px] text-slate-400">No applications in this stage</span>
                      </div>
                    ) : (
                      stageApps.map((app) => {
                        const scheme = app.scheme;
                        return (
                          <div
                            key={app.id}
                            className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-100 hover:shadow-md transition space-y-2.5"
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">
                                {scheme?.code || 'SCHEME'}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setEditingApp(app)}
                                  className="text-slate-400 hover:text-navy p-0.5"
                                  title="Edit details"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteApplication(app.id)}
                                  className="text-slate-400 hover:text-rose-500 p-0.5"
                                  title="Remove tracker"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <Link
                              to={`/scholarships/${app.scheme_id}`}
                              className="text-xs font-bold text-navy hover:text-aurora-purple line-clamp-2 leading-snug block"
                            >
                              {scheme?.name || `Scheme #${app.scheme_id}`}
                            </Link>

                            {app.reference_no && (
                              <div className="text-[10px] font-mono text-slate-500 bg-slate-50 p-1 rounded border border-slate-100">
                                Ref: <strong>{app.reference_no}</strong>
                              </div>
                            )}

                            {scheme?.benefit_amount && (
                              <div className="text-[11px] font-bold text-navy font-display">
                                {scheme.benefit_amount}
                              </div>
                            )}

                            {/* Move Stage Quick Dropdown */}
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                              <span className="text-[10px] text-slate-400">Move:</span>
                              <select
                                value={app.status}
                                onChange={(e) => handleUpdateStatus(app.id, e.target.value as any)}
                                className="text-[10px] font-semibold text-aurora-purple bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none"
                              >
                                {STAGES.map((s) => (
                                  <option key={s.key} value={s.key}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table List View */
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-glass border border-white/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                    <th className="p-4">Scheme</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Portal Ref No.</th>
                    <th className="p-4">Benefit</th>
                    <th className="p-4">Submission Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-4">
                        <Link
                          to={`/scholarships/${app.scheme_id}`}
                          className="font-bold text-navy hover:text-aurora-purple block mb-0.5"
                        >
                          {app.scheme?.name || `Scheme #${app.scheme_id}`}
                        </Link>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">
                          {app.scheme?.code}
                        </span>
                      </td>

                      <td className="p-4">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateStatus(app.id, e.target.value as any)}
                          className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-1 focus:ring-aurora-purple"
                        >
                          {STAGES.map((s) => (
                            <option key={s.key} value={s.key}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-4 font-mono text-slate-600">
                        {app.reference_no || '—'}
                      </td>

                      <td className="p-4 font-bold text-navy font-display">
                        {app.scheme?.benefit_amount || '—'}
                      </td>

                      <td className="p-4 text-slate-500">
                        {app.submission_date || 'Not submitted yet'}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingApp(app)}
                            className="p-1.5 text-slate-400 hover:text-navy rounded-lg hover:bg-slate-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Add Tracked Application */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/40 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-slate-200">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-navy font-display">
                  Track New Application
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateApplication} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Select Scholarship Scheme *
                  </label>
                  <select
                    required
                    value={selectedSchemeId}
                    onChange={(e) => setSelectedSchemeId(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    <option value="">Choose a scheme...</option>
                    {allSchemes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Portal Application Ref / ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={refNo}
                    onChange={(e) => setRefNo(e.target.value)}
                    placeholder="e.g. NSP-2026-KA-98214"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Personal Tracker Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. College verification pending by Principal office..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-navy"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-aurora-purple text-white text-xs font-bold rounded-xl hover:bg-aurora-purple/90 shadow-sm transition"
                  >
                    Save Application
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Application */}
        {editingApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/40 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-slate-200">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-navy font-display">
                  Update Application Details
                </h3>
                <button
                  onClick={() => setEditingApp(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Current Stage
                  </label>
                  <select
                    value={editingApp.status}
                    onChange={(e) => setEditingApp({ ...editingApp, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Portal Application Ref Number
                  </label>
                  <input
                    type="text"
                    value={editingApp.reference_no || ''}
                    onChange={(e) => setEditingApp({ ...editingApp, reference_no: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Official Submission Date
                  </label>
                  <input
                    type="date"
                    value={editingApp.submission_date || ''}
                    onChange={(e) => setEditingApp({ ...editingApp, submission_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Notes
                  </label>
                  <textarea
                    rows={2}
                    value={editingApp.notes || ''}
                    onChange={(e) => setEditingApp({ ...editingApp, notes: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingApp(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-navy"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-aurora-purple text-white text-xs font-bold rounded-xl hover:bg-aurora-purple/90 shadow-sm transition"
                  >
                    Update Details
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationTrackerPage;
