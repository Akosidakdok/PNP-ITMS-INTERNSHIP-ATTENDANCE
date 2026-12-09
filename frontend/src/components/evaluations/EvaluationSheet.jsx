import { forwardRef } from 'react';
import { divisionLabel } from '../../utils/display.js';
import {
  PROJECT_CRITERIA,
  PERFORMANCE_CRITERIA,
  getRatingAndLetter,
  parseEvaluationDetails,
  formatOjtDate,
  formatOjtPeriod,
} from '../../utils/evaluationTemplate.js';

const BLANK_LINE = '\u00A0';

function sumCriteria(criteria, scores) {
  return criteria.reduce((total, criterion) => (
    total + (Number(scores?.[criterion.key] || 0) * criterion.weight) / 100
  ), 0);
}

function EvaluationCriteriaTable({ title, totalLabel, totalWeight, criteria, scores, blank }) {
  const sectionScore = blank ? 0 : sumCriteria(criteria, scores);

  return (
    <div>
      <h3 className="font-extrabold text-xs text-gray-900 mb-2">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left border border-collapse border-gray-300 text-xs admin-evaluation-detail-table">
          <thead>
            <tr className="bg-gray-100 font-bold border-b border-gray-300 text-gray-700">
              <th scope="col" className="p-2.5 border-r border-gray-300 w-[55%]">Competency</th>
              <th scope="col" className="p-2.5 border-r border-gray-300 text-center w-[15%]">Weight (%)</th>
              <th scope="col" className="p-2.5 border-r border-gray-300 text-center w-[15%]">Percentage Achieved (%)</th>
              <th scope="col" className="p-2.5 text-right w-[15%]">Weighted Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-300">
            {criteria.map((criterion) => {
              const score = Number(scores?.[criterion.key] || 0);
              const weighted = (score * criterion.weight) / 100;
              return (
                <tr key={criterion.key}>
                  <td data-label="Competency" className="p-2 border-r border-gray-300 font-medium text-gray-800">{criterion.label}</td>
                  <td data-label="Weight" className="p-2 border-r border-gray-300 text-center">{criterion.weight}%</td>
                  <td data-label="Percentage Achieved" className="p-2 border-r border-gray-300 text-center font-semibold">
                    {blank ? BLANK_LINE : score}
                  </td>
                  <td data-label="Weighted Score" className="p-2 text-right font-bold text-gray-900">
                    {blank ? BLANK_LINE : weighted.toFixed(2)}
                  </td>
                </tr>
              );
            })}
            <tr className="bg-gray-50/80 font-bold border-t-2 border-gray-400">
              <td data-label="Competency" className="p-2.5 border-r border-gray-300 text-gray-900">{totalLabel}</td>
              <td data-label="Weight" className="p-2.5 border-r border-gray-300 text-center">{totalWeight}%</td>
              <td data-label="Percentage Achieved" className="p-2.5 border-r border-gray-300 text-center" />
              <td data-label="Weighted Score" className="p-2.5 text-right font-black text-blue-900 text-sm">
                {blank ? BLANK_LINE : sectionScore.toFixed(2)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

const EvaluationSheet = forwardRef(function EvaluationSheet(
  { id, evaluation = null, intern = null, blank = false, className = '' },
  ref,
) {
  const details = blank ? null : parseEvaluationDetails(evaluation);
  const projectScores = details?.project_scores || {};
  const performanceScores = details?.performance_scores || {};
  const projectScore = blank ? 0 : sumCriteria(PROJECT_CRITERIA, projectScores);
  const performanceScore = blank ? 0 : sumCriteria(PERFORMANCE_CRITERIA, performanceScores);
  const finalGrade = projectScore + performanceScore;
  const ratingDetails = getRatingAndLetter(finalGrade);

  const traineeName = blank
    ? (intern?.full_name || BLANK_LINE)
    : (evaluation?.full_name || intern?.full_name || '—');
  const courseValue = blank
    ? (intern?.course || BLANK_LINE)
    : (intern?.course || '—');
  const divisionValue = blank
    ? (intern?.division_name ? divisionLabel(intern.division_name) : BLANK_LINE)
    : divisionLabel(intern?.division_name);
  const periodValue = blank
    ? (intern ? formatOjtPeriod(intern, 'MM/dd/yyyy', BLANK_LINE) : BLANK_LINE)
    : formatOjtPeriod(intern, 'MM/dd/yyyy', '— to —');
  const evaluatorName = blank
    ? BLANK_LINE
    : (evaluation?.evaluator_name || '—');

  return (
    <div ref={ref} id={id} className={`space-y-6 bg-white text-gray-800 p-4 ${className}`.trim()}>
      {/* PNP ITMS Official Header */}
      <div className="flex items-center justify-between border-b-2 border-gray-900 pb-4 text-center">
        <img src="/PNP_LOGO.png" alt="PNP Logo" className="w-20 h-20 object-contain" />
        <div className="flex-1 px-4">
          <p className="text-[10px] font-medium leading-tight">Republic of the Philippines</p>
          <p className="text-[10px] font-semibold leading-tight">NATIONAL POLICE COMMISSION</p>
          <p className="text-[11px] font-bold leading-tight">PHILIPPINE NATIONAL POLICE</p>
          <p className="text-[12px] font-normal leading-tight tracking-wider text-black">INFORMATION TECHNOLOGY MANAGEMENT SERVICE</p>
          <p className="text-[9px] font-medium text-gray-500 leading-none mt-0.5">Camp BGen Rafael T Crame, Quezon City</p>
        </div>
        <img src="/ITMS_LOGO.png" alt="ITMS Logo" className="w-20 h-20 object-contain" />
      </div>

      <h2 className="text-center font-black text-lg text-gray-900 tracking-wide mt-2">OJT Evaluation Form</h2>

      {/* Trainee Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-xs border border-gray-300 rounded-xl p-4 bg-gray-50/50">
        <div className="evaluation-detail-field">
          <span className="font-bold text-gray-700">Trainee Name:</span>
          <span className="evaluation-detail-value ml-2 border-b border-gray-400 pb-0.5 inline-block min-w-[200px] font-semibold">
            {traineeName}
          </span>
        </div>
        <div className="evaluation-detail-field">
          <span className="font-bold text-gray-700">Position/Program:</span>
          <span className="evaluation-detail-value ml-2 border-b border-gray-400 pb-0.5 inline-block min-w-[200px] font-semibold">
            {courseValue}
          </span>
        </div>
        <div className="evaluation-detail-field">
          <span className="font-bold text-gray-700">Division:</span>
          <span className="evaluation-detail-value ml-2 border-b border-gray-400 pb-0.5 inline-block min-w-[200px] font-semibold">
            {divisionValue}
          </span>
        </div>
        <div className="evaluation-detail-field">
          <span className="font-bold text-gray-700">OJT Period:</span>
          <span className="evaluation-detail-value ml-2 border-b border-gray-400 pb-0.5 inline-block min-w-[200px] font-semibold">
            {periodValue}
          </span>
        </div>
        <div className="evaluation-detail-field md:col-span-2">
          <span className="font-bold text-gray-700">Evaluator/Supervisor:</span>
          <span className="evaluation-detail-value ml-2 border-b border-gray-400 pb-0.5 inline-block min-w-[200px] font-semibold">
            {evaluatorName}
          </span>
        </div>
      </div>

      {/* A. Project Evaluation */}
      <div>
        <EvaluationCriteriaTable
          title="A. Project Evaluation (60% of Total Grade)"
          totalLabel="Project Score (Total)"
          totalWeight={60}
          criteria={PROJECT_CRITERIA}
          scores={projectScores}
          blank={blank}
        />
        {(blank || details?.project_comments) && (
          <div className={`mt-2.5 border border-gray-200 rounded-lg p-3 bg-gray-50/50 ${blank ? 'min-h-[64px]' : ''}`}>
            <p className="text-[10px] font-bold text-gray-500 uppercase mb-0.5">Comments on Project Performance:</p>
            {!blank && <p className="text-xs text-gray-700 italic leading-relaxed">{details.project_comments}</p>}
          </div>
        )}
      </div>

      {/* B. Performance Evaluation */}
      <div>
        <EvaluationCriteriaTable
          title="B. OJT Performance Evaluation (40% of Total Grade)"
          totalLabel="Performance Score (Total)"
          totalWeight={40}
          criteria={PERFORMANCE_CRITERIA}
          scores={performanceScores}
          blank={blank}
        />
        {(blank || details?.performance_comments) && (
          <div className={`mt-2.5 border border-gray-200 rounded-lg p-3 bg-gray-50/50 ${blank ? 'min-h-[64px]' : ''}`}>
            <p className="text-[10px] font-bold text-gray-500 uppercase mb-0.5">Evaluator&apos;s Comments:</p>
            {!blank && <p className="text-xs text-gray-700 italic leading-relaxed">{details.performance_comments}</p>}
          </div>
        )}
      </div>

      {/* Final Grade Summary */}
      <div className="border-t border-gray-300 pt-4 flex flex-col items-end gap-1 text-right">
        <div>
          <span className="font-extrabold text-sm text-gray-900">Final Grade:</span>
          <span className="ml-2 font-black text-lg text-blue-900 border-b-2 border-double border-gray-900 pb-0.5 px-3 inline-block min-w-[96px] text-center">
            {blank ? `${BLANK_LINE}%` : `${finalGrade.toFixed(2)}%`}
          </span>
        </div>
        <div className="text-xs font-bold text-gray-700 mt-1">
          Rating:{' '}
          {blank ? (
            <span className="inline-block min-w-[160px] border-b border-gray-400 pb-0.5">{BLANK_LINE}</span>
          ) : (
            <span className="text-blue-800">{ratingDetails.rating} ({ratingDetails.letter})</span>
          )}
        </div>
        {!blank && (
          <div className="text-[10px] text-gray-500 italic max-w-sm mt-0.5">
            Interpretation: {ratingDetails.interpretation}
          </div>
        )}
      </div>

      {/* Signatures block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10 pt-6 border-t border-dashed border-gray-200">
        <div className="text-center space-y-1">
          <div className="border-b border-gray-600 h-10 w-[80%] mx-auto" />
          <p className="text-xs font-bold text-gray-700">Evaluator&apos;s Signature</p>
          <p className="text-[10px] text-gray-400">
            Date: {blank ? '————————' : formatOjtDate(evaluation?.evaluation_date, 'MM/dd/yyyy', '—')}
          </p>
        </div>
        <div className="text-center space-y-1">
          <div className="border-b border-gray-600 h-10 w-[80%] mx-auto" />
          <p className="text-xs font-bold text-gray-700">Trainee&apos;s Acknowledgment</p>
          <p className="text-[10px] text-gray-400">Date: ————————</p>
        </div>
      </div>
    </div>
  );
});

export default EvaluationSheet;
