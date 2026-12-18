import assert from 'node:assert/strict';
import test from 'node:test';

import { hasIntakeFeedback, toRequestFeedback } from './feedback.ts';

test('maps the current Dataverse edit-request fields', () => {
  const feedback = toRequestFeedback({
    cr69a_editrequestid: 'edit-1',
    cr69a_whichformneedsedits: 971270000,
    cr3ee_changes_needed: 'Clarify the business need.',
    cr3ee_additionalinformation: 'Use the latest cost estimate.',
    new_completed: false,
    createdon: '2026-12-18T12:00:00Z'
  });

  assert.deepEqual(feedback, {
    id: 'edit-1',
    createdOn: '2026-12-18T12:00:00Z',
    target: 'intake',
    changesNeeded: 'Clarify the business need.',
    additionalInformation: 'Use the latest cost estimate.',
    completed: false
  });
  assert.equal(hasIntakeFeedback([feedback]), true);
});

test('uses a safe general target for an unknown choice', () => {
  assert.equal(
    toRequestFeedback({
      cr69a_editrequestid: 'edit-2',
      cr69a_whichformneedsedits: 1
    }).target,
    'general'
  );
});
