import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const frontendRoot = fileURLToPath(new URL('..', import.meta.url));

test('blank evaluation template helpers and EvaluationSheet render generic and intern-prefilled blank forms', async () => {
  const server = await createServer({
    root: frontendRoot,
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
    plugins: [{
      name: 'inline-modal-for-server-test',
      enforce: 'pre',
      transform(code, id) {
        if (!id.replaceAll('\\', '/').endsWith('/components/common/Modal.jsx')) return;
        return `import { createElement, Fragment } from 'react';
          export default function Modal({ isOpen, title, children, footer }) {
            return isOpen ? createElement(Fragment, null, title, children, footer) : null;
          }`;
      },
    }],
  });
  try {
    const { filterSelectableInterns } = await server.ssrLoadModule('/src/utils/evaluationTemplate.js');
    const { default: EvaluationSheet } = await server.ssrLoadModule('/src/components/evaluations/EvaluationSheet.jsx');

    const interns = [
      { id: 3, full_name: 'Zara Cruz', course: 'BSCS', division_name: 'ITDS', status: 'active' },
      { id: 1, full_name: 'Alex Reyes', course: 'BSIT', division_name: 'NSD', status: 'completed' },
      { id: 2, full_name: 'Old Intern', course: 'BSIT', division_name: 'ITDS', status: 'archived' },
    ];

    assert.deepEqual(
      filterSelectableInterns(interns).map(item => item.id),
      [1, 3],
      'excludes archived interns and sorts alphabetically',
    );
    assert.deepEqual(
      filterSelectableInterns(interns, 'itds').map(item => item.id),
      [3],
      'filters selectable interns by division, course, or name',
    );

    const genericBlankHtml = renderToStaticMarkup(
      createElement(EvaluationSheet, { blank: true })
    );
    assert.match(genericBlankHtml, /OJT Evaluation Form/);
    assert.match(genericBlankHtml, /Trainee Name:/);
    assert.match(genericBlankHtml, /Evaluator\/Supervisor:/);
    assert.match(genericBlankHtml, /Comments on Project Performance:/);
    assert.match(genericBlankHtml, /Evaluator&#x27;s Comments:|Evaluator's Comments:/);
    assert.doesNotMatch(genericBlankHtml, /0\.00%/);
    assert.doesNotMatch(genericBlankHtml, /Failed \/ Unsatisfactory/);
    assert.doesNotMatch(genericBlankHtml, /Alex Reyes/);

    const prefilledBlankHtml = renderToStaticMarkup(
      createElement(EvaluationSheet, {
        blank: true,
        intern: {
          id: 1,
          full_name: 'Alex Reyes',
          course: 'BSIT',
          division_name: 'NSD',
          start_date: '2026-08-01',
          end_date: '2026-10-31',
        },
      })
    );
    assert.ok(prefilledBlankHtml.includes('Alex Reyes'));
    assert.ok(prefilledBlankHtml.includes('BSIT'));
    assert.ok(prefilledBlankHtml.includes('NSD'));
    assert.ok(prefilledBlankHtml.includes('08/01/2026 to 10/31/2026'));
    assert.doesNotMatch(prefilledBlankHtml, /0\.00%/);
    assert.doesNotMatch(prefilledBlankHtml, /Failed \/ Unsatisfactory/);

    const filledHtml = renderToStaticMarkup(
      createElement(EvaluationSheet, {
        evaluation: {
          id: 9,
          intern_id: 1,
          full_name: 'Alex Reyes',
          evaluator_name: 'Supervisor One',
          evaluation_date: '2026-10-31T00:00:00Z',
          comments: JSON.stringify({
            project_scores: {
              project_quality: 90,
              project_timeliness: 90,
              project_problem_solving: 90,
              project_initiative: 90,
              project_accuracy: 90,
              project_documentation: 90,
            },
            performance_scores: {
              performance_punctuality: 90,
              performance_attendance: 90,
              performance_teamwork: 90,
              performance_learning: 90,
              performance_initiative: 90,
              performance_communication: 90,
            },
            project_comments: 'Solid project delivery.',
            performance_comments: 'Always punctual.',
            is_visible: true,
          }),
        },
        intern: {
          id: 1,
          full_name: 'Alex Reyes',
          course: 'BSIT',
          division_name: 'NSD',
          start_date: '2026-08-01',
          end_date: '2026-10-31',
        },
      })
    );
    assert.ok(filledHtml.includes('Supervisor One'));
    assert.ok(filledHtml.includes('90.00%'));
    assert.ok(filledHtml.includes('Satisfactory (B+)'));
    assert.ok(filledHtml.includes('Solid project delivery.'));

    const { default: BlankEvaluationModal } = await server.ssrLoadModule('/src/components/evaluations/BlankEvaluationModal.jsx');
    const modalHtml = renderToStaticMarkup(
      createElement(BlankEvaluationModal, { isOpen: true, onClose() {}, interns })
    );
    assert.match(modalHtml, /Print \/ Export Blank Evaluation Form/);
    assert.match(modalHtml, /Blank form \(no intern names\)/);
    assert.match(modalHtml, /Include selected interns/);
    assert.match(modalHtml, /Export PDF/);
  } finally {
    await server.close();
  }
});
