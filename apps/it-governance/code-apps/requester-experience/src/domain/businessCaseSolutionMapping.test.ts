import assert from 'node:assert/strict';
import test from 'node:test';

import { blankBusinessCaseSolution } from './businessCase.ts';
import {
  businessCaseSolutionFromDataverse,
  businessCaseSolutionToDataverse,
  hasBusinessCaseSolutionContent
} from './businessCaseSolutionMapping.ts';

test('maps current Dataverse solution fields and choices into the domain', () => {
  const solution = businessCaseSolutionFromDataverse({
    cr69a_businesscasesolutionid: 'solution-1',
    cr69a_solution_type: 971270001,
    cr69a_solutiontitle: 'Alternative platform',
    cr69a_approvedforuseatcms: 971270001,
    cr69a_securityisbeingreviewed: 'NOT_SURE',
    cr69a_zerotrustprinciplealignment: 'Uses least privilege.',
    cr69a_doyouneedtohostyoursolution: 971270000,
    cr69a_hostinglocation: 'CMS Azure',
    cr69a_cloudhostingstrategy: 'Incremental migration',
    cr69a_hostingcloudservicetype: 'PaaS',
    cr69a_hasui: 'Internal UI',
    cr69a_workforcetrainingrequirements: 'Role-based training',
    cr69a_targetcontractaward: '2027-02-03T00:00:00Z',
    new_fy1costperyear: 1200
  });

  assert.equal(solution.type, 'alternative-a');
  assert.equal(solution.securityApproved, 'no');
  assert.equal(solution.securityReviewStatus, 'NOT_SURE');
  assert.equal(solution.hostingType, 'cloud');
  assert.equal(solution.hostingLocation, 'CMS Azure');
  assert.equal(solution.targetContractAward, '2027-02-03');
  assert.equal(solution.yearCosts[0], '1200');
});

test('maps solution choices and the direct Request relationship to Dataverse', () => {
  const solution = {
    ...blankBusinessCaseSolution('preferred'),
    title: 'Preferred platform',
    securityApproved: 'no' as const,
    securityReviewStatus: 'YES' as const,
    hostingType: 'cloud' as const,
    hostingLocation: 'AWS East',
    cloudStrategy: 'Cloud first',
    cloudServiceType: 'SaaS',
    yearCosts: ['100.50', '', '300', '', ''] as [
      string,
      string,
      string,
      string,
      string
    ]
  };

  const payload = businessCaseSolutionToDataverse('request-1', solution);
  assert.equal(payload.cr69a_solution_type, 971270000);
  assert.equal(payload.cr69a_approvedforuseatcms, 971270001);
  assert.equal(payload.cr69a_securityisbeingreviewed, 'YES');
  assert.equal(payload.cr69a_doyouneedtohostyoursolution, 971270000);
  assert.equal(payload.new_fy1costperyear, 100.5);
  assert.equal(payload.new_fy2costperyear, undefined);
  assert.equal(payload['new_Request@odata.bind'], '/new_systemintakes(request-1)');
});

test('dependent security and cloud values are cleared when no longer applicable', () => {
  const payload = businessCaseSolutionToDataverse('request-1', {
    ...blankBusinessCaseSolution('preferred'),
    securityApproved: 'yes',
    securityReviewStatus: 'YES',
    hostingType: 'none',
    hostingLocation: 'Old location',
    cloudStrategy: 'Old strategy',
    cloudServiceType: 'Old service'
  });

  assert.equal(payload.cr69a_securityisbeingreviewed, null);
  assert.equal(payload.cr69a_hostinglocation, null);
  assert.equal(payload.cr69a_cloudhostingstrategy, null);
  assert.equal(payload.cr69a_hostingcloudservicetype, null);
});

test('blank alternatives are not persisted', () => {
  assert.equal(
    hasBusinessCaseSolutionContent(blankBusinessCaseSolution('alternative-b')),
    false
  );
});
