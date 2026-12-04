import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Eye, FileText, FolderOpen } from 'lucide-react';
import api from '../../utils/api.js';
import DataTable from '../../components/common/DataTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import DocumentPreview from '../../components/common/DocumentPreview.jsx';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { divisionLabel } from '../../utils/display.js';

/** Delays invoking `fn` until `delay` ms have elapsed since the last call. */
function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debouncedValue;
}

export default function DocumentReview() {
  const [interns, setInterns] = useState([]);
  const [internPage, setInternPage] = useState(1);
  const [internTotal, setInternTotal] = useState(0);
  const [internSearch, setInternSearch] = useState('');
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [docs, setDocs] = useState([]);
  const [docPage, setDocPage] = useState(1);
  const [docTotal, setDocTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: 'accepted', admin_remarks: '' });
  const [saving, setSaving] = useState(false);

  // Only fire the API call once the user has stopped typing for 350ms
  const debouncedSearch = useDebounce(searchQuery, 350);
  const debouncedInternSearch = useDebounce(internSearch, 350);
  const selectedInternId = selectedIntern?.id;

  useEffect(() => {
    if (selectedInternId) return;
    const controller = new AbortController();
    const fetchInterns = async () => {
      setLoading(true);
      try {
        const res = await api.get('/interns', {
          params: { search: debouncedInternSearch || undefined, page: internPage, limit: 15, status: 'all' },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setInterns(res.data.interns || []);
        setInternTotal(res.data.total || 0);
      } catch {
        if (controller.signal.aborted) return;
        setInterns([]);
        setInternTotal(0);
        toast.error('Failed to load interns');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchInterns();
    return () => controller.abort();
  }, [selectedInternId, debouncedInternSearch, internPage]);

  const fetchDocs = useCallback(async (signal) => {
    if (!selectedInternId) return;
    setLoading(true);
    try {
      const params = {
        intern_id: selectedInternId,
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
        page: docPage,
        limit: 15,
      };
      const res = await api.get('/documents', { params, signal });
      if (signal?.aborted) return;
      setDocs(res.data.documents || []);
      setDocTotal(res.data.total || 0);
    } catch {
      if (signal?.aborted) return;
      setDocs([]);
      setDocTotal(0);
      toast.error('Failed to load documents');
    }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [selectedInternId, statusFilter, debouncedSearch, docPage]);

  useEffect(() => {
    const controller = new AbortController();
    fetchDocs(controller.signal);
    return () => controller.abort();
  }, [fetchDocs]);

  const openIntern = (intern) => {
    setSelectedIntern(intern);
    setDocs([]);
    setDocTotal(0);
    setDocPage(1);
    setStatusFilter('');
    setSearchQuery('');
    setLoading(true);
  };

  const handleReview = async (docId) => {
    setSaving(true);
    try {
      await api.patch(`/documents/${docId}/status`, reviewForm);
      toast.success(`Document marked as ${reviewForm.status}`);
      setPreviewDoc(null);
      if (docPage > 1) setDocPage(1);
      else fetchDocs();
    } catch { toast.error('Review failed'); }
    finally { setSaving(false); }
  };

  const formatSize = (bytes) => bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;

  const openReview = (doc) => {
    setPreviewDoc(doc);
    setReviewForm({
      status: doc.status === 'pending' ? 'accepted' : doc.status,
      admin_remarks: doc.admin_remarks || '',
    });
  };

  const internColumns = [
    {
      key: 'full_name', label: 'Intern',
      render: (name, intern) => (
        <div>
          <button className="font-medium text-sm text-pnp-700 hover:underline text-left rounded focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => openIntern(intern)}>
            {name}
          </button>
          <p className="text-xs text-gray-400">{intern.username}</p>
        </div>
      ),
    },
    { key: 'division_name', label: 'Division', render: value => divisionLabel(value) },
    { key: 'school', label: 'School', render: value => <span className="text-sm text-gray-500">{value || '—'}</span> },
    {
      key: 'id', label: 'Documents',
      render: (_, intern) => (
        <button className="btn btn-primary btn-sm" onClick={() => openIntern(intern)} aria-label={`View documents for ${intern.full_name}`}>
          <FolderOpen className="w-3.5 h-3.5" /> View Documents
        </button>
      ),
    },
  ];

  const columns = [
    {
      key: 'document_type', label: 'Document Type',
      render: (v, row) => (
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-gray-800">{v}</p>
            <p className="text-xs text-gray-400">{row.original_name}</p>
          </div>
        </div>
      )
    },
    {
      key: 'file_type', label: 'Type',
      render: (v, row) => (
        <div>
          <span className="badge badge-active uppercase">{v}</span>
          <p className="text-xs text-gray-400 mt-0.5">{formatSize(row.file_size)}</p>
        </div>
      )
    },
    {
      key: 'upload_date', label: 'Uploaded',
      render: v => <span className="text-xs text-gray-500">{format(new Date(v), 'MMM dd, yyyy')}</span>
    },
    {
      key: 'status', label: 'Status',
      render: v => <span className={`badge badge-${v}`}>{v}</span>
    },
    {
      key: 'id', label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-1">
          <button id={`review-doc-${row.id}`} className="btn btn-primary btn-sm" onClick={() => openReview(row)}>
            <Eye className="w-3.5 h-3.5" /> View & Review
          </button>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Document Review</h1>
        <p className="text-gray-500 text-sm">Select an intern to view and review their uploaded documents</p>
      </div>

      {selectedIntern && (
        <div className="space-y-3">
          <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedIntern(null); setLoading(true); }}>
            <ArrowLeft className="w-4 h-4" /> Back to Interns
          </button>
          <div className="card p-4">
            <h2 className="text-lg font-semibold text-gray-800">{selectedIntern.full_name}</h2>
            <p className="text-sm text-gray-500">{[selectedIntern.school, divisionLabel(selectedIntern.division_name)].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-2 justify-between">
        {selectedIntern ? <div className="flex flex-wrap gap-2">
          {['', 'pending', 'accepted', 'revision'].map(s => (
            <button
              key={s}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => { setStatusFilter(s); setDocPage(1); }}
              aria-pressed={statusFilter === s}
            >
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div> : <h2 className="text-base font-semibold text-gray-800 self-start md:self-center">Interns</h2>}
        <div className="relative md:max-w-xs w-full">
          <input
            type="text"
            className="form-input form-input-sm w-full"
            aria-label={selectedIntern ? 'Search documents' : 'Search interns'}
            placeholder={selectedIntern ? 'Search by document name or type…' : 'Search interns by name, school or division…'}
            value={selectedIntern ? searchQuery : internSearch}
            onChange={(e) => {
              if (selectedIntern) {
                setSearchQuery(e.target.value);
                setDocPage(1);
              } else {
                setInternSearch(e.target.value);
                setInternPage(1);
              }
            }}
          />
          {/* Subtle loading indicator while debounce is in-flight */}
          {(selectedIntern ? searchQuery !== debouncedSearch : internSearch !== debouncedInternSearch) && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>

      <div className="table-responsive">
        <DataTable
          columns={selectedIntern ? columns : internColumns}
          data={selectedIntern ? docs : interns}
          loading={loading}
          total={selectedIntern ? docTotal : internTotal}
          page={selectedIntern ? docPage : internPage}
          limit={15}
          onPageChange={selectedIntern ? setDocPage : setInternPage}
          onRowClick={selectedIntern ? undefined : openIntern}
          emptyMessage={selectedIntern ? (statusFilter || searchQuery ? 'No documents match your filters' : 'This intern has not uploaded any documents yet') : 'No interns found'}
        />
      </div>

      {/* Unified Document Preview & Review Modal */}
      {previewDoc && (
        <Modal
          isOpen={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
          title={`Review: ${previewDoc.document_type}`}
          size="lg"
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setPreviewDoc(null)}>Cancel</button>
              <button id="confirm-review-btn" className="btn btn-primary" onClick={() => handleReview(previewDoc.id)} disabled={saving}>
                {saving ? 'Saving...' : 'Save Review'}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <DocumentPreview document={previewDoc} isEmbedded={true} />
            </div>
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-xl p-3 text-sm">
                <p><strong>{previewDoc.full_name}</strong></p>
                <p className="text-gray-500">{previewDoc.original_name}</p>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input form-select" value={reviewForm.status} onChange={e => setReviewForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="accepted">Accept</option>
                  <option value="revision">Needs Revision</option>
                  <option value="pending">Reset to Pending</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Remarks</label>
                <textarea className="form-input" rows={5} value={reviewForm.admin_remarks} onChange={e => setReviewForm(f => ({ ...f, admin_remarks: e.target.value }))} placeholder="Add feedback for the intern..." />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
