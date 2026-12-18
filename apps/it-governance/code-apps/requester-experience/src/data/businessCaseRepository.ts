import { getClient } from '@microsoft/power-apps/data';

import { dataSourcesInfo } from '../../.power/schemas/appschemas/dataSourcesInfo';
import {
  blankBusinessCaseSolution,
  businessCaseFormStateField,
  businessCaseSolutionTypes,
  businessCaseStateAfterSave,
  businessCaseSubmissionPayload,
  type BusinessCaseDraft,
  type BusinessCasePhase
} from '../domain/businessCase';
import {
  businessCaseSolutionFromDataverse,
  businessCaseSolutionToDataverse,
  hasBusinessCaseSolutionContent,
  type BusinessCaseSolutionRow
} from '../domain/businessCaseSolutionMapping';
import { governanceSteps } from '../domain/governanceWorkflow';
import { requireData, requireSuccess } from './operationResult';

const client = getClient(dataSourcesInfo);
const REQUESTS = 'new_systemintakes';
const SOLUTIONS = 'cr69a_businesscasesolutions';

type BusinessCaseRow = Record<string, unknown>;

function toBusinessCaseDraft(
  requestId: string,
  row: BusinessCaseRow,
  phase: BusinessCasePhase
): BusinessCaseDraft {
  return {
    requestId,
    requestName: String(row.new_name ?? ''),
    acronym: String(row.cr69a_projectacronym ?? ''),
    requesterName: String(
      row.cr69a_requestername ?? row.easi_requesterlegacy ?? ''
    ),
    businessOwnerName: String(
      row.cr69a_cmsbusinessownernamename ?? row.easi_businessownerlegacy ?? ''
    ),
    businessNeed: String(row.new_businessoruserneed ?? ''),
    collaborationNeeded: String(
      row.new_internalorexternalsupportneeded ?? ''
    ),
    currentProcess: String(row.new_currentprocess ?? ''),
    cmsBenefit: String(row.new_howwillcmsbenefit ?? ''),
    successCriteria: String(row.new_successcriteria ?? ''),
    responseToGrtFeedback: String(row.new_grt_feedback_implementation ?? ''),
    solutions: {
      preferred: blankBusinessCaseSolution('preferred'),
      'alternative-a': blankBusinessCaseSolution('alternative-a'),
      'alternative-b': blankBusinessCaseSolution('alternative-b')
    },
    formState: Number(
      (phase === 'final'
        ? row.easi_finalbusinesscasestate
        : row.easi_draftbusinesscasestate) ?? 100000000
    ),
    processStep: Number(
      row.new_admingovernanceprocessstep ?? governanceSteps.draft
    ),
    readyForReview: Boolean(row.cr69a_readyforreview),
    submittedOn: (phase === 'final'
      ? row.cr69a_finalbusinesscasesubmitteddate
      : row.cr69a_initialbusinesscasesubmitteddate)
      ? String(
          phase === 'final'
            ? row.cr69a_finalbusinesscasesubmitteddate
            : row.cr69a_initialbusinesscasesubmitteddate
        )
      : undefined
  };
}

export const businessCaseRepository = {
  async get(requestId: string, phase: BusinessCasePhase = 'draft') {
    const [result, solutionsResult] = await Promise.all([
      client.retrieveRecordAsync<BusinessCaseRow>(REQUESTS, requestId, {
        select: [
          'new_name',
          'cr69a_projectacronym',
          'cr69a_requestername',
          'easi_requesterlegacy',
          'cr69a_cmsbusinessownernamename',
          'easi_businessownerlegacy',
          'new_businessoruserneed',
          'new_internalorexternalsupportneeded',
          'new_currentprocess',
          'new_howwillcmsbenefit',
          'new_successcriteria',
          'new_grt_feedback_implementation',
          'easi_draftbusinesscasestate',
          'easi_finalbusinesscasestate',
          'new_admingovernanceprocessstep',
          'cr69a_readyforreview',
          'cr69a_initialbusinesscasesubmitteddate'
          ,'cr69a_finalbusinesscasesubmitteddate'
        ]
      }),
      client.retrieveMultipleRecordsAsync<BusinessCaseSolutionRow>(SOLUTIONS, {
        filter: `_new_request_value eq ${requestId} and statecode eq 0`,
        orderBy: ['createdon asc']
      })
    ]);

    const draft = toBusinessCaseDraft(
      requestId,
      requireData(result, 'The Business Case could not be loaded.'),
      phase
    );
    const solutionRows = requireData(
      solutionsResult,
      'Business Case solutions could not be loaded.'
    );
    for (const row of solutionRows) {
      const solution = businessCaseSolutionFromDataverse(row);
      draft.solutions[solution.type] = solution;
    }
    return draft;
  },

  async save(draft: BusinessCaseDraft, phase: BusinessCasePhase = 'draft') {
    const formStateField = businessCaseFormStateField(phase);
    requireSuccess(
      await client.updateRecordAsync(REQUESTS, draft.requestId, {
        new_businessoruserneed: draft.businessNeed,
        new_internalorexternalsupportneeded: draft.collaborationNeeded,
        new_currentprocess: draft.currentProcess,
        new_howwillcmsbenefit: draft.cmsBenefit,
        new_successcriteria: draft.successCriteria,
        new_grt_feedback_implementation: draft.responseToGrtFeedback,
        [formStateField]: businessCaseStateAfterSave(draft.formState)
      }),
      'Your Business Case changes could not be saved.'
    );

    for (const type of businessCaseSolutionTypes) {
      const solution = draft.solutions[type];
      if (!solution.id && !hasBusinessCaseSolutionContent(solution)) continue;

      const payload = businessCaseSolutionToDataverse(
        draft.requestId,
        solution
      );

      if (solution.id) {
        requireSuccess(
          await client.updateRecordAsync(
            SOLUTIONS,
            solution.id,
            payload
          ),
          `${type} solution could not be updated.`
        );
      } else {
        const created = requireData(
          await client.createRecordAsync<
            Record<string, unknown>,
            BusinessCaseSolutionRow
          >(
            SOLUTIONS,
            payload
          ),
          `${type} solution could not be created.`
        );
        solution.id = created.cr69a_businesscasesolutionid;
      }
    }
  },

  async submit(draft: BusinessCaseDraft, phase: BusinessCasePhase = 'draft') {
    await this.save(draft, phase);
    const submittedOn = new Date().toISOString();
    const submissionPayload = businessCaseSubmissionPayload(
      phase,
      submittedOn
    );
    requireSuccess(
      await client.updateRecordAsync(
        REQUESTS,
        draft.requestId,
        submissionPayload
      ),
      `Your ${phase === 'final' ? 'Final' : 'Draft'} Business Case could not be submitted.`
    );
  }
};
