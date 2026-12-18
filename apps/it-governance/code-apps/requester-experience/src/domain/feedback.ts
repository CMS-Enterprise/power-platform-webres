export type FeedbackTarget = 'intake' | 'draft-business-case' | 'final-business-case' | 'general';

export type RequestFeedbackItem = {
  id: string;
  createdOn: string;
  target: FeedbackTarget;
  changesNeeded: string;
  additionalInformation: string;
  completed: boolean;
};

const targetByChoice: Record<number, FeedbackTarget> = {
  971270000: 'intake',
  971270001: 'draft-business-case',
  971270002: 'final-business-case',
  971270003: 'general'
};

export const feedbackTargetLabels: Record<FeedbackTarget, string> = {
  intake: 'Intake Request form',
  'draft-business-case': 'Draft Business Case',
  'final-business-case': 'Final Business Case',
  general: 'General request feedback'
};

export type EditRequestRow = Record<string, unknown> & {
  cr69a_editrequestid: string;
};

export function toRequestFeedback(row: EditRequestRow): RequestFeedbackItem {
  const targetChoice = Number(row.cr69a_whichformneedsedits);

  return {
    id: row.cr69a_editrequestid,
    createdOn: String(row.createdon ?? ''),
    target: targetByChoice[targetChoice] ?? 'general',
    changesNeeded: String(row.cr3ee_changes_needed ?? ''),
    additionalInformation: String(row.cr3ee_additionalinformation ?? ''),
    completed: Boolean(row.new_completed)
  };
}

export function hasIntakeFeedback(feedback: RequestFeedbackItem[]) {
  return feedback.some(item => item.target === 'intake');
}
