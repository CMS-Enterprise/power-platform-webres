import assert from 'node:assert/strict';
import test from 'node:test';
import { requireData, requireSuccess } from './operationResult.ts';

test('returns data from a successful Dataverse operation', () => {
  assert.deepEqual(
    requireSuccess({ success: true, data: { id: '1' } }, 'Failed.'),
    { id: '1' }
  );
});

test('surfaces the Dataverse error from an unsuccessful operation', () => {
  assert.throws(
    () =>
      requireSuccess(
        {
          success: false,
          data: undefined,
          error: new Error('Invalid choice value')
        },
        'Save failed.'
      ),
    /Save failed\. Dataverse reported: Invalid choice value/
  );
});

test('rejects a successful response that omitted required data', () => {
  assert.throws(
    () =>
      requireData({ success: true, data: undefined }, 'No record returned.'),
    /No record returned/
  );
});
