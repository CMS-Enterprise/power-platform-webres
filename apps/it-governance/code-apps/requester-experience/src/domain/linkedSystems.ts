import {
  New_systemlinkscr69a_systemrelationshiptypemulti,
  type New_systemlinkscr69a_systemrelationshiptypemulti as SystemRelationship
} from '../generated/models/New_systemlinksModel.ts';

export type { SystemRelationship };

export type CmsSystemOption = {
  id: string;
  name: string;
  acronym?: string;
};

export type LinkedSystem = {
  id: string;
  systemId: string;
  systemName: string;
  relationships: SystemRelationship[];
  otherDescription: string;
};

export const systemRelationshipOptions = Object.entries(
  New_systemlinkscr69a_systemrelationshiptypemulti
).map(([value, label]) => ({
  value: Number(value) as SystemRelationship,
  label
}));

export function formatSystemRelationships(relationships: SystemRelationship[]) {
  return relationships
    .map(
      relationship =>
        New_systemlinkscr69a_systemrelationshiptypemulti[relationship]
    )
    .join('; ');
}
