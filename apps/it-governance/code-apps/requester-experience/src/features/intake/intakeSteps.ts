import type { IntakeStep } from '../../domain/intake';

export const intakeStepTitles: Record<IntakeStep, string> = {
  contact: 'Contact details',
  request: 'Request details',
  contract: 'Contract details',
  documents: 'Documents',
  review: 'Review and submit'
};

export const componentOptions = [
  'CCSQ',
  'CCIIO',
  'CM',
  'CMCS',
  'CMMI',
  'CPI',
  'OIT',
  'OFM',
  'CMS Wide',
  'Other'
];
