import test, { after } from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPABASE_URL ||= 'http://evaluations.test';
process.env.SUPABASE_SERVICE_ROLE_KEY ||= 'test-service-role-key';

const { supabase } = await import('../src/supabaseClient.js');
const {
  deleteEvaluation,
  setEvaluationArchived,
} = await import('../src/data.js');

const originalFrom = supabase.from.bind(supabase);
after(() => {
  supabase.from = originalFrom;
});

test('deleteEvaluation normalizes numeric evaluation IDs and deletes the matching row', async () => {
  let deletedTable = null;
  let eqArgs = null;
  let selectedColumns = null;

  supabase.from = (table) => {
    deletedTable = table;
    const query = {
      delete() { return query; },
      eq(column, value) { eqArgs = [column, value]; return query; },
      select(columns) { selectedColumns = columns; return query; },
      single: async () => ({ data: { id: 42 }, error: null }),
    };
    return query;
  };

  const result = await deleteEvaluation('42');
  assert.equal(deletedTable, 'evaluations');
  assert.deepEqual(eqArgs, ['id', 42]);
  assert.equal(selectedColumns, 'id');
  assert.deepEqual(result, { id: 42 });

  await assert.rejects(
    deleteEvaluation(0),
    (error) => error.statusCode === 400
  );
  await assert.rejects(
    deleteEvaluation('not-a-number'),
    (error) => error.statusCode === 400
  );
});

test('setEvaluationArchived normalizes numeric evaluation IDs for archive and restore', async () => {
  const recordedUpdates = [];
  const recordedEqArgs = [];

  supabase.from = (table) => {
    assert.equal(table, 'evaluations');
    const query = {
      update(payload) { recordedUpdates.push(payload); return query; },
      eq(column, value) { recordedEqArgs.push([column, value]); return query; },
      select() { return query; },
      single: async () => ({ data: { id: 42, ...recordedUpdates.at(-1) }, error: null }),
    };
    return query;
  };

  const archived = await setEvaluationArchived('42', true, 7, 'Duplicate entry');
  assert.deepEqual(recordedEqArgs[0], ['id', 42]);
  assert.equal(archived.archived_by, 7);
  assert.equal(archived.archive_reason, 'Duplicate entry');
  assert.ok(archived.archived_at);

  const restored = await setEvaluationArchived(42, false, 7);
  assert.deepEqual(recordedEqArgs[1], ['id', 42]);
  assert.equal(restored.archived_at, null);
  assert.equal(restored.archived_by, null);
  assert.equal(restored.archive_reason, null);

  await assert.rejects(
    setEvaluationArchived(-1, true, 7, 'Invalid'),
    (error) => error.statusCode === 400
  );
});
