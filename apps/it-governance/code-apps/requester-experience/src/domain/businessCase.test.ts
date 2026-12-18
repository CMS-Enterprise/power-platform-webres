import assert from 'node:assert/strict';
import test from 'node:test';

import {
  blankBusinessCase,
  businessCaseFormStateField,
  businessCaseStateAfterSave,
  businessCaseSubmissionPayload,
  isBusinessCaseEditable,
  validateFinalBusinessCase,
  validateBusinessCaseDescription
} from './businessCase.ts';
import { governanceSteps } from './governanceWorkflow.ts';

test('draft Business Case saves preserve an edits-requested state', () => {
  assert.equal(businessCaseStateAfterSave(100000002), 100000002);
  assert.equal(businessCaseStateAfterSave(100000000), 100000001);
});

test('Draft and Final Business Cases write their independent workflow fields', () => {
  assert.equal(
    businessCaseFormStateField('draft'),
    'easi_draftbusinesscasestate'
  );
  assert.equal(
    businessCaseFormStateField('final'),
    'easi_finalbusinesscasestate'
  );

  assert.deepEqual(
    businessCaseSubmissionPayload('final', '2027-04-05T12:00:00.000Z'),
    {
      cr69a_finalbusinesscasesubmitted: true,
      cr69a_finalbusinesscasesubmitteddate: '2027-04-05T12:00:00.000Z',
      cr69a_readyforreview: true,
      easi_finalbusinesscasestate: 100000003
    }
  );
});

test('Business Case editing is limited to its active requester step', () => {
  const draft = {
    ...blankBusinessCase('request-1'),
    processStep: governanceSteps.draftBusinessCase
  };
  assert.equal(isBusinessCaseEditable(draft), true);
  assert.equal(isBusinessCaseEditable({ ...draft, readyForReview: true }), false);
  assert.equal(
    isBusinessCaseEditable({ ...draft, processStep: governanceSteps.grtMeeting }),
    false
  );
  assert.equal(
    isBusinessCaseEditable(
      { ...draft, processStep: governanceSteps.finalBusinessCase },
      'final'
    ),
    true
  );
});

test('the draft narrative may be saved before every field is complete', () => {
  const errors = validateBusinessCaseDescription(blankBusinessCase());
  assert.deepEqual(errors, {});
});

test('the Final Business Case requires complete narratives and all solutions', () => {
  const errors = validateFinalBusinessCase(blankBusinessCase());
  assert.equal(errors.businessNeed, 'Tell us what the business or user need is.');
  assert.equal(
    errors['preferred-security-approved'],
    'Tell us whether this solution is approved by IT Security.'
  );
  assert.equal(
    errors['alternative-b-year-5'],
    'Enter the estimated lifecycle cost for year 5.'
  );
});

test('Final Business Case conditional fields follow security and hosting answers', () => {
  const draft = blankBusinessCase();
  const preferred = draft.solutions.preferred;
  preferred.securityApproved = 'no';
  preferred.hostingType = 'cloud';

  const errors = validateFinalBusinessCase(draft);
  assert.ok(errors['preferred-security-review']);
  assert.ok(errors['preferred-hosting-location']);
  assert.ok(errors['preferred-cloud-strategy']);
  assert.ok(errors['preferred-cloud-service']);
});

test('Final Business Case costs must be finite non-negative numbers', () => {
  const draft = blankBusinessCase();
  draft.solutions.preferred.yearCosts = [
    '-1',
    'not-a-number',
    '0',
    '10.50',
    '100'
  ];

  const errors = validateFinalBusinessCase(draft);

  assert.equal(
    errors['preferred-year-1'],
    'Enter a valid cost of zero or more.'
  );
  assert.equal(
    errors['preferred-year-2'],
    'Enter a valid cost of zero or more.'
  );
  assert.equal(errors['preferred-year-3'], undefined);
  assert.equal(errors['preferred-year-4'], undefined);
});
