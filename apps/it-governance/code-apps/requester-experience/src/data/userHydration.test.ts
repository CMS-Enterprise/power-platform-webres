import assert from 'node:assert/strict';
import test from 'node:test';
import { blankDraft } from '../domain/intake.ts';
import { applyUserNames } from './userHydration.ts';

test('rehydrates primary and additional contact names from saved lookup IDs', () => {
  const draft = {
    ...blankDraft('request-id'),
    requesterId: 'requester-id',
    businessOwnerId: 'owner-id',
    productManagerId: 'manager-id',
    contacts: [
      {
        userId: 'contact-id',
        name: '',
        component: '971270006',
        roles: ['971270001']
      }
    ]
  };
  const hydrated = applyUserNames(draft, [
    { systemuserid: 'requester-id', fullname: 'Request Person' },
    { systemuserid: 'owner-id', fullname: 'Business Owner' },
    { systemuserid: 'manager-id', fullname: 'Product Manager' },
    { systemuserid: 'contact-id', fullname: 'Additional Contact' }
  ]);
  assert.equal(hydrated.requesterName, 'Request Person');
  assert.equal(hydrated.businessOwnerName, 'Business Owner');
  assert.equal(hydrated.productManagerName, 'Product Manager');
  assert.equal(hydrated.contacts[0]?.name, 'Additional Contact');
});
