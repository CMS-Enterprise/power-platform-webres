import {
  deserializeMultiSelectPicklistFields,
  getClient,
  serializeMultiSelectPicklistFields
} from '@microsoft/power-apps/data';
import { getContext } from '@microsoft/power-apps/app';
import { dataSourcesInfo } from '../../.power/schemas/appschemas/dataSourcesInfo';
import type {
  IntakeDraft,
  ContactDraft,
  FundingDraft,
  DocumentDraft,
  IntakeRequestType
} from '../domain/intake';
import { blankDraft, formStateAfterSave } from '../domain/intake';
import { requireData, requireSuccess } from './operationResult';
import {
  governanceTeamsPresentChoices,
  requestTypeChoices
} from './choiceMappings';
import { applyUserNames, type IntakeUser } from './userHydration';

const client = getClient(dataSourcesInfo);
const REQUESTS = 'new_systemintakes';
const CONTACTS = 'cr69a_additionalcontacts';
const FUNDING = 'cr69a_fundingsourceses';
const DOCUMENTS = 'cr69a_documents';
const USERS = 'systemusers';
const requestMultiSelectFields = [
  'cr69a_howwillthesoftwarebeacquired',
  'new_requestcollaboratortype'
] as const;
const contactMultiSelectFields = ['cr69a_role'] as const;

const yesNo = { yes: 971270000, no: 971270001 } as const;
const stages: Record<string, number> = {
  idea: 971270000,
  research: 971270001,
  development: 971270002,
  operations: 971270003,
  recompete: 971270004,
  services: 971270005
};
const software: Record<string, number> = {
  yes: 971270000,
  no: 971270001,
  unsure: 971270002
};
const acquisition: Record<string, number> = {
  contractor: 971270000,
  ela: 971270001,
  government: 971270002,
  unknown: 971270003,
  other: 971270004
};
const contracts: Record<string, number> = {
  have: 216640000,
  progress: 216640001,
  notStarted: 216640002,
  notNeeded: 216640003,
  unknown: 216640004
};
const teams: Record<string, number> = {
  trb: 100000000,
  ispg: 100000001,
  ea: 100000002
};
const components: Record<string, number> = {
  CCSQ: 100000000,
  CCIIO: 100000001,
  CM: 100000002,
  CMCS: 100000003,
  CMMI: 100000004,
  OFM: 100000005,
  OIT: 100000006,
  CPI: 100000008,
  'CMS Wide': 100000009,
  Other: 100000026
};

type RequestRow = Record<string, unknown> & { new_systemintakeid: string };
type RelatedRow = Record<string, unknown>;

const numberOrUndefined = (value: string) =>
  value.trim() ? Number(value) : undefined;
const reverse = (map: Record<string, number>, value: unknown) =>
  Object.keys(map).find(k => map[k] === value) ?? '';
function toDraft(row: RequestRow): IntakeDraft {
  return {
    ...blankDraft(row.new_systemintakeid),
    id: row.new_systemintakeid,
    name: String(row.new_name ?? ''),
    acronym: String(row.cr69a_projectacronym ?? ''),
    requestType: reverse(
      requestTypeChoices,
      row.cr69a_requesttype
    ) as IntakeDraft['requestType'],
    requesterName: String(
      row.cr69a_requestername ?? row.easi_requesterlegacy ?? ''
    ),
    requesterId: String(row._cr69a_requester_value ?? ''),
    requesterComponent: reverse(components, row.new_requestercomponent),
    businessOwnerName: String(
      row.cr69a_cmsbusinessownernamename ?? row.easi_businessownerlegacy ?? ''
    ),
    businessOwnerId: String(row._cr69a_cmsbusinessownername_value ?? ''),
    businessOwnerComponent: reverse(
      components,
      row.new_cmsbusinessownercomponent
    ),
    productManagerName: String(
      row.cr69a_cmsprojectproductmanagername ??
        row.easi_productmanagerlegacy ??
        ''
    ),
    productManagerId: String(row._cr69a_cmsprojectproductmanager_value ?? ''),
    productManagerComponent: reverse(
      components,
      row.new_cmsproductmanagercomponent
    ),
    governanceTeamsPresent:
      row.cr3ee_governanceteamsarepresent_choice ===
      governanceTeamsPresentChoices.yes
        ? 'yes'
        : row.cr3ee_governanceteamsarepresent_choice ===
            governanceTeamsPresentChoices.no
          ? 'no'
          : '',
    governanceTeams: Array.isArray(row.new_requestcollaboratortype)
      ? (row.new_requestcollaboratortype as number[])
          .map(v => reverse(teams, v))
          .filter(Boolean)
      : [],
    businessNeed: String(row.cr3ee_business_need_multi ?? ''),
    proposedSolution: String(row.cr3ee_proposedsolution ?? ''),
    priorityAlignment: String(row.new_organizationalpriorityalignment ?? ''),
    currentStage: reverse(stages, row.cr69a_current_process_status),
    eaSupport:
      row.cr69a_enterprise_architecture_support === 971270000
        ? 'yes'
        : row.cr69a_enterprise_architecture_support === 971270001
          ? 'no'
          : '',
    usesAi:
      row.cr69a_ai_technologies_used === 971270000
        ? 'yes'
        : row.cr69a_ai_technologies_used === 971270001
          ? 'no'
          : '',
    usesSoftware: reverse(software, row.cr69a_software_products),
    acquisitionMethods: Array.isArray(row.cr69a_howwillthesoftwarebeacquired)
      ? (row.cr69a_howwillthesoftwarebeacquired as number[])
          .map(v => reverse(acquisition, v))
          .filter(Boolean)
      : [],
    existingFunding:
      row.cr3ee_existingfunding_choice === 971270000
        ? 'yes'
        : row.cr3ee_existingfunding_choice === 971270001
          ? 'no'
          : '',
    contractStatus: reverse(contracts, row.cr3ee_contractstatus),
    contractor: String(row.cr69a_current_project_contractors ?? ''),
    contractNumber: String(row.cr69a_contract_number ?? ''),
    contractStart: String(row.cr69a_periodofperformancestart ?? '').slice(
      0,
      10
    ),
    contractEnd: String(row.cr69a_period_of_performance_end ?? '').slice(0, 10),
    currentSpending: String(row.cr3ee_currentannualspending ?? ''),
    currentItPercent: String(row.cr3ee_annualspendingitpercentage ?? ''),
    plannedSpending: String(row.cr3ee_plannedannualspendingoffirstyear ?? ''),
    plannedItPercent: String(row.cr3ee_itpercentageofy1annualspending ?? ''),
    formState: Number(row.easi_requestformstate ?? 100000000),
    submittedOn: row.cr69a_submittedon
      ? String(row.cr69a_submittedon)
      : undefined,
    modifiedOn: row.modifiedon ? String(row.modifiedon) : undefined
  };
}

const contactPayload = (c: ContactDraft, requestId: string) => ({
  cr69a_component: Number(c.component),
  cr69a_role: c.roles.map(Number),
  'cr69a_User@odata.bind': `/systemusers(${c.userId})`,
  'cr69a_SystemIntake@odata.bind': `/new_systemintakes(${requestId})`
});
const fundingPayload = (f: FundingDraft, requestId: string) => ({
  cr69a_name: f.projectNumber || 'Funding source',
  cr3ee_fundingnumbertext: f.projectNumber,
  easi_investmentrawimport: f.investments,
  'cr69a_SystemIntake@odata.bind': `/new_systemintakes(${requestId})`
});

export const intakeRepository = {
  async list() {
    const result = await client.retrieveMultipleRecordsAsync<RequestRow>(
      REQUESTS,
      {
        select: [
          'new_systemintakeid',
          'new_name',
          'cr69a_status',
          'easi_requestformstate',
          'cr69a_submittedon',
          'modifiedon'
        ],
        orderBy: ['modifiedon desc'],
        top: 50
      }
    );
    return requireData(result, 'Requests could not be loaded.').map(toDraft);
  },
  async create(requestType: IntakeRequestType) {
    const context = await getContext();
    const userId = context.user.systemUserId;
    if (!userId)
      throw new Error(
        'Power Apps did not provide the current Dataverse user. Open this app from its Power Apps host and try again.'
      );
    const result = await client.createRecordAsync<
      Record<string, unknown>,
      RequestRow
    >(REQUESTS, {
      new_name: 'Untitled IT Governance request',
      cr69a_requesttype: requestTypeChoices[requestType],
      cr69a_status: 971270000,
      easi_requestformstate: 100000001,
      new_admingovernanceprocessstep: 971270006,
      cr3ee_skiprequestercontactcreation: true,
      'cr69a_Requester@odata.bind': `/systemusers(${userId})`
    });
    const draft = toDraft(
      requireData(result, 'The request could not be created.')
    );
    draft.requesterId = userId;
    draft.requesterName =
      context.user.fullName ?? context.user.userPrincipalName ?? '';
    return draft;
  },
  async updateRequestType(id: string, requestType: IntakeRequestType) {
    requireSuccess(
      await client.updateRecordAsync(REQUESTS, id, {
        cr69a_requesttype: requestTypeChoices[requestType]
      }),
      'The request type could not be updated.'
    );
  },
  async get(id: string) {
    const result = await client.retrieveRecordAsync<RequestRow>(REQUESTS, id);
    const requestRow = requireData(
      result,
      'The requested intake could not be loaded.'
    );
    deserializeMultiSelectPicklistFields(requestRow, requestMultiSelectFields);
    const draft = toDraft(requestRow);
    const [contacts, funding, documents] = await Promise.all([
      client.retrieveMultipleRecordsAsync<RelatedRow>(CONTACTS, {
        filter: `_cr69a_systemintake_value eq ${id}`,
        orderBy: ['createdon asc']
      }),
      client.retrieveMultipleRecordsAsync<RelatedRow>(FUNDING, {
        filter: `_cr69a_systemintake_value eq ${id}`,
        orderBy: ['createdon asc']
      }),
      client.retrieveMultipleRecordsAsync<RelatedRow>(DOCUMENTS, {
        filter: `_cr69a_systemintake_value eq ${id}`,
        orderBy: ['createdon asc']
      })
    ]);
    const contactRows = requireData(contacts, 'Contacts could not be loaded.');
    contactRows.forEach(row =>
      deserializeMultiSelectPicklistFields(row, contactMultiSelectFields)
    );
    const fundingRows = requireData(
      funding,
      'Funding sources could not be loaded.'
    );
    const documentRows = requireData(
      documents,
      'Documents could not be loaded.'
    );
    draft.contacts = contactRows.map(r => ({
      id: String(r.cr69a_additionalcontactid),
      userId: String(r._cr69a_user_value ?? ''),
      name: String(r.new_contact ?? ''),
      component: String(r.cr69a_component ?? ''),
      roles: Array.isArray(r.cr69a_role)
        ? (r.cr69a_role as number[]).map(String)
        : []
    }));
    draft.fundingSources = fundingRows.map(r => ({
      id: String(r.cr69a_fundingsourcesid),
      projectNumber: String(
        r.cr3ee_fundingnumbertext ?? r.easi_project_number ?? ''
      ),
      investments: String(r.easi_investmentrawimport ?? '')
    }));
    draft.documents = documentRows.map(r => ({
      id: String(r.cr69a_documentid),
      name: String(r.cr3ee_displayfilename ?? r.cr69a_filename ?? 'Document'),
      createdOn: String(r.createdon ?? '')
    }));
    const userIds = [
      ...new Set(
        [
          draft.requesterId,
          draft.businessOwnerId,
          draft.productManagerId,
          ...draft.contacts.map(contact => contact.userId)
        ].filter(Boolean)
      )
    ];
    const users = await Promise.all(
      userIds.map(async userId => {
        const user = requireData(
          await client.retrieveRecordAsync<IntakeUser>(USERS, userId, {
            select: ['systemuserid', 'fullname', 'internalemailaddress']
          }),
          'A person associated with this request could not be loaded.'
        );
        return [userId, user] as const;
      })
    );
    return applyUserNames(
      draft,
      users.map(([, user]) => user)
    );
  },
  async save(d: IntakeDraft) {
    const payload = {
      new_name: d.name || 'Untitled IT Governance request',
      cr69a_projectacronym: d.acronym || undefined,
      cr69a_requesttype: d.requestType
        ? requestTypeChoices[d.requestType]
        : undefined,
      'cr69a_Requester@odata.bind': d.requesterId
        ? `/systemusers(${d.requesterId})`
        : undefined,
      'cr69a_CMSBusinessOwnerName@odata.bind': d.businessOwnerId
        ? `/systemusers(${d.businessOwnerId})`
        : undefined,
      'cr69a_CMSProjectProductManager@odata.bind': d.productManagerId
        ? `/systemusers(${d.productManagerId})`
        : undefined,
      new_requestercomponent: components[d.requesterComponent],
      new_cmsbusinessownercomponent: components[d.businessOwnerComponent],
      new_cmsproductmanagercomponent: components[d.productManagerComponent],
      cr3ee_business_need_multi: d.businessNeed,
      cr3ee_proposedsolution: d.proposedSolution,
      new_organizationalpriorityalignment: d.priorityAlignment,
      cr69a_current_process_status: stages[d.currentStage],
      cr69a_enterprise_architecture_support:
        yesNo[d.eaSupport as keyof typeof yesNo],
      cr69a_ai_technologies_used: yesNo[d.usesAi as keyof typeof yesNo],
      cr69a_software_products: software[d.usesSoftware],
      cr69a_howwillthesoftwarebeacquired: d.acquisitionMethods.map(
        x => acquisition[x]
      ),
      cr3ee_existingfunding_choice:
        yesNo[d.existingFunding as keyof typeof yesNo],
      cr3ee_governanceteamsarepresent_choice:
        governanceTeamsPresentChoices[
          d.governanceTeamsPresent as keyof typeof governanceTeamsPresentChoices
        ],
      new_requestcollaboratortype: d.governanceTeams.map(x => teams[x]),
      cr3ee_contractstatus: contracts[d.contractStatus],
      cr69a_current_project_contractors: d.contractor,
      cr69a_contract_number: d.contractNumber,
      cr69a_periodofperformancestart: d.contractStart || undefined,
      cr69a_period_of_performance_end: d.contractEnd || undefined,
      cr3ee_currentannualspending: numberOrUndefined(d.currentSpending),
      cr3ee_annualspendingitpercentage: numberOrUndefined(d.currentItPercent),
      cr3ee_plannedannualspendingoffirstyear: numberOrUndefined(
        d.plannedSpending
      ),
      cr3ee_itpercentageofy1annualspending: numberOrUndefined(
        d.plannedItPercent
      ),
      // An edit request remains active across page saves. Moving it back to In
      // Progress while the original submitted date remains populated would
      // make the request read-only after a refresh.
      easi_requestformstate: formStateAfterSave(d.formState)
    };
    const result = await client.updateRecordAsync(
      REQUESTS,
      d.id,
      serializeMultiSelectPicklistFields(payload, requestMultiSelectFields)
    );
    requireSuccess(result, 'Your request changes could not be saved.');
  },
  async replaceContacts(
    requestId: string,
    before: ContactDraft[],
    after: ContactDraft[]
  ) {
    const removed = before.filter(x => x.id && !after.some(y => y.id === x.id));
    for (const item of removed)
      requireSuccess(
        await client.deleteRecordAsync(CONTACTS, item.id!),
        'A contact could not be removed.'
      );
    for (const item of after) {
      const payload = serializeMultiSelectPicklistFields(
        contactPayload(item, requestId),
        contactMultiSelectFields
      );
      if (item.id)
        requireSuccess(
          await client.updateRecordAsync(CONTACTS, item.id, payload),
          'A contact could not be updated.'
        );
      else
        requireData(
          await client.createRecordAsync<Record<string, unknown>, RelatedRow>(
            CONTACTS,
            payload
          ),
          'A contact could not be added.'
        );
    }
  },
  async replaceFunding(
    requestId: string,
    before: FundingDraft[],
    after: FundingDraft[]
  ) {
    const removed = before.filter(x => x.id && !after.some(y => y.id === x.id));
    for (const item of removed)
      requireSuccess(
        await client.deleteRecordAsync(FUNDING, item.id!),
        'A funding source could not be removed.'
      );
    for (const item of after) {
      if (item.id)
        requireSuccess(
          await client.updateRecordAsync(
            FUNDING,
            item.id,
            fundingPayload(item, requestId)
          ),
          'A funding source could not be updated.'
        );
      else
        requireData(
          await client.createRecordAsync<Record<string, unknown>, RelatedRow>(
            FUNDING,
            fundingPayload(item, requestId)
          ),
          'A funding source could not be added.'
        );
    }
  },
  async upload(requestId: string, file: File): Promise<DocumentDraft> {
    const created = requireData(
      await client.createRecordAsync<Record<string, unknown>, RelatedRow>(
        DOCUMENTS,
        {
          cr69a_filename: file.name,
          cr3ee_displayfilename: file.name,
          'cr69a_SystemIntake@odata.bind': `/new_systemintakes(${requestId})`
        }
      ),
      'The document record could not be created.'
    );
    const id = String(created.cr69a_documentid);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      requireSuccess(
        await client.uploadFileToRecord(
          DOCUMENTS,
          id,
          'cr69a_file',
          file.name,
          bytes
        ),
        'The document file could not be uploaded.'
      );
    } catch (uploadError) {
      // Avoid leaving an empty related record when the file transfer fails.
      await client.deleteRecordAsync(DOCUMENTS, id);
      throw uploadError;
    }
    return { id, name: file.name };
  },
  async deleteDocument(id: string) {
    requireSuccess(
      await client.deleteRecordAsync(DOCUMENTS, id),
      'The document could not be removed.'
    );
  },
  async searchUsers(query: string) {
    const safe = query.replaceAll("'", "''");
    if (safe.trim().length < 2) return [];
    const result = await client.retrieveMultipleRecordsAsync<{
      systemuserid: string;
      fullname?: string;
      internalemailaddress?: string;
    }>(USERS, {
      select: ['systemuserid', 'fullname', 'internalemailaddress'],
      filter: `isdisabled eq false and contains(fullname,'${safe}')`,
      orderBy: ['fullname asc'],
      top: 8
    });
    return requireData(result, 'Users could not be searched.');
  },
  async submit(d: IntakeDraft) {
    const now = new Date().toISOString();
    await this.save(d);
    requireSuccess(
      await client.updateRecordAsync(REQUESTS, d.id, {
        cr69a_submittedon: now,
        cr69a_status: 971270002,
        easi_requestformstate: 100000003,
        new_admingovernanceprocessstep: 971270000
      }),
      'Your request could not be submitted.'
    );
  }
};
