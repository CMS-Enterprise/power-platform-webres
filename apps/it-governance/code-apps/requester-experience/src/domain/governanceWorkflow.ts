export const governanceSteps = {
  draft: 971270006,
  intakeReview: 971270000,
  draftBusinessCase: 971270001,
  grtMeeting: 971270002,
  finalBusinessCase: 971270003,
  grbReview: 971270004,
  decision: 971270005,
  awaitingDecision: 971270007,
  issueLcid: 971270008,
  finished: 971270009,
  awaitingChanges: 100000003
} as const;

export type GovernanceWorkflowSummary = {
  processStep: number;
  draftBusinessCaseState: number;
  finalBusinessCaseState: number;
  readyForReview: boolean;
  grtMeetingDate?: string;
  grbReviewDate?: string;
  grbReviewType?: 'standard' | 'async';
  decision?: GovernanceDecision;
  initialBusinessCaseSubmittedOn?: string;
  finalBusinessCaseSubmittedOn?: string;
};

export type WorkflowTaskState =
  | 'cannot-start'
  | 'ready'
  | 'in-progress'
  | 'edits-requested'
  | 'scheduled'
  | 'submitted'
  | 'completed';

const formStates = {
  notStarted: 100000000,
  inProgress: 100000001,
  editsRequested: 100000002,
  submitted: 100000003
} as const;

const processOrder: number[] = [
  governanceSteps.draft,
  governanceSteps.intakeReview,
  governanceSteps.draftBusinessCase,
  governanceSteps.grtMeeting,
  governanceSteps.finalBusinessCase,
  governanceSteps.grbReview,
  governanceSteps.decision,
  governanceSteps.awaitingDecision,
  governanceSteps.issueLcid,
  governanceSteps.finished
];

function processRank(processStep: number) {
  return processOrder.indexOf(processStep);
}

export function getInitialReviewState(
  workflow: GovernanceWorkflowSummary
): WorkflowTaskState {
  if (workflow.processStep === governanceSteps.draft) return 'cannot-start';
  if (workflow.processStep === governanceSteps.intakeReview) return 'in-progress';
  return 'completed';
}

export function getDraftBusinessCaseState(
  workflow: GovernanceWorkflowSummary
): WorkflowTaskState {
  const currentRank = processRank(workflow.processStep);
  const draftBusinessCaseRank = processRank(governanceSteps.draftBusinessCase);

  if (currentRank < draftBusinessCaseRank) {
    return 'cannot-start';
  }

  if (currentRank > draftBusinessCaseRank) {
    return 'completed';
  }

  if (
    workflow.readyForReview ||
    workflow.draftBusinessCaseState === formStates.submitted ||
    workflow.initialBusinessCaseSubmittedOn
  ) {
    return 'submitted';
  }

  if (workflow.draftBusinessCaseState === formStates.editsRequested) {
    return 'edits-requested';
  }

  if (workflow.draftBusinessCaseState === formStates.inProgress) {
    return 'in-progress';
  }

  return 'ready';
}

export function getGrtMeetingState(
  workflow: GovernanceWorkflowSummary
): WorkflowTaskState {
  const currentRank = processRank(workflow.processStep);
  const grtMeetingRank = processRank(governanceSteps.grtMeeting);

  if (currentRank < grtMeetingRank) return 'cannot-start';
  if (currentRank > grtMeetingRank) return 'completed';
  return workflow.grtMeetingDate ? 'scheduled' : 'ready';
}

export function getFinalBusinessCaseState(
  workflow: GovernanceWorkflowSummary
): WorkflowTaskState {
  const currentRank = processRank(workflow.processStep);
  const finalBusinessCaseRank = processRank(governanceSteps.finalBusinessCase);

  if (currentRank < finalBusinessCaseRank) return 'cannot-start';
  if (currentRank > finalBusinessCaseRank) return 'completed';

  if (
    workflow.readyForReview ||
    workflow.finalBusinessCaseState === formStates.submitted ||
    workflow.finalBusinessCaseSubmittedOn
  ) {
    return 'submitted';
  }
  if (workflow.finalBusinessCaseState === formStates.editsRequested) {
    return 'edits-requested';
  }
  if (workflow.finalBusinessCaseState === formStates.inProgress) {
    return 'in-progress';
  }
  return 'ready';
}

export function getGrbReviewState(
  workflow: GovernanceWorkflowSummary
): WorkflowTaskState {
  const currentRank = processRank(workflow.processStep);
  const grbReviewRank = processRank(governanceSteps.grbReview);

  if (currentRank < grbReviewRank) return 'cannot-start';
  if (currentRank > grbReviewRank) return 'completed';
  return workflow.grbReviewDate ? 'scheduled' : 'ready';
}

export function getDecisionState(
  workflow: GovernanceWorkflowSummary
): WorkflowTaskState {
  const currentRank = processRank(workflow.processStep);
  const decisionRank = processRank(governanceSteps.decision);

  if (currentRank < decisionRank) return 'cannot-start';
  return workflow.decision ? 'completed' : 'in-progress';
}

export const workflowTaskLabels: Record<WorkflowTaskState, string> = {
  'cannot-start': 'Cannot start yet',
  ready: 'Ready to start',
  'in-progress': 'In progress',
  'edits-requested': 'Edits requested',
  scheduled: 'Scheduled',
  submitted: 'Submitted',
  completed: 'Completed'
};
import type { GovernanceDecision } from './decision.ts';
