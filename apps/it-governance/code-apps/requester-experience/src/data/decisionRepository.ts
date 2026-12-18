import { getClient } from '@microsoft/power-apps/data';

import { dataSourcesInfo } from '../../.power/schemas/appschemas/dataSourcesInfo';
import {
  decisionFromChoice,
  richTextToPlainText,
  type RequestDecision
} from '../domain/decision';
import { requireData } from './operationResult';

const client = getClient(dataSourcesInfo);
const REQUESTS = 'new_systemintakes';
const LIFE_CYCLE_IDS = 'cr69a_lifecycleidses';

type RequestRow = Record<string, unknown>;
type LifeCycleIdRow = Record<string, unknown> & {
  cr69a_lifecycleidsid: string;
};

export const decisionRepository = {
  async get(requestId: string): Promise<RequestDecision> {
    const requestResult = await client.retrieveRecordAsync<RequestRow>(
      REQUESTS,
      requestId,
      {
        select: [
          'new_name',
          'easi_decision',
          'cr3ee_decisiondate',
          'cr3ee_decisionreason',
          'cr3ee_nextsteps',
          '_cr69a_lcid_value'
        ]
      }
    );
    const row = requireData(
      requestResult,
      'The governance decision could not be loaded.'
    );
    const lcidId = String(row._cr69a_lcid_value ?? '');
    const decision: RequestDecision = {
      requestId,
      requestName: String(row.new_name ?? ''),
      decision: decisionFromChoice(row.easi_decision),
      decisionDate: row.cr3ee_decisiondate
        ? String(row.cr3ee_decisiondate)
        : undefined,
      decisionReason: richTextToPlainText(row.cr3ee_decisionreason),
      nextSteps: richTextToPlainText(row.cr3ee_nextsteps)
    };

    if (!lcidId) return decision;

    const lcidResult = await client.retrieveRecordAsync<LifeCycleIdRow>(
      LIFE_CYCLE_IDS,
      lcidId,
      {
        select: [
          'cr69a_lifecycleidsid',
          'cr69a_lcid',
          'cr69a_issuedat',
          'cr69a_lcidexpiresat',
          'cr3ee_scope',
          'cr3ee_lcidstatus'
        ]
      }
    );
    const lcid = requireData(lcidResult, 'The Life Cycle ID could not be loaded.');
    decision.lcid = {
      id: lcid.cr69a_lifecycleidsid,
      value: String(lcid.cr69a_lcid ?? ''),
      issuedOn: lcid.cr69a_issuedat ? String(lcid.cr69a_issuedat) : undefined,
      expiresOn: lcid.cr69a_lcidexpiresat
        ? String(lcid.cr69a_lcidexpiresat)
        : undefined,
      scope: richTextToPlainText(lcid.cr3ee_scope),
      status:
        lcid.cr3ee_lcidstatus === 216640000
          ? 'issued'
          : lcid.cr3ee_lcidstatus === 216640001
            ? 'expired'
            : undefined
    };
    return decision;
  }
};
