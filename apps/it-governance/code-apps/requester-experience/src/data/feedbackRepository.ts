import { getClient } from '@microsoft/power-apps/data';

import { dataSourcesInfo } from '../../.power/schemas/appschemas/dataSourcesInfo';
import {
  toRequestFeedback,
  type EditRequestRow
} from '../domain/feedback';
import { requireData } from './operationResult';

const client = getClient(dataSourcesInfo);
const EDIT_REQUESTS = 'cr69a_editrequests';

export const feedbackRepository = {
  async listForRequest(requestId: string) {
    const result = await client.retrieveMultipleRecordsAsync<EditRequestRow>(
      EDIT_REQUESTS,
      {
        select: [
          'cr69a_editrequestid',
          'cr69a_whichformneedsedits',
          'cr3ee_changes_needed',
          'cr3ee_additionalinformation',
          'new_completed',
          'createdon'
        ],
        filter: `_cr69a_systemintake_value eq ${requestId}`,
        orderBy: ['createdon desc']
      }
    );

    return requireData(result, 'Request feedback could not be loaded.').map(
      toRequestFeedback
    );
  }
};
