import type { IntakeDraft } from '../domain/intake';

export type IntakeUser = {
  systemuserid: string;
  fullname?: string;
  internalemailaddress?: string;
};

export function applyUserNames(
  draft: IntakeDraft,
  users: IntakeUser[]
): IntakeDraft {
  const usersById = new Map(users.map(user => [user.systemuserid, user]));
  return {
    ...draft,
    requesterName:
      usersById.get(draft.requesterId)?.fullname ?? draft.requesterName,
    businessOwnerName:
      usersById.get(draft.businessOwnerId)?.fullname ?? draft.businessOwnerName,
    productManagerName:
      usersById.get(draft.productManagerId)?.fullname ??
      draft.productManagerName,
    contacts: draft.contacts.map(contact => ({
      ...contact,
      name: usersById.get(contact.userId)?.fullname ?? contact.name
    }))
  };
}
