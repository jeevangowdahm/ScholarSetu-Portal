import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Upload,
  FileText,
  Download,
  Trash2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  FileCheck,
  Calendar,
  Sparkles,
  X,
  Copy,
  Check,
  Eye,
  Search,
  Filter,
  Edit2,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import { VaultDocument } from '../types';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'All Categories',
  'Aadhaar / National ID',
  'Income Certificate',
  'Caste / Community Certificate',
  'Academic Marksheet (10th/12th/UG)',
  'Domicile / Residence Certificate',
  'Bank Passbook / Cancelled Cheque',
  'College Fee Receipt',
  'Disability / Special Certificate',
  'Bonafide Student Certificate',
  'Other Official Document',
];

export const DocumentVaultPage: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  // Upload Form State
  const [file, setFile] = useState<File | null>(null);
  const [docName, setDocName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]); // default to Aadhaar
  const [expiryDate, setExpiryDate] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Preview Modal State
  const [previewDoc, setPreviewDoc] = useState<VaultDocument | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Rename/Edit Modal State
  const [editingDoc, setEditingDoc] = useState<VaultDocument | null>(null);
  const [editDocName, setEditDocName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editExpiry, setEditExpiry] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get<any>('/api/v1/vault/documents');
      const list = Array.isArray(res) ? res : (res?.data || res?.documents || []);
      setDocuments(list);
    } catch (err: any) {
      console.error('Failed to load documents', err);
      setLoadError(err.message || 'Failed to connect to Encrypted Document Vault');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadError('Please select a file to encrypt and store.');
      return;
    }

    setUploading(true);
    setUploadProgress(25);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('doc_name', docName.trim() || file.name);
      if (expiryDate) formData.append('expiry_date', expiryDate);

      setUploadProgress(60);
      await api.upload('/api/v1/vault/documents', formData);
      setUploadProgress(100);

      // Reset form
      setFile(null);
      setDocName('');
      setExpiryDate('');
      await fetchDocuments();
    } catch (err: any) {
      setUploadError(err.message || 'Failed to encrypt and store document.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = async (doc: VaultDocument) => {
    try {
      const blob = await api.download(`/api/v1/vault/documents/${doc.id}/download`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.original_filename || `document_${doc.id}`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        window.URL.revokeObjectURL(url);
      }, 5000);
    } catch (err: any) {
      console.error('Download error:', err);
      alert(err?.message || 'Decryption failed or unauthorized access.');
    }
  };

  const handleOpenPreview = async (doc: VaultDocument) => {
    setPreviewDoc(doc);
    setPreviewLoading(true);
    try {
      const blob = await api.download(`/api/v1/vault/documents/${doc.id}/preview`);
      const url = window.URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      alert('Unable to generate preview for this document.');
      setPreviewDoc(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleClosePreview = () => {
    if (previewUrl) {
      window.URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setPreviewDoc(null);
  };

  const handleOpenEdit = (doc: VaultDocument) => {
    setEditingDoc(doc);
    setEditDocName(doc.doc_name);
    setEditCategory(doc.category);
    setEditExpiry(doc.expiry_date || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;
    setUpdating(true);
    try {
      await api.put(`/api/v1/vault/documents/${editingDoc.id}`, {
        doc_name: editDocName,
        category: editCategory,
        expiry_date: editExpiry || null,
      });
      setEditingDoc(null);
      await fetchDocuments();
    } catch (err: any) {
      alert(err.message || 'Failed to update document metadata');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (docId: number) => {
    if (!window.confirm('Are you sure you want to permanently delete this encrypted document?')) return;

    try {
      await api.delete(`/api/v1/vault/documents/${docId}`);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
    } catch (err) {
      alert('Failed to delete document');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  // Filtered documents list
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.doc_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.original_filename.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All Categories' || doc.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Hero Banner with 3D Secure Vault Visual */}
        <div className="rounded-3xl bg-gradient-to-r from-[#172746] via-[#263B73] to-[#1c325c] text-white p-6 sm:p-8 mb-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-4 h-4 text-[#65CFC3]" />
              <span className="text-[#65CFC3]">Zero-Plaintext Encrypted Custody</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight mb-2">
              Cryptographic Document Vault
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed max-w-xl">
              Upload income certificates, marksheets, and identity proofs. Every file is encrypted with client-isolated AES-256-GCM and verified with SHA-256 cryptographic hashes.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200 mt-4">
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <Lock className="w-4 h-4" /> AES-256-GCM Authenticated Envelope
              </span>
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <FileCheck className="w-4 h-4" /> SHA-256 Bit-Level Integrity Check
              </span>
              <span className="flex items-center gap-1.5 text-[#65CFC3]">
                <Sparkles className="w-4 h-4" /> Instant Multi-Application Reuse
              </span>
            </div>
          </div>

          <div className="relative z-10 shrink-0 w-44 h-32 rounded-2xl overflow-hidden ring-2 ring-white/30 shadow-2xl hidden md:block group">
            <img
              src="/images/generated/document_vault_secure.jpg"
              alt="Secure Document Vault 3D Render"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
          </div>
        </div>

        {/* Global Error Banner */}
        {loadError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{loadError}</span>
            </div>
            <button
              onClick={fetchDocuments}
              className="px-3 py-1 bg-white text-rose-700 rounded-lg border border-rose-200 font-semibold hover:bg-rose-100 flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Upload Form (4 cols) */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 sticky top-24">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-5">
                <Upload className="w-4 h-4 text-aurora-purple" />
                <h2 className="text-sm font-bold text-navy uppercase tracking-wider">
                  Upload & Encrypt Document
                </h2>
              </div>

              {uploadError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <form onSubmit={handleUpload} className="space-y-4">
                {/* File picker */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Select File (PDF, PNG, JPG &lt; 10MB) *
                  </label>
                  <div className="relative border-2 border-dashed border-slate-300 hover:border-aurora-purple rounded-2xl p-4 text-center transition bg-slate-50/70">
                    <input
                      type="file"
                      required
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setFile(f);
                        if (f && !docName) setDocName(f.name.replace(/\.[^/.]+$/, ''));
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                    {file ? (
                      <div>
                        <span className="block text-xs font-bold text-navy truncate">{file.name}</span>
                        <span className="text-[10px] text-slate-400">{formatBytes(file.size)}</span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-xs font-semibold text-slate-600 block">Click or drag file here</span>
                        <span className="text-[10px] text-slate-400">Validated, scanned & encrypted</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Document Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="e.g. Caste Validity Certificate 2026"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    {CATEGORIES.slice(1).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Automatic alerts 30 days prior to certificate expiration.
                  </span>
                </div>

                {/* Upload Progress */}
                {uploading && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                      <span>Encrypting & Storing...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-aurora-purple transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="w-full mt-3 py-3 bg-aurora-purple hover:bg-aurora-purple/90 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Encrypting AES-256-GCM...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Encrypt & Save to Vault</span>
                    </>
                  )}
                </button>
              </form>

              {/* Security Details Card */}
              <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold text-navy mb-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Zero-Plaintext Guarantee</span>
                </div>
                Your raw file is encrypted in-memory before writing to isolated private storage. No unencrypted document is ever exposed on the filesystem or database.
              </div>
            </div>
          </div>

          {/* Right Column: Encrypted Document Catalog (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Search and Category Filter Toolbar */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search stored documents by title, file name or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="w-full sm:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Document Listing */}
            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl animate-pulse space-y-3 border border-slate-200">
                    <div className="h-5 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-8 bg-slate-100 rounded w-full"></div>
                  </div>
                ))}
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-200">
                <Lock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-navy mb-1">
                  {documents.length === 0 ? 'Your Document Vault is Empty' : 'No matching documents found'}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                  {documents.length === 0
                    ? 'Upload your Aadhaar, caste certificate, marksheet, or income proof on the left. All files are securely encrypted.'
                    : 'Try clearing your search query or switching category filter.'}
                </p>
                {searchQuery && (
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('All Categories'); }}
                    className="px-4 py-2 bg-slate-100 text-navy font-semibold text-xs rounded-xl hover:bg-slate-200"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:border-aurora-purple/40 hover:shadow-md transition space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 bg-aurora-purple/15 text-aurora-purple text-[10px] font-bold rounded-md">
                          {doc.category}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {doc.encryption_cipher || 'AES-256-GCM'}
                        </span>
                        {doc.is_quarantined && (
                          <span className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-md">
                            Quarantined
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 self-start sm:self-auto">
                        {/* Preview button */}
                        <button
                          onClick={() => handleOpenPreview(doc)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-aurora-cyan/20 hover:text-aurora-cyan-dark text-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-1"
                          title="Preview document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>

                        {/* Download button */}
                        <button
                          onClick={() => handleDownload(doc)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-aurora-purple hover:text-white text-navy text-xs font-semibold rounded-xl transition flex items-center gap-1"
                          title="Decrypt & Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>

                        {/* Edit metadata */}
                        <button
                          onClick={() => handleOpenEdit(doc)}
                          className="p-1.5 text-slate-400 hover:text-navy rounded-xl hover:bg-slate-100 transition"
                          title="Edit Document Info"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-100 transition"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-navy font-display">
                        {doc.doc_name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        File: {doc.original_filename} ({formatBytes(doc.file_size_bytes)}) • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>

                    {/* SHA-256 Checksum Bar */}
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-600">
                      <div className="flex items-center gap-1.5 overflow-hidden">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">SHA-256:</span>
                        <span className="truncate">{doc.sha256_hash}</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(doc.sha256_hash)}
                        className="text-slate-400 hover:text-navy ml-2 shrink-0 p-1"
                        title="Copy SHA-256 Hash"
                      >
                        {copiedHash === doc.sha256_hash ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {doc.expiry_date && (
                      <div className="text-[11px] font-medium text-amber-700 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Valid until: {doc.expiry_date}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal: Document Preview */}
        {previewDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-3xl w-full border border-slate-200 max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div>
                  <h3 className="text-base font-bold text-navy font-display">
                    {previewDoc.doc_name}
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">
                    {previewDoc.original_filename} ({previewDoc.mime_type})
                  </span>
                </div>
                <button
                  onClick={handleClosePreview}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-2 bg-slate-50 rounded-2xl flex items-center justify-center min-h-[300px]">
                {previewLoading ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-3 border-aurora-purple/30 border-t-aurora-purple rounded-full animate-spin"></div>
                    <span className="text-xs text-slate-500 font-medium">Decrypting file in-memory...</span>
                  </div>
                ) : previewUrl ? (
                  previewDoc.mime_type.startsWith('image/') ? (
                    <img src={previewUrl} alt={previewDoc.doc_name} className="max-w-full max-h-[70vh] object-contain rounded-xl" />
                  ) : previewDoc.mime_type === 'application/pdf' ? (
                    <iframe src={previewUrl} className="w-full h-[65vh] rounded-xl border border-slate-200" title={previewDoc.doc_name} />
                  ) : (
                    <div className="text-center p-6">
                      <FileText className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-600">Inline preview not supported for this file type.</p>
                      <button
                        onClick={() => handleDownload(previewDoc)}
                        className="mt-3 px-4 py-2 bg-aurora-purple text-white text-xs font-semibold rounded-xl"
                      >
                        Download Decrypted File
                      </button>
                    </div>
                  )
                ) : null}
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  onClick={() => handleDownload(previewDoc)}
                  className="px-4 py-2 bg-aurora-purple text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download File</span>
                </button>
                <button
                  onClick={handleClosePreview}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Edit Document Metadata */}
        {editingDoc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-md w-full border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-base font-bold text-navy font-display">
                  Edit Document Information
                </h3>
                <button onClick={() => setEditingDoc(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editDocName}
                    onChange={(e) => setEditDocName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  >
                    {CATEGORIES.slice(1).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={editExpiry}
                    onChange={(e) => setEditExpiry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-aurora-purple/40"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingDoc(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-navy"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-4 py-2 bg-aurora-purple text-white text-xs font-bold rounded-xl hover:bg-aurora-purple/90"
                  >
                    {updating ? 'Updating...' : 'Save Changes'}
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

export default DocumentVaultPage;
