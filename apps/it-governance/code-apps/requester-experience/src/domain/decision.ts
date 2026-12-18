export type GovernanceDecision =
  | 'issue-lcid'
  | 'not-governance'
  | 'not-approved'
  | 'closed';

export type RequestDecision = {
  requestId: string;
  requestName: string;
  decision?: GovernanceDecision;
  decisionDate?: string;
  decisionReason: string;
  nextSteps: string;
  lcid?: {
    id: string;
    value: string;
    issuedOn?: string;
    expiresOn?: string;
    scope: string;
    status?: 'issued' | 'expired';
  };
};

const decisionsByChoice: Record<number, GovernanceDecision> = {
  971270000: 'issue-lcid',
  971270001: 'not-governance',
  971270002: 'not-approved',
  971270003: 'closed'
};

export const decisionLabels: Record<GovernanceDecision, string> = {
  'issue-lcid': 'Life Cycle ID issued',
  'not-governance': 'Not an IT Governance request',
  'not-approved': 'Not approved by the Governance Review Board',
  closed: 'Request closed'
};

export function decisionFromChoice(value: unknown) {
  return decisionsByChoice[Number(value)];
}

export function richTextToPlainText(value: unknown) {
  return String(value ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
