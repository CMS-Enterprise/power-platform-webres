import assert from 'node:assert/strict';
import test from 'node:test';
import {
  additionalContactComponents,
  additionalContactRoles,
  governanceTeamsPresentChoices,
  requestTypeChoices
} from './choiceMappings.ts';

test('governance team presence uses its dedicated Dataverse option values', () => {
  assert.deepEqual(governanceTeamsPresentChoices, {
    yes: 216640000,
    no: 216640001
  });
});

test('request types use the Dataverse option values shown on the start screen', () => {
  assert.deepEqual(requestTypeChoices, {
    new: 971270000,
    change: 971270001,
    recompete: 971270002,
    shutdown: 100000001,
    other: 100000002
  });
});

test('additional contact choices use the Dataverse component and role option sets', () => {
  assert.ok(additionalContactComponents.some(([value]) => value === 971270006));
  assert.ok(additionalContactRoles.some(([value]) => value === 971270001));
  assert.equal(
    new Set(additionalContactComponents.map(([value]) => value)).size,
    additionalContactComponents.length
  );
  assert.equal(
    new Set(additionalContactRoles.map(([value]) => value)).size,
    additionalContactRoles.length
  );
});
