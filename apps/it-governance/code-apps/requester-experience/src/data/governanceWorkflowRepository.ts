import { getClient } from '@microsoft/power-apps/data';

import { dataSourcesInfo } from '../../.power/schemas/appschemas/dataSourcesInfo';
import type { GovernanceWorkflowSummary } from '../domain/governanceWorkflow';
import { decisionFromChoice } from '../domain/decision';
import { requireData } from './operationResult';

const client = getClient(dataSourcesInfo);
const REQUESTS = 'new_systemintakes';

type WorkflowRow = Record<string, unknown>;

function toWorkflowSummary(row: WorkflowRow): GovernanceWorkflowSummary {
  return {
    processStep: Number(row.new_admingovernanceprocessstep ?? 971270006),
    draftBusinessCaseState: Number(
      row.easi_draftbusinesscasestate ?? 100000000
    ),
    finalBusinessCaseState: Number(
      row.easi_finalbusinesscasestate ?? 100000000
    ),
    readyForReview: Boolean(row.cr69a_readyforreview),
    grtMeetingDate: row.cr69a_grtmeetingdate
      ? String(row.cr69a_grtmeetingdate)
      : undefined,
    grbReviewDate: row.cr69a_grbreviewmeetingdate
      ? String(row.cr69a_grbreviewmeetingdate)
      : undefined,
    grbReviewType:
      row.cr69a_grbreviewtype === 971270000
        ? 'standard'
        : row.cr69a_grbreviewtype === 971270001
          ? 'async'
          : undefined,
    decision: decisionFromChoice(row.easi_decision),
    initialBusinessCaseSubmittedOn: row.cr69a_initialbusinesscasesubmitteddate
      ? String(row.cr69a_initialbusinesscasesubmitteddate)
      : undefined,
    finalBusinessCaseSubmittedOn: row.cr69a_finalbusinesscasesubmitteddate
      ? String(row.cr69a_finalbusinesscasesubmitteddate)
      : undefined
  };
}

export const governanceWorkflowRepository = {
  async get(requestId: string) {
    const result = await client.retrieveRecordAsync<WorkflowRow>(
      REQUESTS,
      requestId,
      {
        select: [
          'new_admingovernanceprocessstep',
          'easi_draftbusinesscasestate',
          'easi_finalbusinesscasestate',
          'cr69a_readyforreview',
          'cr69a_grtmeetingdate',
          'cr69a_grbreviewmeetingdate',
          'cr69a_grbreviewtype',
          'easi_decision',
          'cr69a_initialbusinesscasesubmitteddate',
          'cr69a_finalbusinesscasesubmitteddate'
        ]
      }
    );

    return toWorkflowSummary(
      requireData(result, 'The governance workflow could not be loaded.')
    );
  }
};
