import type { IntakeRequestType } from '../domain/intake';
import type {
  CmsSystemOption,
  LinkedSystem,
  SystemRelationship
} from '../domain/linkedSystems';
import type { New_systemintakes } from '../generated/models/New_systemintakesModel';
import type { New_systemlinks } from '../generated/models/New_systemlinksModel';
import { New_cedarsystemsService } from '../generated/services/New_cedarsystemsService';
import { New_systemintakesService } from '../generated/services/New_systemintakesService';
import { New_systemlinksService } from '../generated/services/New_systemlinksService';
import { requestTypeChoices } from './choiceMappings';
import { requireData, requireSuccess } from './operationResult';

function escapeFilterValue(value: string) {
  return value.replaceAll("'", "''");
}

function requestTypeFromValue(value: unknown): IntakeRequestType | '' {
  return (
    (Object.keys(requestTypeChoices) as IntakeRequestType[]).find(
      requestType => requestTypeChoices[requestType] === value
    ) ?? ''
  );
}

function toLinkedSystem(row: New_systemlinks): LinkedSystem {
  return {
    id: row.new_systemlinkid,
    systemId: row._new_cedarsystem_value ?? '',
    systemName: row.new_name,
    relationships: row.cr69a_systemrelationshiptypemulti,
    otherDescription: row.cr69a_othersystemdescription ?? ''
  };
}

export const linkedSystemsRepository = {
  async load(requestId: string) {
    const [requestResult, linksResult] = await Promise.all([
      New_systemintakesService.get<
        Pick<
          New_systemintakes,
          'cr69a_does_not_support_systems' | 'cr69a_requesttype'
        >
      >(requestId, {
        select: ['cr69a_does_not_support_systems', 'cr69a_requesttype']
      }),
      New_systemlinksService.getAll({
        select: [
          'new_systemlinkid',
          'new_name',
          '_new_cedarsystem_value',
          'cr69a_systemrelationshiptypemulti',
          'cr69a_othersystemdescription'
        ],
        filter: `_new_systemintake_value eq ${requestId} and statecode eq 0`,
        orderBy: ['new_name asc']
      })
    ]);

    const request = requireData(
      requestResult,
      'The request’s linked-system settings could not be loaded.'
    );
    const links = requireData(
      linksResult,
      'Linked systems could not be loaded.'
    );

    return {
      systems: links.map(toLinkedSystem),
      doesNotSupportSystems: Boolean(request.cr69a_does_not_support_systems),
      requestType: requestTypeFromValue(request.cr69a_requesttype)
    };
  },

  async searchSystems(searchTerm: string): Promise<CmsSystemOption[]> {
    const safeSearchTerm = escapeFilterValue(searchTerm.trim());
    const result = await New_cedarsystemsService.getAll({
      select: ['new_cedarsystemid', 'new_name', 'cr3ee_acronym'],
      filter: `statecode eq 0 and contains(new_name,'${safeSearchTerm}')`,
      orderBy: ['new_name asc'],
      top: 12
    });

    return requireData(result, 'CMS systems could not be searched.').map(
      system => ({
        id: system.new_cedarsystemid,
        name: system.new_name,
        acronym: system.cr3ee_acronym
      })
    );
  },

  async create(
    requestId: string,
    system: CmsSystemOption,
    relationships: SystemRelationship[],
    otherDescription: string
  ) {
    const result = await New_systemlinksService.create({
      new_name: system.name,
      'new_CedarSystem@odata.bind': `/new_cedarsystems(${system.id})`,
      'new_SystemIntake@odata.bind': `/new_systemintakes(${requestId})`,
      cr69a_systemrelationshiptypemulti: relationships,
      cr69a_othersystemdescription: otherDescription || undefined,
      statecode: 0
    });
    const created = requireData(result, 'The CMS system could not be linked.');

    requireSuccess(
      await New_systemintakesService.update(requestId, {
        cr69a_does_not_support_systems: false
      }),
      'The linked-system answer could not be updated.'
    );

    return toLinkedSystem({
      ...created,
      _new_cedarsystem_value: created._new_cedarsystem_value ?? system.id,
      new_name: created.new_name || system.name
    });
  },

  async remove(id: string) {
    requireSuccess(
      await New_systemlinksService.delete(id),
      'The linked system could not be removed.'
    );
  },

  async setDoesNotSupportSystems(requestId: string, value: boolean) {
    requireSuccess(
      await New_systemintakesService.update(requestId, {
        cr69a_does_not_support_systems: value
      }),
      'The linked-system answer could not be saved.'
    );
  }
};
