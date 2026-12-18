export const steps = [
  'contact',
  'request',
  'contract',
  'documents',
  'review'
] as const;
export type IntakeStep = (typeof steps)[number];

export type IntakeRequestType =
  | 'new'
  | 'change'
  | 'recompete'
  | 'shutdown'
  | 'other';

export type ContactDraft = {
  id?: string;
  userId: string;
  name: string;
  component: string;
  roles: string[];
};
export type FundingDraft = {
  id?: string;
  projectNumber: string;
  investments: string;
};
export type DocumentDraft = { id: string; name: string; createdOn?: string };

export type IntakeDraft = {
  id: string;
  name: string;
  acronym: string;
  requestType: IntakeRequestType | '';
  requesterName: string;
  requesterId: string;
  requesterComponent: string;
  businessOwnerName: string;
  businessOwnerId: string;
  businessOwnerComponent: string;
  productManagerName: string;
  productManagerId: string;
  productManagerComponent: string;
  governanceTeamsPresent: string;
  governanceTeams: string[];
  contacts: ContactDraft[];
  businessNeed: string;
  proposedSolution: string;
  priorityAlignment: string;
  currentStage: string;
  eaSupport: string;
  usesAi: string;
  usesSoftware: string;
  acquisitionMethods: string[];
  existingFunding: string;
  fundingSources: FundingDraft[];
  contractStatus: string;
  contractor: string;
  contractNumber: string;
  contractStart: string;
  contractEnd: string;
  currentSpending: string;
  currentItPercent: string;
  plannedSpending: string;
  plannedItPercent: string;
  documents: DocumentDraft[];
  formState: number;
  modifiedOn?: string;
  submittedOn?: string;
};

export const blankDraft = (id = ''): IntakeDraft => ({
  id,
  name: '',
  acronym: '',
  requestType: '',
  requesterName: '',
  requesterId: '',
  requesterComponent: '',
  businessOwnerName: '',
  businessOwnerId: '',
  businessOwnerComponent: '',
  productManagerName: '',
  productManagerId: '',
  productManagerComponent: '',
  governanceTeamsPresent: '',
  governanceTeams: [],
  contacts: [],
  businessNeed: '',
  proposedSolution: '',
  priorityAlignment: '',
  currentStage: '',
  eaSupport: '',
  usesAi: '',
  usesSoftware: '',
  acquisitionMethods: [],
  existingFunding: '',
  fundingSources: [],
  contractStatus: '',
  contractor: '',
  contractNumber: '',
  contractStart: '',
  contractEnd: '',
  currentSpending: '',
  currentItPercent: '',
  plannedSpending: '',
  plannedItPercent: '',
  documents: [],
  formState: 100000000
});

export const formStateAfterSave = (formState: number) =>
  formState === 100000002 ? 100000002 : 100000001;

export const isEditable = (draft: IntakeDraft) =>
  draft.formState === 100000002 ||
  (draft.formState !== 100000003 && !draft.submittedOn);

export function validateStep(
  step: IntakeStep,
  d: IntakeDraft
): Record<string, string> {
  const e: Record<string, string> = {};
  const required = (key: keyof IntakeDraft, label: string) => {
    if (!String(d[key] ?? '').trim()) e[String(key)] = `${label} is required.`;
  };
  if (step === 'contact') {
    required('requesterId', 'Requester');
    required('requesterComponent', 'Requester component');
    required('businessOwnerId', 'Business owner');
    required('businessOwnerComponent', 'Business owner component');
    required('productManagerId', 'Product manager');
    required('productManagerComponent', 'Product manager component');
    d.contacts.forEach((c, i) => {
      if (!c.userId)
        e[`contact-${i}`] =
          'Select a valid Dataverse user for each additional contact.';
      if (!c.component)
        e[`contact-component-${i}`] =
          'Select a component for each additional contact.';
      if (!c.roles.length)
        e[`contact-roles-${i}`] =
          'Select at least one role for each additional contact.';
    });
    required('governanceTeamsPresent', 'Governance team answer');
    if (d.governanceTeamsPresent === 'yes' && !d.governanceTeams.length)
      e.governanceTeams = 'Select at least one governance team.';
  }
  if (step === 'request') {
    required('name', 'Project or request name');
    required('requestType', 'Request type');
    required('businessNeed', 'Business need');
    required('proposedSolution', 'Proposed solution');
    required('priorityAlignment', 'Organizational priority alignment');
    required('currentStage', 'Current stage');
    required('eaSupport', 'Enterprise Architecture support');
    required('usesAi', 'AI technologies answer');
    required('usesSoftware', 'Software products answer');
    if (d.usesSoftware !== 'no' && !d.acquisitionMethods.length)
      e.acquisitionMethods = 'Select at least one acquisition method.';
  }
  if (step === 'contract') {
    required('existingFunding', 'Existing funding answer');
    required('contractStatus', 'Contract status');
    if (d.existingFunding === 'yes' && !d.fundingSources.length)
      e.fundingSources = 'Add at least one funding source.';
    if (d.contractStatus === 'have') {
      required('contractor', 'Contractor');
      required('contractNumber', 'Contract number');
    }
    for (const key of ['currentItPercent', 'plannedItPercent'] as const) {
      const n = Number(d[key]);
      if (d[key] && (Number.isNaN(n) || n < 0 || n > 100))
        e[key] = 'Enter a percentage from 0 through 100.';
    }
  }
  return e;
}

export const validateAll = (d: IntakeDraft) =>
  Object.assign({}, ...steps.slice(0, 3).map(s => validateStep(s, d)));
