import assert from 'node:assert/strict';
import test from 'node:test';
import {
  blankDraft,
  formStateAfterSave,
  isEditable,
  validateAll,
  validateStep
} from './intake.ts';

const validDraft = () => ({
  ...blankDraft('request-id'),
  requesterId: 'requester-id',
  requesterName: 'Requester',
  requesterComponent: 'OIT',
  businessOwnerId: 'owner-id',
  businessOwnerName: 'Owner',
  businessOwnerComponent: 'OIT',
  productManagerId: 'manager-id',
  productManagerName: 'Manager',
  productManagerComponent: 'OIT',
  governanceTeamsPresent: 'no',
  name: 'Modernization',
  requestType: 'change',
  businessNeed: 'A clear user need',
  proposedSolution: 'A proposed approach',
  priorityAlignment: 'CMS priority',
  currentStage: 'research',
  eaSupport: 'no',
  usesAi: 'no',
  usesSoftware: 'no',
  existingFunding: 'no',
  contractStatus: 'notNeeded'
});

test('a complete minimal intake passes cross-page validation', () => {
  assert.deepEqual(validateAll(validDraft()), {});
});

test('governance teams are required only after yes is selected', () => {
  const draft = { ...validDraft(), governanceTeamsPresent: 'yes' };
  assert.equal(
    validateStep('contact', draft).governanceTeams,
    'Select at least one governance team.'
  );
  draft.governanceTeams = ['ea'];
  assert.equal(validateStep('contact', draft).governanceTeams, undefined);
});

test('software acquisition methods are conditional', () => {
  const draft = { ...validDraft(), usesSoftware: 'yes' };
  assert.ok(validateStep('request', draft).acquisitionMethods);
  draft.acquisitionMethods = ['ela'];
  assert.equal(validateStep('request', draft).acquisitionMethods, undefined);
});

test('funding rows and percentage ranges are validated', () => {
  const draft = {
    ...validDraft(),
    existingFunding: 'yes',
    currentItPercent: '101'
  };
  const errors = validateStep('contract', draft);
  assert.ok(errors.fundingSources);
  assert.ok(errors.currentItPercent);
});

test('submitted requests are read-only unless edits were requested', () => {
  const submitted = {
    ...validDraft(),
    submittedOn: new Date().toISOString(),
    formState: 100000003
  };
  assert.equal(isEditable(submitted), false);
  submitted.formState = 100000002;
  assert.equal(isEditable(submitted), true);
});

test('submitted form state is read-only while the submission flow sets the date', () => {
  const submitted = {
    ...validDraft(),
    formState: 100000003
  };

  assert.equal(isEditable(submitted), false);
});

test('page saves preserve edits requested until the request is resubmitted', () => {
  assert.equal(formStateAfterSave(100000002), 100000002);
  assert.equal(formStateAfterSave(100000000), 100000001);
  assert.equal(formStateAfterSave(100000001), 100000001);
});
