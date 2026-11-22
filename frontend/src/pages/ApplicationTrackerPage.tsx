import React, { useState, useEffect, useMemo } from 'react';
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
  ChevronRight,
  Search,
  Building2,
  DollarSign,
  CheckSquare,
  Square,
  Bell,
  Upload,
  History,
  Eye,
  HelpCircle,
  Send,
  RefreshCw,
  SlidersHorizontal,
  Check,
  ShieldCheck,
  Award,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';
import { api } from '../services/api';
import {
  ScholarshipApplication,
  Scholarship,
  ApplicationStage,
  ApplicationChecklistItem,
  ApplicationTaskItem,
  ApplicationReminderItem
} from '../types';
import { useAuth } from '../context/AuthContext';

// Define the 12 Canonical Stages
export const STAGES_CONFIG: Record<
  ApplicationStage,
  { label: string; group: 'pre' | 'review' | 'outcome'; badge: string; border: string; bg: string; dot: string }
> = {
  interested: {
    label: 'Interested',
    group: 'pre',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    border: 'border-slate-300',
    bg: 'bg-slate-50/50',
    dot: 'bg-slate-400'
  },
  preparing: {
    label: 'Preparing Documents',
    group: 'pre',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    border: 'border-indigo-400',
    bg: 'bg-indigo-50/40',
    dot: 'bg-indigo-500'
  },
  ready_to_apply: {
    label: 'Ready to Apply',
    group: 'pre',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    border: 'border-sky-400',
    bg: 'bg-sky-50/40',
    dot: 'bg-sky-500'
  },
  submitted: {
    label: 'Submitted on Portal',
    group: 'review',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    border: 'border-blue-400',
    bg: 'bg-blue-50/40',
    dot: 'bg-blue-500'
  },
  under_review: {
    label: 'Under Review / Verification',
    group: 'review',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    border: 'border-amber-400',
    bg: 'bg-amber-50/40',
    dot: 'bg-amber-500'
  },
  additional_info_required: {
    label: 'Action Required / Defective',
    group: 'review',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    border: 'border-orange-400',
    bg: 'bg-orange-50/40',
    dot: 'bg-orange-500'
  },
  interview: {
    label: 'Interview / Assessment',
    group: 'review',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    border: 'border-purple-400',
    bg: 'bg-purple-50/40',
    dot: 'bg-purple-500'
  },
  approved: {
    label: 'Approved / Sanctioned',
    group: 'outcome',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    border: 'border-emerald-400',
    bg: 'bg-emerald-50/40',
    dot: 'bg-emerald-500'
  },
  disbursed: {
    label: 'Disbursed (DBT Received)',
    group: 'outcome',
    badge: 'bg-teal-50 text-teal-800 border-teal-200',
    border: 'border-teal-400',
    bg: 'bg-teal-50/40',
    dot: 'bg-teal-600'
  },
  waitlisted: {
    label: 'Waitlisted',
    group: 'outcome',
    badge: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    border: 'border-yellow-400',
    bg: 'bg-yellow-50/40',
    dot: 'bg-yellow-500'
  },
  rejected: {
    label: 'Rejected',
    group: 'outcome',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    border: 'border-rose-400',
    bg: 'bg-rose-50/40',
    dot: 'bg-rose-500'
  },
  withdrawn: {
    label: 'Withdrawn',
    group: 'outcome',
    badge: 'bg-gray-100 text-gray-700 border-gray-200',
    border: 'border-gray-400',
    bg: 'bg-gray-50/40',
    dot: 'bg-gray-400'
  }
};

interface ApplicationStats {
  total_applications: number;
  in_progress: number;
  submitted: number;
  approved: number;
  rejected: number;
  disbursed: number;
  awaiting_decision: number;
  total_funding_approved: number;
  total_funding_disbursed: number;
  upcoming_deadlines: number;
  stage_counts: Record<string, number>;
}

export const ApplicationTrackerPage: React.FC = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<ScholarshipApplication[]>([]);
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [allSchemes, setAllSchemes] = useState<Scholarship[]>([]);
  const [vaultDocuments, setVaultDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'kanban' | 'list' | 'calendar'>('kanban');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('all');
  const [academicYearFilter, setAcademicYearFilter] = useState<string>('all');
  const [activeGroupTab, setActiveGroupTab] = useState<'all' | 'pre' | 'review' | 'outcome'>('all');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeWorkspaceApp, setActiveWorkspaceApp] = useState<ScholarshipApplication | null>(null);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'overview' | 'timeline' | 'checklist' | 'tasks' | 'reminders'>('overview');

  // Add Application Form State
  const [addMode, setAddMode] = useState<'verified' | 'manual'>('verified');
  const [selectedSchemeId, setSelectedSchemeId] = useState<number | ''>('');
  const [customName, setCustomName] = useState('');
  const [customProvider, setCustomProvider] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customAcademicYear, setCustomAcademicYear] = useState('AY 2025-26');
  const [initialStatus, setInitialStatus] = useState<ApplicationStage>('interested');
  const [initialRefNo, setInitialRefNo] = useState('');
  const [initialDeadline, setInitialDeadline] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Status Change State in Workspace
  const [newStatusChoice, setNewStatusChoice] = useState<ApplicationStage>('interested');
  const [statusChangeNote, setStatusChangeNote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // New Task State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');

  // Report Issue Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportSchemeId, setReportSchemeId] = useState<number | null>(null);
  const [reportType, setReportType] = useState('broken_link');
  const [reportDetails, setReportDetails] = useState('');
  const [isSendingReport, setIsSendingReport] = useState(false);
  const [reportSuccessMsg, setReportSuccessMsg] = useState<string | null>(null);

  // Load Data
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Applications List
      const appRes = await api.get<{ success: boolean; data: ScholarshipApplication[] }>('/api/v1/applications');
      if (appRes && appRes.data) {
        setApplications(appRes.data);
      } else if (Array.isArray(appRes)) {
        setApplications(appRes);
      }

      // 2. Computed Stats
      try {
        const statsRes = await api.get<{ success: boolean; data: ApplicationStats }>('/api/v1/applications/stats');
        if (statsRes && statsRes.data) {
          setStats(statsRes.data);
        }
      } catch (err) {
        console.warn('Failed to load stats', err);
      }

      // 3. Verified Schemes for dropdown
      try {
        const schemesRes = await api.get<{ items: Scholarship[]; total: number }>('/api/v1/schemes/?limit=100');
        if (schemesRes && schemesRes.items) {
          setAllSchemes(schemesRes.items);
        }
      } catch (err) {
        console.warn('Failed to load schemes catalog', err);
      }

      // 4. Vault Documents for checklist linking
      try {
        const vaultRes = await api.get<any[]>('/api/v1/vault/documents');
        if (Array.isArray(vaultRes)) {
          setVaultDocuments(vaultRes);
        }
      } catch (err) {
        console.warn('Failed to load vault documents', err);
      }
    } catch (err) {
      console.error('Failed to load application tracker data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered Applications
  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      // Search query
      const matchesSearch =
        searchQuery === '' ||
        app.display_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.display_provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (app.reference_no && app.reference_no.toLowerCase().includes(searchQuery.toLowerCase()));

      // Stage filter
      const matchesStage = selectedStageFilter === 'all' || app.status === selectedStageFilter;

      // Academic Year filter
      const matchesAY = academicYearFilter === 'all' || app.academic_year === academicYearFilter;

      // Group tab
      const matchesGroup =
        activeGroupTab === 'all' || STAGES_CONFIG[app.status]?.group === activeGroupTab;

      return matchesSearch && matchesStage && matchesAY && matchesGroup;
    });
  }, [applications, searchQuery, selectedStageFilter, academicYearFilter, activeGroupTab]);

  // Handle Add Application
  const handleAddApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setIsSubmittingNew(true);

    try {
      const payload: any = {
        academic_year: customAcademicYear,
        status: initialStatus,
        reference_no: initialRefNo.trim() || undefined,
        deadline: initialDeadline.trim() || undefined,
        notes: initialNotes.trim() || undefined,
      };

      if (addMode === 'verified') {
        if (!selectedSchemeId) {
          setAddError('Please select a verified scholarship from the catalog');
          setIsSubmittingNew(false);
          return;
        }
        payload.scheme_id = Number(selectedSchemeId);
        payload.is_manual = false;
      } else {
        if (!customName.trim()) {
          setAddError('Scholarship name is required for manual tracking');
          setIsSubmittingNew(false);
          return;
        }
        payload.is_manual = true;
        payload.custom_scholarship_name = customName.trim();
        payload.custom_provider = customProvider.trim() || 'Direct / Foundation';
        payload.custom_official_url = customUrl.trim() || undefined;
        payload.custom_amount = customAmount.trim() || 'Unspecified';
      }

      const res = await api.post<{ success: boolean; data: ScholarshipApplication; message?: string }>(
        '/api/v1/applications',
        payload
      );

      if (res && res.data) {
        setIsAddModalOpen(false);
        // Reset fields
        setSelectedSchemeId('');
        setCustomName('');
        setCustomProvider('');
        setCustomUrl('');
        setCustomAmount('');
        setInitialRefNo('');
        setInitialDeadline('');
        setInitialNotes('');
        await fetchData();
        // Automatically open the detail workspace for the newly added application
        setActiveWorkspaceApp(res.data);
      }
    } catch (err: any) {
      setAddError(err.message || 'Failed to add application');
    } finally {
      setIsSubmittingNew(false);
    }
  };

  // Open Workspace
  const handleOpenWorkspace = (app: ScholarshipApplication) => {
    setActiveWorkspaceApp(app);
    setNewStatusChoice(app.status);
    setStatusChangeNote('');
    setActiveWorkspaceTab('overview');
  };

  // Update Status
  const handleUpdateStatus = async () => {
    if (!activeWorkspaceApp) return;
    setIsUpdatingStatus(true);
    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        {
          status: newStatusChoice,
          status_change_note: statusChangeNote.trim() || undefined
        }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setStatusChangeNote('');
        await fetchData();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Toggle Checklist Item
  const handleToggleChecklist = async (itemId: number) => {
    if (!activeWorkspaceApp) return;
    const updatedChecklist = activeWorkspaceApp.checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );

    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        { checklist_json: JSON.stringify(updatedChecklist) }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setApplications((prev) => prev.map((a) => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update checklist');
    }
  };

  // Link Vault Document to Checklist Item
  const handleLinkVaultDoc = async (itemId: number, docId: number | null) => {
    if (!activeWorkspaceApp) return;
    const updatedChecklist = activeWorkspaceApp.checklist.map((item) =>
      item.id === itemId ? { ...item, linked_vault_id: docId, completed: docId ? true : item.completed } : item
    );

    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        { checklist_json: JSON.stringify(updatedChecklist) }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setApplications((prev) => prev.map((a) => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to link document');
    }
  };

  // Add Task
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspaceApp || !newTaskTitle.trim()) return;

    const newTask: ApplicationTaskItem = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      due_date: newTaskDue.trim() || undefined,
      completed: false
    };

    const updatedTasks = [...(activeWorkspaceApp.tasks || []), newTask];

    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        { tasks_json: JSON.stringify(updatedTasks) }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setNewTaskTitle('');
        setNewTaskDue('');
        setApplications((prev) => prev.map((a) => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to add task');
    }
  };

  // Toggle Task Completion
  const handleToggleTask = async (taskId: number) => {
    if (!activeWorkspaceApp) return;
    const updatedTasks = activeWorkspaceApp.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );

    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        { tasks_json: JSON.stringify(updatedTasks) }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setApplications((prev) => prev.map((a) => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update task');
    }
  };

  // Delete Task
  const handleDeleteTask = async (taskId: number) => {
    if (!activeWorkspaceApp) return;
    const updatedTasks = activeWorkspaceApp.tasks.filter((t) => t.id !== taskId);

    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        { tasks_json: JSON.stringify(updatedTasks) }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setApplications((prev) => prev.map((a) => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete task');
    }
  };

  // Toggle Reminder
  const handleToggleReminder = async (remId: number) => {
    if (!activeWorkspaceApp) return;
    const updatedReminders = activeWorkspaceApp.reminders.map((r) =>
      r.id === remId ? { ...r, enabled: !r.enabled } : r
    );

    try {
      const res = await api.patch<{ success: boolean; data: ScholarshipApplication }>(
        `/api/v1/applications/${activeWorkspaceApp.id}`,
        { reminders_json: JSON.stringify(updatedReminders) }
      );
      if (res && res.data) {
        setActiveWorkspaceApp(res.data);
        setApplications((prev) => prev.map((a) => (a.id === res.data.id ? res.data : a)));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update reminders');
    }
  };

  // Delete Application
  const handleDeleteApplication = async (appId: number) => {
    if (!window.confirm('Are you sure you want to remove this application from your tracking workspace?')) {
      return;
    }
    try {
      await api.delete(`/api/v1/applications/${appId}`);
      setActiveWorkspaceApp(null);
      await fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete application');
    }
  };

  // Submit Issue Report
  const handleSubmitIssueReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    setIsSendingReport(true);
    setReportSuccessMsg(null);
    try {
      const res = await api.post<{ success: boolean; message: string }>('/api/v1/applications/report-issue', {
        scheme_id: reportSchemeId || undefined,
        report_type: reportType,
        details: reportDetails.trim()
      });
      setReportSuccessMsg(res.message || 'Discrepancy reported successfully.');
      setTimeout(() => {
        setIsReportModalOpen(false);
        setReportDetails('');
        setReportSuccessMsg(null);
      }, 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to report discrepancy');
    } finally {
      setIsSendingReport(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* 1. Header Hero Banner with 3D Roadmap Visual */}
      <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#3a5294] text-white p-6 sm:p-8 mb-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#65CFC3]" />
            <span className="text-[#65CFC3]">Application Tracker 2.0 • 12-Stage Lifecycle</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight mb-1">
            Scholarship Application Management System
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl">
            Track multi-stage government DBT and private scholarship applications with document requirement checklists and audit-verified timelines.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-[#65CFC3] hover:bg-[#8bf4e8] text-[#145A53] font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Track New Application</span>
            </button>
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
              <span>Report Discrepancy</span>
            </button>
          </div>
        </div>

        <div className="relative z-10 shrink-0 w-40 h-28 rounded-2xl overflow-hidden ring-2 ring-white/30 shadow-2xl hidden md:block group">
          <img
            src="/images/generated/application_tracker_roadmap.jpg"
            alt="Application Roadmap 3D"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        </div>
      </div>

      {/* 2. Real-Time Computed Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Tracked</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-[#263B73]">{stats?.total_applications ?? applications.length}</span>
            <Layers className="w-4 h-4 text-[#8798F7]" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">In Progress</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-indigo-600">{stats?.in_progress ?? 0}</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Submitted / Review</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-blue-600">{stats?.awaiting_decision ?? 0}</span>
            <FileText className="w-4 h-4 text-blue-400" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Approved / Awarded</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-emerald-600">{stats?.approved ?? 0}</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Funding Secured</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-lg font-black text-emerald-700 truncate">
              ₹{(stats?.total_funding_approved || stats?.total_funding_disbursed || 0).toLocaleString('en-IN')}
            </span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Upcoming Deadlines</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-amber-600">{stats?.upcoming_deadlines ?? 0}</span>
            <Calendar className="w-4 h-4 text-amber-500" />
          </div>
        </div>
      </div>

      {/* 3. Controls & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Left: Search & Stage Bucket Tabs */}
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search scheme, provider, ack no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#8798F7]"
            />
          </div>

          {/* Group Filter Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveGroupTab('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                activeGroupTab === 'all' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Stages
            </button>
            <button
              onClick={() => setActiveGroupTab('pre')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                activeGroupTab === 'pre' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pre-Apply
            </button>
            <button
              onClick={() => setActiveGroupTab('review')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                activeGroupTab === 'review' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              In Review
            </button>
            <button
              onClick={() => setActiveGroupTab('outcome')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                activeGroupTab === 'outcome' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Outcomes
            </button>
          </div>

          {/* Academic Year Filter */}
          <select
            value={academicYearFilter}
            onChange={(e) => setAcademicYearFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none"
          >
            <option value="all">All Academic Years</option>
            <option value="AY 2025-26">AY 2025-26</option>
            <option value="AY 2026-27">AY 2026-27</option>
            <option value="AY 2024-25">AY 2024-25</option>
          </select>
        </div>

        {/* Right: View Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-end md:self-auto">
          <button
            onClick={() => setViewMode('kanban')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
              viewMode === 'kanban' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Kanban</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
              viewMode === 'list' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>List Table</span>
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
              viewMode === 'calendar' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Deadlines</span>
          </button>
        </div>
      </div>

      {/* 4. Main Views Display */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-200 shadow-sm">
          <div className="w-8 h-8 border-3 border-[#263B73]/20 border-t-[#263B73] rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-semibold text-slate-600">Loading your live application workspace...</p>
        </div>
      ) : filteredApps.length === 0 && applications.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-200 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto mb-4 text-[#8798F7]">
            <Layers className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-[#263B73]">No tracked applications yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Track your verified government schemes or manual private grants to monitor document checklists, deadlines, and multi-stage status changes.
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-[#263B73] hover:bg-[#1b2b54] text-white text-xs font-bold inline-flex items-center gap-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Track Your First Scholarship</span>
          </button>
        </div>
      ) : viewMode === 'kanban' ? (
        /* ================= KANBAN BOARD VIEW ================= */
        <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-thin">
          {Object.entries(STAGES_CONFIG)
            .filter(([stageKey, cfg]) => activeGroupTab === 'all' || cfg.group === activeGroupTab)
            .map(([stageKey, cfg]) => {
              const columnApps = filteredApps.filter((a) => a.status === stageKey);

              return (
                <div
                  key={stageKey}
                  className="w-80 min-w-[300px] flex-shrink-0 bg-slate-50/80 rounded-2xl border border-slate-200/90 flex flex-col max-h-[750px]"
                >
                  {/* Column Header */}
                  <div className="p-3 border-b border-slate-200/80 bg-white/60 rounded-t-2xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`}></span>
                      <h4 className="text-xs font-extrabold text-slate-800 truncate">{cfg.label}</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                      {columnApps.length}
                    </span>
                  </div>

                  {/* Cards List */}
                  <div className="p-3 space-y-3 overflow-y-auto flex-1">
                    {columnApps.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-xs italic">
                        No applications in this stage
                      </div>
                    ) : (
                      columnApps.map((app) => (
                        <div
                          key={app.id}
                          onClick={() => handleOpenWorkspace(app)}
                          className="p-3.5 bg-white rounded-xl border border-slate-200/90 hover:border-[#8798F7] hover:shadow-md transition cursor-pointer space-y-2 group"
                        >
                          {/* Card Top: Provider + Academic Year */}
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-slate-400 truncate max-w-[170px]">
                              {app.display_provider}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                              {app.academic_year}
                            </span>
                          </div>

                          {/* Card Title */}
                          <h5 className="text-xs font-extrabold text-[#263B73] line-clamp-2 group-hover:text-indigo-600 transition">
                            {app.display_name}
                          </h5>

                          {/* Benefit & Verification */}
                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                            <span className="font-bold text-emerald-700">{app.display_amount}</span>
                            {app.is_manual ? (
                              <span className="text-[10px] text-amber-600 font-medium">Manual Entry</span>
                            ) : (
                              <span className="text-[10px] text-teal-600 font-bold flex items-center gap-0.5">
                                <ShieldCheck className="w-3 h-3" /> Verified
                              </span>
                            )}
                          </div>

                          {/* Progress Indicators: Checklist & Deadlines */}
                          <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <CheckSquare className="w-3 h-3 text-slate-400" />
                              {app.checklist?.filter((c) => c.completed).length || 0}/{app.checklist?.length || 0} Docs
                            </span>
                            <span className="flex items-center gap-1 truncate max-w-[120px]">
                              <Clock className="w-3 h-3 text-amber-500" />
                              {app.deadline || 'No Deadline'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      ) : viewMode === 'list' ? (
        /* ================= LIST TABLE VIEW ================= */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Scholarship / Scheme</th>
                  <th className="py-3 px-4">Status & Lifecycle Stage</th>
                  <th className="py-3 px-4">Academic Year</th>
                  <th className="py-3 px-4">Benefit Amount</th>
                  <th className="py-3 px-4">Checklist Progress</th>
                  <th className="py-3 px-4">Deadline</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.map((app) => {
                  const stageInfo = STAGES_CONFIG[app.status] || STAGES_CONFIG.interested;
                  const docsDone = app.checklist?.filter((c) => c.completed).length || 0;
                  const docsTotal = app.checklist?.length || 0;

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition group">
                      <td className="py-3 px-4">
                        <div className="font-extrabold text-[#263B73]">{app.display_name}</div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span>{app.display_provider}</span>
                          {app.reference_no && (
                            <span className="font-mono text-slate-500 bg-slate-100 px-1 rounded">
                              Ref: {app.reference_no}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${stageInfo.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${stageInfo.dot}`}></span>
                          {stageInfo.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-600">{app.academic_year}</td>
                      <td className="py-3 px-4 font-extrabold text-emerald-700">{app.display_amount}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full"
                              style={{ width: `${docsTotal > 0 ? (docsDone / docsTotal) * 100 : 0}%` }}
                            ></div>
                          </div>
                          <span className="text-[11px] font-bold text-slate-600">
                            {docsDone}/{docsTotal}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{app.deadline || 'Open'}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenWorkspace(app)}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-xs flex items-center gap-1 transition"
                          >
                            <span>Workspace</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ================= CALENDAR / DEADLINES VIEW ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredApps.map((app) => {
            const stageInfo = STAGES_CONFIG[app.status] || STAGES_CONFIG.interested;
            return (
              <div
                key={app.id}
                onClick={() => handleOpenWorkspace(app)}
                className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-[#8798F7] transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {app.deadline || 'No Official Deadline Set'}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${stageInfo.badge}`}>
                      {stageInfo.label}
                    </span>
                  </div>
                  <h4 className="text-xs font-extrabold text-[#263B73] line-clamp-2">{app.display_name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">{app.display_provider}</p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-700">{app.display_amount}</span>
                  <span className="text-[11px] text-indigo-600 font-bold flex items-center gap-1">
                    Manage <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= 5. TRACK NEW APPLICATION MODAL ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-[#263B73]">Track New Scholarship</h3>
                <p className="text-xs text-slate-500">Add to your active application management board.</p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl mb-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAddMode('verified')}
                className={`py-2 rounded-lg transition ${
                  addMode === 'verified' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Verified Scheme (Catalog)
              </button>
              <button
                type="button"
                onClick={() => setAddMode('manual')}
                className={`py-2 rounded-lg transition ${
                  addMode === 'manual' ? 'bg-white text-[#263B73] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Manual / External Grant
              </button>
            </div>

            {addError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddApplication} className="space-y-3.5 text-xs">
              {addMode === 'verified' ? (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Select Verified Scheme from Catalog *
                  </label>
                  <select
                    value={selectedSchemeId}
                    onChange={(e) => setSelectedSchemeId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:ring-1 focus:ring-[#8798F7] focus:outline-none"
                    required
                  >
                    <option value="">-- Choose a scholarship scheme ({allSchemes.length} available) --</option>
                    {allSchemes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.ministry || 'Govt'})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Scholarship / Grant Title *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Tata Trust Medical Scholarship"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Provider / Foundation</label>
                      <input
                        type="text"
                        placeholder="e.g. Tata Trusts"
                        value={customProvider}
                        onChange={(e) => setCustomProvider(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Grant Amount</label>
                      <input
                        type="text"
                        placeholder="e.g. ₹50,000 / year"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Official Application URL</label>
                    <input
                      type="url"
                      placeholder="https://provider.org/apply"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Academic Year</label>
                  <select
                    value={customAcademicYear}
                    onChange={(e) => setCustomAcademicYear(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                  >
                    <option value="AY 2025-26">AY 2025-26</option>
                    <option value="AY 2026-27">AY 2026-27</option>
                    <option value="AY 2024-25">AY 2024-25</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Current Lifecycle Stage</label>
                  <select
                    value={initialStatus}
                    onChange={(e) => setInitialStatus(e.target.value as ApplicationStage)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                  >
                    {Object.entries(STAGES_CONFIG).map(([key, cfg]) => (
                      <option key={key} value={key}>
                        {cfg.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Application Ack / Ref No.</label>
                  <input
                    type="text"
                    placeholder="e.g. NSP-2025-889911"
                    value={initialRefNo}
                    onChange={(e) => setInitialRefNo(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Application Deadline</label>
                  <input
                    type="text"
                    placeholder="e.g. 31 Dec 2025"
                    value={initialDeadline}
                    onChange={(e) => setInitialDeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Personal Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Bonafide certificate needed from administrative block"
                  value={initialNotes}
                  onChange={(e) => setInitialNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNew}
                  className="px-5 py-2 bg-[#263B73] hover:bg-[#1a2b54] text-white rounded-xl font-bold transition flex items-center gap-1.5 shadow-md disabled:opacity-50"
                >
                  {isSubmittingNew ? 'Tracking...' : 'Add to Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= 6. APPLICATION WORKSPACE DRAWER / MODAL ================= */}
      {activeWorkspaceApp && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col">
            {/* Workspace Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${STAGES_CONFIG[activeWorkspaceApp.status]?.badge}`}>
                    {STAGES_CONFIG[activeWorkspaceApp.status]?.label}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {activeWorkspaceApp.academic_year}
                  </span>
                  {activeWorkspaceApp.reference_no && (
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      Ack: {activeWorkspaceApp.reference_no}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-extrabold text-[#263B73]">
                  {activeWorkspaceApp.display_name}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{activeWorkspaceApp.display_provider}</span>
                  <span>•</span>
                  <span className="font-bold text-emerald-700">{activeWorkspaceApp.display_amount}</span>
                  {activeWorkspaceApp.display_url && (
                    <>
                      <span>•</span>
                      <a
                        href={activeWorkspaceApp.display_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-600 hover:underline inline-flex items-center gap-0.5 font-bold"
                      >
                        Official Portal <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  )}
                </div>
              </div>

              <button
                onClick={() => setActiveWorkspaceApp(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs inside Workspace */}
            <div className="flex items-center gap-2 border-b border-slate-100 py-2.5 text-xs font-bold overflow-x-auto">
              <button
                onClick={() => setActiveWorkspaceTab('overview')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  activeWorkspaceTab === 'overview'
                    ? 'bg-[#263B73] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Status & Stage</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab('timeline')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  activeWorkspaceTab === 'timeline'
                    ? 'bg-[#263B73] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Timeline ({activeWorkspaceApp.timeline?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab('checklist')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  activeWorkspaceTab === 'checklist'
                    ? 'bg-[#263B73] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  Checklist ({activeWorkspaceApp.checklist?.filter((c) => c.completed).length || 0}/
                  {activeWorkspaceApp.checklist?.length || 0})
                </span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab('tasks')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  activeWorkspaceTab === 'tasks'
                    ? 'bg-[#263B73] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Tasks ({activeWorkspaceApp.tasks?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab('reminders')}
                className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                  activeWorkspaceTab === 'reminders'
                    ? 'bg-[#263B73] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Reminders</span>
              </button>
            </div>

            {/* Workspace Content Body */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {activeWorkspaceTab === 'overview' && (
                <div className="space-y-4 text-xs">
                  {/* Status Changer Box */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <h4 className="font-extrabold text-[#263B73] text-sm">Update Application Stage</h4>
                    <p className="text-slate-500 text-[11px]">
                      Move this application through its 12-stage lifecycle. Each transition is recorded with timestamp and reason in your audit timeline.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">New Stage</label>
                        <select
                          value={newStatusChoice}
                          onChange={(e) => setNewStatusChoice(e.target.value as ApplicationStage)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none"
                        >
                          {Object.entries(STAGES_CONFIG).map(([key, cfg]) => (
                            <option key={key} value={key}>
                              {cfg.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Transition Note (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. Uploaded bonafide certificate on state portal"
                          value={statusChangeNote}
                          onChange={(e) => setStatusChangeNote(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] text-slate-400">
                        Current: <strong className="text-slate-700">{STAGES_CONFIG[activeWorkspaceApp.status]?.label}</strong>
                      </span>
                      <button
                        onClick={handleUpdateStatus}
                        disabled={isUpdatingStatus || newStatusChoice === activeWorkspaceApp.status}
                        className="px-4 py-2 bg-[#263B73] hover:bg-[#192a54] text-white rounded-xl font-bold transition flex items-center gap-1.5 shadow-sm disabled:opacity-40"
                      >
                        {isUpdatingStatus ? 'Saving...' : 'Confirm Stage Transition'}
                      </button>
                    </div>
                  </div>

                  {/* Summary Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Official Deadline</span>
                      <p className="font-extrabold text-[#263B73] mt-0.5">{activeWorkspaceApp.deadline || 'Open'}</p>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Submission Date</span>
                      <p className="font-extrabold text-slate-700 mt-0.5">
                        {activeWorkspaceApp.submission_date || 'Not yet submitted'}
                      </p>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Scholarship Value</span>
                      <p className="font-extrabold text-emerald-700 mt-0.5">{activeWorkspaceApp.display_amount}</p>
                    </div>
                  </div>

                  {/* Notes */}
                  {activeWorkspaceApp.notes && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Notes</span>
                      <p className="text-slate-700 mt-0.5">{activeWorkspaceApp.notes}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TIMELINE TAB */}
              {activeWorkspaceTab === 'timeline' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-[#263B73]">Application Activity Timeline</h4>
                    <span className="text-[11px] text-slate-400">Chronological history with audit proof</span>
                  </div>

                  {(!activeWorkspaceApp.timeline || activeWorkspaceApp.timeline.length === 0) ? (
                    <p className="text-slate-400 italic py-6 text-center">No timeline events recorded yet.</p>
                  ) : (
                    <div className="relative pl-6 space-y-4 border-l-2 border-indigo-100 ml-2">
                      {activeWorkspaceApp.timeline.map((event, idx) => (
                        <div key={idx} className="relative group">
                          {/* Dot */}
                          <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-indigo-600"></div>

                          <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200">
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="font-bold text-[#263B73]">
                                {event.from_status ? (
                                  <>
                                    {event.from_status.replace('_', ' ').toUpperCase()} →{' '}
                                    <span className="text-indigo-600">
                                      {event.to_status.replace('_', ' ').toUpperCase()}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-indigo-600">
                                    INITIALIZED ({event.to_status.replace('_', ' ').toUpperCase()})
                                  </span>
                                )}
                              </span>
                              <span className="text-slate-400">
                                {new Date(event.timestamp).toLocaleString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            <p className="text-slate-600">{event.note}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CHECKLIST TAB */}
              {activeWorkspaceTab === 'checklist' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-[#263B73]">Document Preparation Checklist</h4>
                      <p className="text-slate-400 text-[11px]">
                        Mark documents ready or directly link verified documents from your encrypted Vault.
                      </p>
                    </div>
                    <Link
                      to="/vault"
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-xs inline-flex items-center gap-1"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Open Vault</span>
                    </Link>
                  </div>

                  <div className="space-y-2">
                    {activeWorkspaceApp.checklist.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          item.completed
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleChecklist(item.id)}
                            className="text-slate-400 hover:text-emerald-600 transition"
                          >
                            {item.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>
                          <div>
                            <span className={`font-bold ${item.completed ? 'text-emerald-900 line-through' : 'text-slate-800'}`}>
                              {item.title}
                            </span>
                            {item.required && (
                              <span className="ml-2 text-[10px] text-rose-500 font-semibold">*Required</span>
                            )}
                          </div>
                        </div>

                        {/* Link to Vault Document Dropdown */}
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">Vault Link:</span>
                          <select
                            value={item.linked_vault_id || ''}
                            onChange={(e) =>
                              handleLinkVaultDoc(item.id, e.target.value ? Number(e.target.value) : null)
                            }
                            className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 text-[11px] font-medium"
                          >
                            <option value="">-- No Vault Link --</option>
                            {vaultDocuments.map((doc) => (
                              <option key={doc.id} value={doc.id}>
                                📄 {doc.doc_name} ({doc.original_filename})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TASKS TAB */}
              {activeWorkspaceTab === 'tasks' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-[#263B73]">Actionable Tasks</h4>
                      <p className="text-slate-400 text-[11px]">Custom action items to complete before applying.</p>
                    </div>
                  </div>

                  {/* Add Task Form */}
                  <form onSubmit={handleAddTask} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a new task (e.g. Attest marks card with College Principal)..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                    />
                    <input
                      type="date"
                      value={newTaskDue}
                      onChange={(e) => setNewTaskDue(e.target.value)}
                      className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-[11px]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 bg-[#263B73] hover:bg-[#1a2b54] text-white rounded-xl font-bold transition flex items-center gap-1 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </form>

                  {/* Tasks List */}
                  <div className="space-y-2">
                    {(!activeWorkspaceApp.tasks || activeWorkspaceApp.tasks.length === 0) ? (
                      <p className="text-slate-400 italic py-6 text-center">No custom tasks added yet.</p>
                    ) : (
                      activeWorkspaceApp.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task.id)}
                              className="text-slate-400 hover:text-indigo-600 transition"
                            >
                              {task.completed ? (
                                <CheckSquare className="w-4 h-4 text-indigo-600" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                            <span
                              className={`font-semibold ${
                                task.completed ? 'line-through text-slate-400' : 'text-slate-700'
                              }`}
                            >
                              {task.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            {task.due_date && (
                              <span className="text-[10px] text-amber-600 font-medium bg-amber-50 px-1.5 py-0.5 rounded">
                                Due: {task.due_date}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task.id)}
                              className="text-slate-300 hover:text-rose-500 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* REMINDERS TAB */}
              {activeWorkspaceTab === 'reminders' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <h4 className="font-extrabold text-[#263B73]">Notification & Deadline Reminders</h4>
                    <p className="text-slate-400 text-[11px]">
                      Configure notification countdowns so you never miss an official application deadline.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {activeWorkspaceApp.reminders?.map((rem) => (
                      <div
                        key={rem.id}
                        className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Bell className={`w-4 h-4 ${rem.enabled ? 'text-indigo-600' : 'text-slate-300'}`} />
                          <span className="font-bold text-slate-700">{rem.label}</span>
                        </div>

                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rem.enabled}
                            onChange={() => handleToggleReminder(rem.id)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#263B73]"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Workspace Footer Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                onClick={() => handleDeleteApplication(activeWorkspaceApp.id)}
                className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 rounded-xl font-bold transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Application</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceApp(null)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
              >
                Close Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= 7. REPORT DISCREPANCY MODAL (Section 19K) ================= */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-[#263B73] text-sm">Report Discrepancy</h3>
              </div>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-500 text-[11px] mb-3">
              Help maintain ScholarSetu AI's 100% verified, zero-fabrication database. Report broken links, incorrect deadlines, or conflicting criteria.
            </p>

            {reportSuccessMsg ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 font-bold text-center">
                ✓ {reportSuccessMsg}
              </div>
            ) : (
              <form onSubmit={handleSubmitIssueReport} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Issue Category</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none"
                  >
                    <option value="broken_link">Broken Official Portal Link (404/SSL)</option>
                    <option value="outdated_deadline">Outdated or Expired Deadline</option>
                    <option value="conflicting_info">Conflicting Eligibility Criteria</option>
                    <option value="wrong_amount">Inaccurate Financial Benefit Amount</option>
                    <option value="eligibility_dispute">Eligibility Evaluation Discrepancy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Related Scheme (Optional)
                  </label>
                  <select
                    value={reportSchemeId || ''}
                    onChange={(e) => setReportSchemeId(e.target.value ? Number(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                  >
                    <option value="">-- General / Not Scheme Specific --</option>
                    {allSchemes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Discrepancy Details *</label>
                  <textarea
                    rows={3}
                    placeholder="Describe what is broken or inaccurate with official evidence or link..."
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none"
                    required
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingReport}
                    className="px-4 py-1.5 bg-[#263B73] hover:bg-[#1a2b54] text-white rounded-xl font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSendingReport ? 'Submitting...' : 'Submit Report'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
