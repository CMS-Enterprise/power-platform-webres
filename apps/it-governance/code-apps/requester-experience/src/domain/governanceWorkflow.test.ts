import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getDraftBusinessCaseState,
  getDecisionState,
  getFinalBusinessCaseState,
  getGrtMeetingState,
  getGrbReviewState,
  getInitialReviewState,
  governanceSteps,
  type GovernanceWorkflowSummary
} from './governanceWorkflow.ts';

const workflow = (
  values: Partial<GovernanceWorkflowSummary>
): GovernanceWorkflowSummary => ({
  processStep: governanceSteps.draft,
  draftBusinessCaseState: 100000000,
  finalBusinessCaseState: 100000000,
  readyForReview: false,
  ...values
});

test('GRT meeting state follows the process step and scheduled date', () => {
  assert.equal(
    getGrtMeetingState(
      workflow({ processStep: governanceSteps.draftBusinessCase })
    ),
    'cannot-start'
  );
  assert.equal(
    getGrtMeetingState(workflow({ processStep: governanceSteps.grtMeeting })),
    'ready'
  );
  assert.equal(
    getGrtMeetingState(
      workflow({
        processStep: governanceSteps.grtMeeting,
        grtMeetingDate: '2027-01-15'
      })
    ),
    'scheduled'
  );
  assert.equal(
    getGrtMeetingState(
      workflow({ processStep: governanceSteps.finalBusinessCase })
    ),
    'completed'
  );
});

test('Final Business Case state is derived only while its process step is active', () => {
  assert.equal(
    getFinalBusinessCaseState(
      workflow({ processStep: governanceSteps.grtMeeting })
    ),
    'cannot-start'
  );
  assert.equal(
    getFinalBusinessCaseState(
      workflow({ processStep: governanceSteps.finalBusinessCase })
    ),
    'ready'
  );
  assert.equal(
    getFinalBusinessCaseState(
      workflow({
        processStep: governanceSteps.finalBusinessCase,
        finalBusinessCaseState: 100000002
      })
    ),
    'edits-requested'
  );
  assert.equal(
    getFinalBusinessCaseState(
      workflow({
        processStep: governanceSteps.finalBusinessCase,
        finalBusinessCaseSubmittedOn: '2027-03-04'
      })
    ),
    'submitted'
  );
  assert.equal(
    getFinalBusinessCaseState(
      workflow({ processStep: governanceSteps.grbReview })
    ),
    'completed'
  );
});

test('GRB review state follows its process step and meeting date', () => {
  assert.equal(
    getGrbReviewState(
      workflow({ processStep: governanceSteps.finalBusinessCase })
    ),
    'cannot-start'
  );
  assert.equal(
    getGrbReviewState(workflow({ processStep: governanceSteps.grbReview })),
    'ready'
  );
  assert.equal(
    getGrbReviewState(
      workflow({
        processStep: governanceSteps.grbReview,
        grbReviewDate: '2027-05-06',
        grbReviewType: 'standard'
      })
    ),
    'scheduled'
  );
  assert.equal(
    getGrbReviewState(workflow({ processStep: governanceSteps.decision })),
    'completed'
  );
});

test('decision state becomes available at the decision step and completes when recorded', () => {
  assert.equal(
    getDecisionState(workflow({ processStep: governanceSteps.grbReview })),
    'cannot-start'
  );
  assert.equal(
    getDecisionState(workflow({ processStep: governanceSteps.decision })),
    'in-progress'
  );
  assert.equal(
    getDecisionState(
      workflow({
        processStep: governanceSteps.awaitingDecision,
        decision: 'issue-lcid'
      })
    ),
    'completed'
  );
});

test('initial review follows the authoritative governance process step', () => {
  assert.equal(getInitialReviewState(workflow({})), 'cannot-start');
  assert.equal(
    getInitialReviewState(
      workflow({ processStep: governanceSteps.intakeReview })
    ),
    'in-progress'
  );
  assert.equal(
    getInitialReviewState(
      workflow({ processStep: governanceSteps.draftBusinessCase })
    ),
    'completed'
  );
});

test('draft Business Case uses form state only while its process step is active', () => {
  assert.equal(
    getDraftBusinessCaseState(
      workflow({ processStep: governanceSteps.intakeReview })
    ),
    'cannot-start'
  );
  assert.equal(
    getDraftBusinessCaseState(
      workflow({ processStep: governanceSteps.draftBusinessCase })
    ),
    'ready'
  );
  assert.equal(
    getDraftBusinessCaseState(
      workflow({
        processStep: governanceSteps.draftBusinessCase,
        draftBusinessCaseState: 100000002
      })
    ),
    'edits-requested'
  );
  assert.equal(
    getDraftBusinessCaseState(
      workflow({
        processStep: governanceSteps.draftBusinessCase,
        readyForReview: true
      })
    ),
    'submitted'
  );
  assert.equal(
    getDraftBusinessCaseState(
      workflow({ processStep: governanceSteps.grtMeeting })
    ),
    'completed'
  );
});
