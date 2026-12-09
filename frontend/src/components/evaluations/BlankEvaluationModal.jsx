import { useId, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Printer, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal.jsx';
import EvaluationSheet from './EvaluationSheet.jsx';
import { filterSelectableInterns } from '../../utils/evaluationTemplate.js';
import { divisionLabel } from '../../utils/display.js';
import { exportEvaluationElementToPdf, printEvaluationElement } from '../../utils/evaluationExport.js';

export default function BlankEvaluationModal({ isOpen, ...props }) {
  if (!isOpen) return null;
  return <BlankEvaluationDialogContent {...props} />;
}

function BlankEvaluationDialogContent({ onClose, interns = [], loadingInterns = false }) {
  const [includeInterns, setIncludeInterns] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [printing, setPrinting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const sheetRefs = useRef(new Map());
  const baseId = useId();

  const allSelectableInterns = useMemo(
    () => filterSelectableInterns(interns, ''),
    [interns],
  );
  const visibleInterns = useMemo(
    () => filterSelectableInterns(interns, search),
    [interns, search],
  );
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedInterns = useMemo(
    () => allSelectableInterns.filter(intern => selectedIdSet.has(intern.id)),
    [allSelectableInterns, selectedIdSet],
  );

  const setSheetRef = (key) => (node) => {
    if (node) sheetRefs.current.set(key, node);
    else sheetRefs.current.delete(key);
  };

  const toggleIntern = (internId) => {
    setSelectedIds(prev => (
      prev.includes(internId)
        ? prev.filter(id => id !== internId)
        : [...prev, internId]
    ));
  };

  const selectVisible = () => {
    setSelectedIds(prev => {
      const merged = new Set(prev);
      visibleInterns.forEach(intern => merged.add(intern.id));
      return Array.from(merged);
    });
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const getTargetSheets = () => {
    if (!includeInterns) {
      return [sheetRefs.current.get('blank')].filter(Boolean);
    }
    return selectedInterns
      .map(intern => sheetRefs.current.get(String(intern.id)))
      .filter(Boolean);
  };

  const getDocumentName = () => {
    if (!includeInterns) return 'OJT_Evaluation_Blank_Template';
    if (selectedInterns.length === 1) {
      return `OJT_Evaluation_Blank_${selectedInterns[0].full_name}`;
    }
    return `OJT_Evaluation_Blank_${selectedInterns.length}_Interns`;
  };

  const actionDisabled = printing || exporting || (includeInterns && selectedInterns.length === 0);

  const handlePrint = async () => {
    if (actionDisabled) return;
    setPrinting(true);
    try {
      await printEvaluationElement(getTargetSheets(), getDocumentName());
    } catch (error) {
      toast.error(error.message || 'Could not print blank evaluation form');
    } finally {
      setPrinting(false);
    }
  };

  const handleExport = async () => {
    if (actionDisabled) return;
    setExporting(true);
    try {
      await exportEvaluationElementToPdf(getTargetSheets(), getDocumentName());
      toast.success('Blank evaluation PDF downloaded');
    } catch (error) {
      console.error('Blank evaluation PDF export failed:', error);
      toast.error(error.message || 'Could not export blank evaluation PDF');
    } finally {
      setExporting(false);
    }
  };

  const previewIntern = includeInterns ? (selectedInterns[0] || null) : null;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Print / Export Blank Evaluation Form"
      size="full"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={printing || exporting}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={actionDisabled}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {printing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Printer className="h-4 w-4" aria-hidden="true" />}
            {printing ? 'Preparing...' : 'Print'}
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={actionDisabled}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
            {exporting ? 'Exporting...' : 'Export PDF'}
          </button>
        </>
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Options & Intern Selection */}
        <div className="lg:col-span-5 space-y-4">
          <fieldset className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
            <legend className="px-1 text-xs font-bold uppercase tracking-wide text-gray-700">
              Intern Names on Form
            </legend>
            <p id={`${baseId}-mode-hint`} className="text-xs text-gray-500">
              Choose whether to leave trainee details blank or pre-fill one blank evaluation form per selected intern.
            </p>

            <div className="space-y-2 pt-1">
              <div className="flex items-start gap-2.5 rounded-lg border border-gray-200 bg-white p-3">
                <input
                  id={`${baseId}-mode-blank`}
                  type="radio"
                  name={`${baseId}-template-mode`}
                  checked={!includeInterns}
                  onChange={() => setIncludeInterns(false)}
                  aria-describedby={`${baseId}-mode-hint`}
                  className="mt-0.5 h-4 w-4 accent-[#1d4ed8]"
                />
                <label htmlFor={`${baseId}-mode-blank`} className="flex-1 cursor-pointer text-sm">
                  <span className="block font-semibold text-gray-800">Blank form (no intern names)</span>
                  <span className="block text-xs text-gray-500">Prints 1 generic blank sheet for manual fill-in.</span>
                </label>
              </div>

              <div className="flex items-start gap-2.5 rounded-lg border border-gray-200 bg-white p-3">
                <input
                  id={`${baseId}-mode-selected`}
                  type="radio"
                  name={`${baseId}-template-mode`}
                  checked={includeInterns}
                  onChange={() => setIncludeInterns(true)}
                  aria-describedby={`${baseId}-mode-hint`}
                  className="mt-0.5 h-4 w-4 accent-[#1d4ed8]"
                />
                <label htmlFor={`${baseId}-mode-selected`} className="flex-1 cursor-pointer text-sm">
                  <span className="block font-semibold text-gray-800">Include selected interns</span>
                  <span className="block text-xs text-gray-500">
                    Generates 1 blank sheet per selected intern with their details pre-filled.
                  </span>
                </label>
              </div>
            </div>
          </fieldset>

          {includeInterns && (
            <fieldset className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
              <legend className="px-1 text-xs font-bold uppercase tracking-wide text-gray-700">
                Included Interns ({selectedInterns.length} selected)
              </legend>

              <search className="block">
                <label htmlFor={`${baseId}-intern-search`} className="form-label text-xs font-semibold text-gray-700">
                  Search interns
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input
                    id={`${baseId}-intern-search`}
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Filter by name, course, or division"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="form-input pl-9 text-sm"
                  />
                </div>
              </search>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-gray-500" role="status">
                  {visibleInterns.length} available{search.trim() ? ' matching search' : ''}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={selectVisible}
                    disabled={visibleInterns.length === 0}
                    className="font-semibold text-blue-700 hover:underline disabled:text-gray-400 disabled:no-underline"
                  >
                    Select all
                  </button>
                  <span className="text-gray-300" aria-hidden="true">|</span>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={selectedIds.length === 0}
                    className="font-semibold text-gray-600 hover:underline disabled:text-gray-400 disabled:no-underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 rounded-lg border border-gray-200">
                {loadingInterns && allSelectableInterns.length === 0 ? (
                  <p className="p-4 text-center text-xs text-gray-500">Loading interns...</p>
                ) : visibleInterns.length === 0 ? (
                  <p className="p-4 text-center text-xs text-gray-500">No interns match your filter.</p>
                ) : (
                  visibleInterns.map((intern) => {
                    const inputId = `${baseId}-intern-${intern.id}`;
                    const checked = selectedIdSet.has(intern.id);
                    return (
                      <div key={intern.id} className="flex items-start gap-2.5 p-2.5 hover:bg-gray-50">
                        <input
                          id={inputId}
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIntern(intern.id)}
                          className="mt-0.5 h-4 w-4 accent-[#1d4ed8]"
                        />
                        <label htmlFor={inputId} className="flex-1 cursor-pointer text-xs leading-snug">
                          <span className="block font-semibold text-gray-800">{intern.full_name}</span>
                          <span className="block text-[11px] text-gray-500">
                            {[intern.course, intern.division_name ? divisionLabel(intern.division_name) : null]
                              .filter(Boolean)
                              .join(' • ') || 'Intern'}
                          </span>
                        </label>
                      </div>
                    );
                  })
                )}
              </div>
            </fieldset>
          )}
        </div>

        {/* Live Template Preview */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
            <span className="font-bold uppercase tracking-wide text-gray-700">
              {!includeInterns
                ? 'Template Preview (Blank)'
                : previewIntern
                  ? `Previewing: ${previewIntern.full_name}`
                  : 'Template Preview'}
            </span>
            {includeInterns && selectedInterns.length > 1 && (
              <span className="text-blue-700 font-semibold">
                + {selectedInterns.length - 1} more (1 page per intern)
              </span>
            )}
          </div>

          {includeInterns && selectedInterns.length === 0 ? (
            <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-sm text-gray-500">
              Select at least one intern on the left to preview and print or export their blank evaluation sheets.
            </div>
          ) : (
            <div className="max-h-[65vh] overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-sm">
              <EvaluationSheet blank intern={previewIntern} />
            </div>
          )}
        </div>
      </div>

      {/* Offscreen sheets rendered at canonical layout for clean multi-page capture */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '760px',
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        {!includeInterns ? (
          <EvaluationSheet ref={setSheetRef('blank')} blank />
        ) : (
          selectedInterns.map((intern) => (
            <EvaluationSheet
              key={intern.id}
              ref={setSheetRef(String(intern.id))}
              blank
              intern={intern}
            />
          ))
        )}
      </div>
    </Modal>
  );
}
