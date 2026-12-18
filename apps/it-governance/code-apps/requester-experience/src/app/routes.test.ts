import assert from 'node:assert/strict';
import test from 'node:test';

import { parseRoute } from './routes.ts';

test('parses governance task routes without losing the request ID', () => {
  assert.deepEqual(parseRoute('#/request/request-123/tasks'), {
    name: 'task-list',
    requestId: 'request-123'
  });
  assert.deepEqual(parseRoute('#/request/request-123/tasks/decision'), {
    name: 'decision',
    requestId: 'request-123'
  });
  assert.deepEqual(parseRoute('#/request/request-123/tasks/grt-preparation'), {
    name: 'grt-preparation',
    requestId: 'request-123'
  });
  assert.deepEqual(parseRoute('#/request/request-123/tasks/grb-preparation'), {
    name: 'grb-preparation',
    requestId: 'request-123'
  });
});

test('parses intake and Business Case routes', () => {
  assert.deepEqual(parseRoute('#/request/request-123/contact'), {
    name: 'intake',
    requestId: 'request-123',
    step: 'contact'
  });
  assert.deepEqual(parseRoute('#/request/request-123/business-case/review'), {
    name: 'business-case',
    requestId: 'request-123',
    step: 'review'
  });
  assert.deepEqual(
    parseRoute('#/request/request-123/final-business-case/confirmation'),
    {
      name: 'final-business-case-confirmation',
      requestId: 'request-123'
    }
  );
});

test('falls back safely for unknown and incomplete routes', () => {
  assert.deepEqual(parseRoute(''), { name: 'dashboard' });
  assert.deepEqual(parseRoute('#/request'), { name: 'dashboard' });
  assert.deepEqual(parseRoute('#/request/request-123/not-a-page'), {
    name: 'dashboard'
  });
});
