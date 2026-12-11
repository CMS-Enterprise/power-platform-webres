# EASi Intake Request to Dataverse mapping

This is the implementation contract for the requester intake. Current Dataverse columns are preferred; `easi_*legacy` columns are read only when no current replacement exists.

| Page | EASi field | Dataverse field/table | Type | Mapping | Required / visibility |
|---|---|---|---|---|---|
| Contact | requester | `cr69a_Requester` / Request | lookup | direct | required |
| Contact | requester component | `new_requestercomponent` | choice | transformed | required |
| Contact | business owner | `cr69a_CMSBusinessOwnerName` | lookup | direct | required |
| Contact | business owner component | `new_cmsbusinessownercomponent` | choice | transformed | required |
| Contact | product manager | `cr69a_CMSProjectProductManager` | lookup | direct | required |
| Contact | product manager component | `new_cmsproductmanagercomponent` | choice | transformed | required |
| Contact | additional contact user | `cr69a_additionalcontact.cr69a_user` | system-user lookup | related-record | required per row |
| Contact | additional contact component | `cr69a_additionalcontact.cr69a_component` | `cr69a_cmscomponent` choice | transformed related-record | required per row |
| Contact | additional contact roles | `cr69a_additionalcontact.cr69a_role` | `new_roles` multiselect choice | transformed related-record | at least one per row |
| Contact | governance teams present | `cr3ee_governanceteamsarepresent_choice` (`Yes` = `216640000`, `No` = `216640001`) | choice | transformed | required |
| Contact | governance teams | `new_requestcollaboratortype` | multiselect choice | transformed | when present |
| Request | request name | `new_name` | text | direct | required |
| Request | project acronym | `cr69a_projectacronym` | text | direct | optional |
| Request | request type | `cr69a_requesttype` | choice | transformed | required |
| Request | business need | `cr3ee_business_need_multi` | multiline text | direct | required |
| Request | proposed solution | `cr3ee_proposedsolution` | multiline text | direct | required |
| Request | priority alignment | `new_organizationalpriorityalignment` | multiline text | direct | required |
| Request | current stage | `cr69a_current_process_status` | choice | transformed | required |
| Request | EA support | `cr69a_enterprise_architecture_support` | choice | transformed | required |
| Request | AI technologies | `cr69a_ai_technologies_used` | choice | transformed | required |
| Request | software products | `cr69a_software_products` | choice | transformed | required |
| Request | acquisition methods | `cr69a_howwillthesoftwarebeacquired` | multiselect choice | transformed | when software is yes/not sure |
| Contract | existing funding | `cr3ee_existingfunding_choice` | choice | transformed | required |
| Contract | funding source/project number | `cr69a_fundingsources` | related rows | related-record | when funding exists |
| Contract | contract status | `cr3ee_contractstatus` | choice | transformed | required |
| Contract | contractor | `cr69a_current_project_contractors` | text | direct | when contract exists |
| Contract | contract number | `cr69a_contract_number` | text | direct | when contract exists |
| Contract | period of performance | `cr69a_periodofperformancestart`, `cr69a_period_of_performance_end` | dates | transformed | when contract exists |
| Contract | current/planned spending | `cr3ee_currentannualspending`, `cr3ee_plannedannualspendingoffirstyear` | currency | transformed | optional |
| Contract | IT percentages | `cr3ee_annualspendingitpercentage`, `cr3ee_itpercentageofy1annualspending` | decimal | transformed | optional, 0–100 |
| Documents | metadata and file | `cr69a_document` / `cr69a_file` | related row + file | related-record | optional |
| Submission | form state | `easi_requestformstate` | choice | transformed | system-managed |
| Submission | submitted timestamp | `cr69a_submittedon` | datetime | direct | system-managed |
| Submission | requester status | `cr69a_status` | choice | transformed | system-managed |
| Submission | process step | `new_admingovernanceprocessstep` | choice | transformed | system-managed |

Digital-service, protected-data, and UI-change questions exist in EASi but have no current writable Request columns in the checked-in Dataverse entity. They are intentionally deferred until schema fields are added. User lookup selection requires the generated lookup datasource and is represented in the first milestone by lookup IDs supplied by the host/current record.
