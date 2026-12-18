import { governanceSteps } from './governanceWorkflow.ts';

export const businessCaseSteps = [
  'general',
  'description',
  'solutions',
  'review'
] as const;
export type BusinessCaseStep = (typeof businessCaseSteps)[number];
export type BusinessCasePhase = 'draft' | 'final';

export type BusinessCaseDraft = {
  requestId: string;
  requestName: string;
  acronym: string;
  requesterName: string;
  businessOwnerName: string;
  businessNeed: string;
  collaborationNeeded: string;
  currentProcess: string;
  cmsBenefit: string;
  successCriteria: string;
  responseToGrtFeedback: string;
  solutions: Record<BusinessCaseSolutionType, BusinessCaseSolutionDraft>;
  formState: number;
  processStep: number;
  readyForReview: boolean;
  submittedOn?: string;
};

export type BusinessCaseSolutionType =
  | 'preferred'
  | 'alternative-a'
  | 'alternative-b';

export type BusinessCaseSolutionDraft = {
  id?: string;
  type: BusinessCaseSolutionType;
  title: string;
  summary: string;
  acquisitionApproach: string;
  targetContractAward: string;
  targetDevelopmentCompletion: string;
  securityApproved: '' | 'yes' | 'no';
  securityReviewStatus: '' | 'YES' | 'NO' | 'NOT_SURE';
  zeroTrustAlignment: string;
  hostingType: '' | 'cloud' | 'data-center' | 'none';
  hostingLocation: string;
  cloudStrategy: string;
  cloudServiceType: string;
  hasUserInterface: string;
  workforceTrainingRequirements: string;
  pros: string;
  cons: string;
  yearCosts: [string, string, string, string, string];
  costImpact: string;
};

export const businessCaseSolutionTypes: BusinessCaseSolutionType[] = [
  'preferred',
  'alternative-a',
  'alternative-b'
];

export const businessCaseSolutionLabels: Record<
  BusinessCaseSolutionType,
  string
> = {
  preferred: 'Preferred solution',
  'alternative-a': 'Alternative A',
  'alternative-b': 'Alternative B'
};

export function blankBusinessCaseSolution(
  type: BusinessCaseSolutionType
): BusinessCaseSolutionDraft {
  return {
    type,
    title: '',
    summary: '',
    acquisitionApproach: '',
    targetContractAward: '',
    targetDevelopmentCompletion: '',
    securityApproved: '',
    securityReviewStatus: '',
    zeroTrustAlignment: '',
    hostingType: '',
    hostingLocation: '',
    cloudStrategy: '',
    cloudServiceType: '',
    hasUserInterface: '',
    workforceTrainingRequirements: '',
    pros: '',
    cons: '',
    yearCosts: ['', '', '', '', ''],
    costImpact: ''
  };
}

export const blankBusinessCase = (requestId = ''): BusinessCaseDraft => ({
  requestId,
  requestName: '',
  acronym: '',
  requesterName: '',
  businessOwnerName: '',
  businessNeed: '',
  collaborationNeeded: '',
  currentProcess: '',
  cmsBenefit: '',
  successCriteria: '',
  responseToGrtFeedback: '',
  solutions: {
    preferred: blankBusinessCaseSolution('preferred'),
    'alternative-a': blankBusinessCaseSolution('alternative-a'),
    'alternative-b': blankBusinessCaseSolution('alternative-b')
  },
  formState: 100000000,
  processStep: governanceSteps.draft,
  readyForReview: false
});

export function businessCaseStateAfterSave(formState: number) {
  return formState === 100000002 ? 100000002 : 100000001;
}

export function businessCaseFormStateField(phase: BusinessCasePhase) {
  return phase === 'final'
    ? 'easi_finalbusinesscasestate'
    : 'easi_draftbusinesscasestate';
}

export function businessCaseSubmissionPayload(
  phase: BusinessCasePhase,
  submittedOn: string
) {
  return phase === 'final'
    ? {
        cr69a_finalbusinesscasesubmitted: true,
        cr69a_finalbusinesscasesubmitteddate: submittedOn,
        cr69a_readyforreview: true,
        easi_finalbusinesscasestate: 100000003
      }
    : {
        cr69a_initialbusinesscasesubmitted: true,
        cr69a_initialbusinesscasesubmitteddate: submittedOn,
        cr69a_readyforreview: true,
        easi_draftbusinesscasestate: 100000003
      };
}

export function isBusinessCaseEditable(
  draft: BusinessCaseDraft,
  phase: BusinessCasePhase = 'draft'
) {
  const activeStep =
    phase === 'final'
      ? governanceSteps.finalBusinessCase
      : governanceSteps.draftBusinessCase;
  return (
    draft.processStep === activeStep &&
    !draft.readyForReview &&
    draft.formState !== 100000003
  );
}

export function validateBusinessCaseDescription(draft: BusinessCaseDraft) {
  // EASi intentionally permits an incomplete Draft Business Case. These
  // fields become required when the case reaches its final-submission step.
  void draft;
  return {};
}

export function validateFinalBusinessCase(draft: BusinessCaseDraft) {
  const errors: Record<string, string> = {};
  const requireValue = (id: string, value: string, message: string) => {
    if (!value.trim()) errors[id] = message;
  };

  requireValue('requestName', draft.requestName, 'Enter the project name.');
  requireValue('requesterName', draft.requesterName, "Enter the requester's name.");
  requireValue(
    'businessOwnerName',
    draft.businessOwnerName,
    "Enter the Business Owner's name."
  );
  requireValue(
    'businessNeed',
    draft.businessNeed,
    'Tell us what the business or user need is.'
  );
  requireValue(
    'collaborationNeeded',
    draft.collaborationNeeded,
    'Tell us what collaboration or vendor engagement will support this work.'
  );
  requireValue(
    'currentProcess',
    draft.currentProcess,
    'Give us a summary of the current solution.'
  );
  requireValue(
    'cmsBenefit',
    draft.cmsBenefit,
    'Tell us how CMS will benefit from this effort.'
  );
  requireValue(
    'successCriteria',
    draft.successCriteria,
    'Tell us how you will determine whether this effort is successful.'
  );
  requireValue(
    'responseToGrtFeedback',
    draft.responseToGrtFeedback,
    "Tell us how you will respond to GRT recommendations, or enter 'N/A'."
  );

  for (const type of businessCaseSolutionTypes) {
    const solution = draft.solutions[type];
    const prefix = `${type}-`;
    requireValue(`${prefix}title`, solution.title, 'Enter a title for this solution.');
    requireValue(`${prefix}summary`, solution.summary, 'Tell us about this solution.');
    requireValue(
      `${prefix}acquisition`,
      solution.acquisitionApproach,
      'Tell us about the acquisition approach.'
    );
    if (!solution.securityApproved) {
      errors[`${prefix}security-approved`] =
        'Tell us whether this solution is approved by IT Security.';
    }
    if (
      solution.securityApproved === 'no' &&
      !solution.securityReviewStatus
    ) {
      errors[`${prefix}security-review`] =
        'Tell us whether this solution is being reviewed for approval.';
    }
    requireValue(
      `${prefix}zero-trust`,
      solution.zeroTrustAlignment,
      'Tell us how this solution aligns with Zero Trust principles.'
    );
    if (!solution.hostingType) {
      errors[`${prefix}hosting`] = 'Tell us how this solution will be hosted.';
    }
    if (
      (solution.hostingType === 'cloud' ||
        solution.hostingType === 'data-center') &&
      !solution.hostingLocation.trim()
    ) {
      errors[`${prefix}hosting-location`] =
        'Tell us where this solution will be hosted.';
    }
    if (solution.hostingType === 'cloud') {
      requireValue(
        `${prefix}cloud-strategy`,
        solution.cloudStrategy,
        'Tell us about the cloud or migration strategy.'
      );
      requireValue(
        `${prefix}cloud-service`,
        solution.cloudServiceType,
        'Tell us what type of cloud service will be used.'
      );
    }
    requireValue(
      `${prefix}user-interface`,
      solution.hasUserInterface,
      'Tell us whether this solution will have a user interface.'
    );
    requireValue(
      `${prefix}training`,
      solution.workforceTrainingRequirements,
      'Tell us whether workforce training will be required.'
    );
    requireValue(`${prefix}pros`, solution.pros, 'Tell us about the pros.');
    requireValue(`${prefix}cons`, solution.cons, 'Tell us about the cons.');
    solution.yearCosts.forEach((cost, index) => {
      const errorKey = `${prefix}year-${index + 1}`;
      if (!cost.trim()) {
        errors[errorKey] =
          `Enter the estimated lifecycle cost for year ${index + 1}.`;
      } else if (!Number.isFinite(Number(cost)) || Number(cost) < 0) {
        errors[errorKey] = 'Enter a valid cost of zero or more.';
      }
    });
    requireValue(
      `${prefix}cost-impact`,
      solution.costImpact,
      'Tell us about cost savings or avoidance.'
    );
  }

  return errors;
}
