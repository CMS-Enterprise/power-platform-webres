import {
  blankBusinessCaseSolution,
  businessCaseSolutionTypes,
  type BusinessCaseSolutionDraft,
  type BusinessCaseSolutionType
} from './businessCase.ts';

export type BusinessCaseSolutionRow = Record<string, unknown> & {
  cr69a_businesscasesolutionid: string;
};

const solutionChoices: Record<BusinessCaseSolutionType, number> = {
  preferred: 971270000,
  'alternative-a': 971270001,
  'alternative-b': 971270002
};

const securityApprovalChoices = { yes: 971270000, no: 971270001 } as const;
const hostingChoices = {
  cloud: 971270000,
  'data-center': 971270001,
  none: 971270002
} as const;

function choiceKey<T extends Record<string, number>>(
  choices: T,
  value: unknown
): keyof T | '' {
  return (
    (Object.keys(choices) as Array<keyof T>).find(
      key => choices[key] === value
    ) ?? ''
  );
}

function solutionTypeFromChoice(value: unknown): BusinessCaseSolutionType {
  return (
    businessCaseSolutionTypes.find(type => solutionChoices[type] === value) ??
    'preferred'
  );
}

function numberOrUndefined(value: string) {
  return value.trim() ? Number(value) : undefined;
}

export function businessCaseSolutionFromDataverse(
  row: BusinessCaseSolutionRow
): BusinessCaseSolutionDraft {
  const type = solutionTypeFromChoice(row.cr69a_solution_type);
  return {
    ...blankBusinessCaseSolution(type),
    id: row.cr69a_businesscasesolutionid,
    title: String(row.cr69a_solutiontitle ?? ''),
    summary: String(row.cr69a_sumary ?? ''),
    acquisitionApproach: String(row.cr69a_acquisitionapproachmulti ?? ''),
    targetContractAward: String(row.cr69a_targetcontractaward ?? '').slice(0, 10),
    targetDevelopmentCompletion: String(
      row.cr69a_targetcompletionofdevelopmentwork ?? ''
    ).slice(0, 10),
    securityApproved: choiceKey(
      securityApprovalChoices,
      row.cr69a_approvedforuseatcms
    ),
    securityReviewStatus: String(
      row.cr69a_securityisbeingreviewed ?? ''
    ) as BusinessCaseSolutionDraft['securityReviewStatus'],
    zeroTrustAlignment: String(row.cr69a_zerotrustprinciplealignment ?? ''),
    hostingType: choiceKey(
      hostingChoices,
      row.cr69a_doyouneedtohostyoursolution
    ),
    hostingLocation: String(row.cr69a_hostinglocation ?? ''),
    cloudStrategy: String(row.cr69a_cloudhostingstrategy ?? ''),
    cloudServiceType: String(row.cr69a_hostingcloudservicetype ?? ''),
    hasUserInterface: String(row.cr69a_hasui ?? ''),
    workforceTrainingRequirements: String(
      row.cr69a_workforcetrainingrequirements ?? ''
    ),
    pros: String(row.cr69a_prosmulti ?? ''),
    cons: String(row.cr69a_consmulti ?? ''),
    yearCosts: [
      String(row.new_fy1costperyear ?? ''),
      String(row.new_fy2costperyear ?? ''),
      String(row.new_fy3costperyear ?? ''),
      String(row.new_fy4costperyear ?? ''),
      String(row.new_fy5costperyear ?? '')
    ],
    costImpact: String(row.cr69a_costimpact ?? '')
  };
}

export function hasBusinessCaseSolutionContent(
  solution: BusinessCaseSolutionDraft
) {
  return Object.entries(solution).some(([key, value]) => {
    if (key === 'type' || key === 'id') return false;
    return Array.isArray(value) ? value.some(Boolean) : Boolean(value);
  });
}

export function businessCaseSolutionToDataverse(
  requestId: string,
  solution: BusinessCaseSolutionDraft
) {
  return {
    cr69a_solutiontitle: solution.title || `${solution.type} solution`,
    cr69a_solution_type: solutionChoices[solution.type],
    cr69a_sumary: solution.summary,
    cr69a_acquisitionapproachmulti: solution.acquisitionApproach,
    cr69a_targetcontractaward: solution.targetContractAward || undefined,
    cr69a_targetcompletionofdevelopmentwork:
      solution.targetDevelopmentCompletion || undefined,
    cr69a_approvedforuseatcms:
      securityApprovalChoices[solution.securityApproved as 'yes' | 'no'],
    cr69a_securityisbeingreviewed:
      solution.securityApproved === 'no'
        ? solution.securityReviewStatus
        : null,
    cr69a_zerotrustprinciplealignment: solution.zeroTrustAlignment,
    cr69a_doyouneedtohostyoursolution:
      hostingChoices[
        solution.hostingType as 'cloud' | 'data-center' | 'none'
      ],
    cr69a_hostinglocation:
      solution.hostingType === 'cloud' ||
      solution.hostingType === 'data-center'
        ? solution.hostingLocation
        : null,
    cr69a_cloudhostingstrategy:
      solution.hostingType === 'cloud' ? solution.cloudStrategy : null,
    cr69a_hostingcloudservicetype:
      solution.hostingType === 'cloud'
        ? solution.cloudServiceType
        : null,
    cr69a_hasui: solution.hasUserInterface,
    cr69a_workforcetrainingrequirements:
      solution.workforceTrainingRequirements,
    cr69a_prosmulti: solution.pros,
    cr69a_consmulti: solution.cons,
    new_fy1costperyear: numberOrUndefined(solution.yearCosts[0]),
    new_fy2costperyear: numberOrUndefined(solution.yearCosts[1]),
    new_fy3costperyear: numberOrUndefined(solution.yearCosts[2]),
    new_fy4costperyear: numberOrUndefined(solution.yearCosts[3]),
    new_fy5costperyear: numberOrUndefined(solution.yearCosts[4]),
    cr69a_costimpact: solution.costImpact,
    'new_Request@odata.bind': `/new_systemintakes(${requestId})`
  };
}
