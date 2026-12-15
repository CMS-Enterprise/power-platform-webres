import type { IntakeDraft, IntakeRequestType, IntakeStep } from './intake';

export type IntakeTaskViewModel = {
  actionLabel: string;
  destination: IntakeStep;
  statusLabel: string;
  dateLabel?: string;
  dateValue?: string;
  showEditsRequested: boolean;
};

export const requestTypeLabels: Record<IntakeRequestType, string> = {
  new: 'Add a system, service, or project',
  change: 'Major changes to a system, service, or project',
  recompete: 'Re-compete with no changes or minor changes',
  shutdown: 'Shutdown or retire a system, service, or project',
  other: 'Other IT Governance request'
};

export function getRequestTypeLabel(requestType: IntakeRequestType | '') {
  return requestType ? requestTypeLabels[requestType] : 'Not selected';
}

export function getIntakeTaskViewModel(
  draft: Pick<IntakeDraft, 'formState' | 'modifiedOn' | 'submittedOn'>
): IntakeTaskViewModel {
  // Dataverse retains the original submission date when edits are requested.
  // The explicit form state therefore takes precedence over that timestamp.
  if (draft.formState === 100000002) {
    return {
      actionLabel: 'Edit form',
      destination: 'contact',
      statusLabel: 'Edits requested',
      dateLabel: 'Last updated',
      dateValue: draft.modifiedOn,
      showEditsRequested: true
    };
  }

  if (draft.formState === 100000003 || draft.submittedOn) {
    return {
      actionLabel: 'View submitted request form',
      destination: 'review',
      statusLabel: 'Completed',
      dateLabel: 'Submitted',
      dateValue: draft.submittedOn,
      showEditsRequested: false
    };
  }

  if (draft.formState === 100000001) {
    return {
      actionLabel: 'Continue',
      destination: 'contact',
      statusLabel: 'In progress',
      dateLabel: 'Last updated',
      dateValue: draft.modifiedOn,
      showEditsRequested: false
    };
  }

  return {
    actionLabel: 'Start',
    destination: 'contact',
    statusLabel: 'Not started',
    showEditsRequested: false
  };
}
