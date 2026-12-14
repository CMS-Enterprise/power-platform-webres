import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatSystemRelationships,
  systemRelationshipOptions
} from './linkedSystems.ts';

test('linked system relationships use the generated Dataverse choices', () => {
  assert.equal(systemRelationshipOptions.length, 5);
  assert.deepEqual(
    systemRelationshipOptions.map(option => option.value),
    [971270000, 971270001, 971270002, 971270003, 971270004]
  );
  assert.match(
    formatSystemRelationships([971270000, 971270004]),
    /primarily supports.*Other/
  );
});
