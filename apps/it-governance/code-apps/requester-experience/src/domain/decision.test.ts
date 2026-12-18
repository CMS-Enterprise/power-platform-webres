import assert from 'node:assert/strict';
import test from 'node:test';

import { decisionFromChoice, richTextToPlainText } from './decision.ts';

test('maps the current Request decision choices', () => {
  assert.equal(decisionFromChoice(971270000), 'issue-lcid');
  assert.equal(decisionFromChoice(971270001), 'not-governance');
  assert.equal(decisionFromChoice(971270002), 'not-approved');
  assert.equal(decisionFromChoice(971270003), 'closed');
  assert.equal(decisionFromChoice(undefined), undefined);
});

test('renders Dataverse rich text as safe readable plain text', () => {
  assert.equal(
    richTextToPlainText(
      '<div><p>Review costs &amp; scope.</p><ul><li>Update diagram</li></ul></div>'
    ),
    'Review costs & scope.\n• Update diagram'
  );
});
