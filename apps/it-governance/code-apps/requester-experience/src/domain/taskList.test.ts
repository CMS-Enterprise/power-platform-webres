import assert from 'node:assert/strict';
import test from 'node:test';

import { getIntakeTaskViewModel, getRequestTypeLabel } from './taskList.ts';

test('maps each intake form state to its task action', () => {
  assert.deepEqual(getIntakeTaskViewModel({ formState: 100000000 }), {
    actionLabel: 'Start',
    destination: 'contact',
    statusLabel: 'Not started',
    showEditsRequested: false
  });
  assert.equal(
    getIntakeTaskViewModel({ formState: 100000001 }).actionLabel,
    'Continue'
  );
  assert.equal(
    getIntakeTaskViewModel({ formState: 100000002 }).actionLabel,
    'Edit form'
  );
  assert.equal(
    getIntakeTaskViewModel({
      formState: 100000003,
      submittedOn: '2026-12-14T12:00:00Z'
    }).destination,
    'review'
  );
});

test('a submitted timestamp takes precedence over a stale form state', () => {
  const task = getIntakeTaskViewModel({
    formState: 100000001,
    submittedOn: '2026-12-14T12:00:00Z'
  });

  assert.equal(task.statusLabel, 'Completed');
  assert.equal(task.destination, 'review');
});

test('edits requested takes precedence over an existing submission date', () => {
  const task = getIntakeTaskViewModel({
    formState: 100000002,
    modifiedOn: '2026-12-15T12:00:00Z',
    submittedOn: '2026-12-14T12:00:00Z'
  });

  assert.equal(task.statusLabel, 'Edits requested');
  assert.equal(task.actionLabel, 'Edit form');
  assert.equal(task.dateValue, '2026-12-15T12:00:00Z');
});

test('maps request types to requester-facing labels', () => {
  assert.equal(
    getRequestTypeLabel('recompete'),
    'Re-compete with no changes or minor changes'
  );
  assert.equal(getRequestTypeLabel(''), 'Not selected');
});
