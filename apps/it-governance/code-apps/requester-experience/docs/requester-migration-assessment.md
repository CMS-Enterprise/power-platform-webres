# Requester experience migration assessment

## Purpose

This assessment estimates the work required to replace the requester-facing EASi IT Governance experience with the Power Apps Code App. It is based on the checked-out `NOREF/code-apps-poc` implementation, the current EASi requester code, and the Dataverse solution artifacts in this repository.

This is a planning estimate, not a delivery commitment. AI-assisted implementation makes screen construction and repetitive mapping faster, but it does not remove the time required for business decisions, Dataverse schema changes, security testing, deployment, accessibility review, or user acceptance.

## Scope boundary

The estimate assumes:

- The Code App owns the requester-facing experience.
- The model-driven Power App remains the administrative experience.
- Power Automate continues to own notifications and appropriate background processes.
- Dataverse is the authoritative data and process-state store.
- EASi remains the source of truth for requester wording and established behavior until product decisions deliberately change it.
- EASi admin pages, GRB administrator tooling, LCID administration, reporting, and internal notes are not rebuilt in the Code App.

If the Code App must also replace the EASi administrative experience, this estimate is substantially too small.

## Evidence reviewed

- The Code App contains approximately 4,087 lines of application-owned TypeScript and TSX, excluding generated services and tests.
- The EASi requester implementation contains approximately 9,835 lines across Intake, Business Case, and Task List areas. Line counts are context only and are not used as a direct effort conversion.
- The Code App has six unit-test files containing 17 passing domain and data tests.
- The EASi requester area has 26 component test files across Intake, Business Case, and Task List behavior.
- The Code App currently registers Request, Additional Contact, Funding Source, Document, System User, System Link, and CEDAR System data sources.
- Dataverse solution artifacts also contain Business Case, Business Case Solution, Contract Number, Activity Log, GRB discussion, presentation-link, reviewer, and edit-request concepts that are not yet registered or used by the Code App.
- The task list implements Step 1 behavior. Steps 2 through 7 currently display static copy and `Cannot start yet`.

## Completion definitions

| Classification | Meaning |
| --- | --- |
| Complete | The primary UI, Dataverse persistence, validation, navigation, and expected state behavior are implemented. Production hardening may remain. |
| Partial | Meaningful UI or data behavior exists, but important workflow, mapping, or parity work remains. |
| Presentation only | The screen communicates the intended experience but does not implement the underlying workflow. |
| Missing | No corresponding Code App feature exists. |
| External decision | Progress depends on schema, security, product, or integration decisions outside the component itself. |

## Feature-parity matrix

| Area | Current state | What exists | Material work remaining | Size | Confidence |
| --- | --- | --- | --- | --- | --- |
| Application shell and routing | Partial | React/Vite shell, header, hash routes, loading and error states | Production URL/navigation strategy, route recovery, telemetry, and full error-boundary behavior | S | High |
| Request dashboard | Partial | Dataverse list, loading/empty/error states, create and resume links | Pagination beyond 50 records, finalized ownership/security behavior, withdrawn/closed states, sorting parity, and production UX review | S-M | High |
| Request-type selection | Partial | Dataverse choice persistence and three primary request paths | Confirm all supported request types and `Other`/shutdown behavior; finalize navigation rules for existing requests | S | High |
| New-request governance overview | Partial | EASi-style overview for the new-system path | Final content parity, responsive/accessibility review, and product confirmation of which request types should see it | S | High |
| Linked CMS systems | Partial | CEDAR search, related System Link records, relationship choices, no-systems path | Permission/error testing, duplicate handling, production search behavior, and final workflow-state integration | M | Medium-High |
| Governance task list shell | Presentation only beyond Step 1 | Seven-step layout, request context, sidebar, Step 1 state adapter | Real status adapter for Steps 2-7, unlock rules, dates, alerts, feedback links, withdrawal/closed/decision behavior, and LCID summary | L | Medium |
| Intake: contacts | Partial | Requester, owner, manager lookups; component choices; additional contacts; governance-team choices | Full component/role parity, permission testing, duplicate-contact rules, collaborator details, and UI comparison | M | Medium-High |
| Intake: request details | Partial | Core Request fields, conditional software question, choice mapping, validation | Digital-service, protected-data, and UI-change questions are deferred pending writable Dataverse fields; finalize all conditional copy and choices | M | Medium |
| Intake: contracts and funding | Partial | Funding rows, contract status, contractor, one contract number, dates, spending and percentages | Decide whether Contract Numbers become related records, complete investment mapping, conditional parity, and migrated-record behavior | M-L | Medium |
| Intake: documents | Partial | Dataverse Document rows and file-column upload/delete | Confirm whether production documents must be SharePoint-backed, add download behavior, file constraints, permissions, malware/failure behavior, and orphan cleanup | L | Low-Medium |
| Intake: review and submission | Partial | Cross-page validation, review, submitted/read-only state, confirmation | Submission is currently two Dataverse updates rather than atomic; related-row partial-failure recovery, edit-request messaging, full payload verification, and process automation validation | M-L | Medium |
| Initial-review feedback | Missing | Task-list placeholder copy only | Read feedback records, target-form grouping, no-feedback state, review-in-progress state, feedback page, links from edited forms, and accessibility | M | Medium |
| Draft Business Case | Missing | Dataverse Request helper text exists outside the Code App; Dataverse Business Case and Solution tables exist | Register sources; map fields and choices; implement seven form routes, related preferred/alternative solutions, conditional validation, save/resume, review, submission, confirmation, read-only view, and edit requests | XL | Medium |
| GRT preparation and status | Missing | Task-list placeholder copy only | Map workflow states and dates, preparation content, meeting status, recommendations/feedback, not-needed behavior, and task transitions | M | Low-Medium |
| Final Business Case | Missing | EASi behavior can reuse much of the draft form | Reopen the Business Case with final-stage requirements, GRT feedback response, edits requested, final validation, resubmission, and read-only history | M-L | Medium |
| GRB participation | Missing | Task-list placeholder copy only; Dataverse staging concepts exist | Review type and state mapping, meeting/asynchronous copy, dates, presentation deck upload, presentation links, requester discussion experience, preparation content, and status transitions | XL | Low |
| Decision and next steps | Missing | Task-list placeholder copy only | Decision page, approval/nonapproval states, LCID details, retirement/expiration information, alerts, links, and closed-request behavior | M-L | Medium-Low |
| Withdrawal/cancellation | Missing | Dashboard exit exists | Confirm whether requester withdrawal is retained; implement confirmation, Dataverse state update, permissions, and notification behavior if required | S-M | Medium |
| Production operations | Partial | Build configuration and generated-service boundary exist | Deployment validation in every environment, connection/configuration documentation, monitoring, support playbook, audit expectations, browser/device checks, and rollback plan | L | Medium |
| Automated quality | Partial | 17 domain/data tests pass | Component tests, repository contract tests, navigation tests, mocked failure paths, end-to-end tests, accessibility automation, and regression coverage | L | High |

## Step 1 assessment

The Intake Request is much more than a visual proof of concept. It creates and retrieves real Dataverse requests, persists primary lookups, manages Additional Contact and Funding Source records, uploads files, manages Linked Systems, validates the intake, submits it, and restores saved values.

It is not yet production-complete because:

- Three EASi question groups lack confirmed writable Dataverse replacements.
- Document storage architecture is not final if SharePoint is required.
- Contract Numbers may need to use related records rather than the current single Request field.
- Page saves can partially succeed when a Request update succeeds and a related-record operation fails.
- Final submission performs sequential updates and is not atomic.
- Only domain/data logic has targeted tests; the React screens and full navigation are not covered.
- Permission, migrated-record, deployment, accessibility, and narrow-screen verification remain incomplete.

Estimated status:

- Demo completeness: **85-90%**
- Feature completeness: **75-85%**
- Production readiness: **55-70%**

## Whole requester-journey assessment

The Code App has the foundation and most of Step 1, but the Business Case and later governance workflow contain most of the remaining functional surface.

Estimated status:

- Demo completeness: **35-45%**
- Feature completeness: **25-35%**
- Production readiness: **20-30%**

These percentages are weighted by workflow complexity, not by the number of visible pages. A disabled task-list step receives little completion credit even though its heading and description are already present.

## Remaining effort by workstream

The ranges below represent focused engineering days. They include implementation and targeted developer tests, but not long waiting periods for approvals or product decisions. Workstreams overlap, so the totals should not be added mechanically without accounting for reuse.

| Workstream | Optimistic | Likely | Conservative | Primary uncertainty |
| --- | ---: | ---: | ---: | --- |
| Stabilize and finish Step 1 | 6 | 10 | 18 | Documents, missing fields, related Contract Numbers, transaction behavior |
| Initial-review feedback | 2 | 4 | 7 | Feedback table and workflow mapping |
| Draft Business Case | 10 | 17 | 28 | Related Solution mapping, conditional rules, submission state |
| GRT preparation and status | 2 | 4 | 8 | Product/process rules and feedback representation |
| Final Business Case | 3 | 6 | 10 | Reuse from draft versus stage-specific validation |
| GRB participation | 6 | 11 | 20 | Discussion model, files/links, synchronous versus asynchronous review |
| Decision and LCID display | 3 | 6 | 10 | Decision and lifecycle-state mapping |
| Cross-cutting test and accessibility coverage | 7 | 12 | 20 | End-to-end environment automation and test data |
| Deployment, security, support, and cutover validation | 5 | 10 | 18 | Environment configuration, roles, ALM, and organizational acceptance |

Raw totals are **44 optimistic**, **80 likely**, and **139 conservative focused engineering days**. Reuse and parallel validation should reduce the likely implementation total, while external waiting can increase calendar time.

## Calendar scenarios

For one engineer using AI assistance and receiving timely product/Dataverse answers:

| Target | Optimistic | Likely | Conservative |
| --- | --- | --- | --- |
| End-to-end demonstration with representative later-step screens | 3-5 weeks | 5-8 weeks | 8-12 weeks |
| Requester feature completeness | 6-9 weeks | 10-16 weeks | 16-24 weeks |
| Production readiness and migration confidence | 9-13 weeks | 14-22 weeks | 22-32+ weeks |

These are elapsed-work ranges, not promises. The optimistic scenario assumes rapid reuse of EASi wording and validation, stable Dataverse tables, few schema changes, and prompt access to test users and environments. The conservative scenario assumes document/integration redesign, ambiguous workflow states, security issues, and multiple rounds of acceptance changes.

## Main estimate risks

1. **Document architecture:** Dataverse file columns are implemented, but the intended production experience may be SharePoint-backed.
2. **Workflow-state ownership:** The Code App needs a reliable contract for which fields and automations unlock every task-list step.
3. **Business Case data model:** The tables exist, but field mapping and related Solution lifecycle behavior have not been proven in the Code App.
4. **GRB discussions and presentation artifacts:** This is the least-defined requester feature and therefore has the widest range.
5. **Security:** Listing and editing must be tested using real requester, collaborator, admin, and migrated-record permissions.
6. **Atomicity and recovery:** Sequential Request and related-record writes can leave partial saves that need retry or reconciliation behavior.
7. **Migration/cutover:** Existing in-flight requests may need to resume at every possible governance step, not only Step 1.
8. **Product parity decisions:** Every EASi behavior should not automatically be rebuilt; deciding what to retire can reduce effort but requires product-owner time.

## Recommended milestones

### Milestone 1: Production-capable Intake

- Resolve the three deferred question groups.
- Decide Document and Contract Number storage.
- Add component/navigation tests and failure recovery.
- Validate roles, migrated records, UAT deployment, accessibility, and responsive behavior.

This produces a useful release boundary even if later governance tasks remain elsewhere temporarily.

### Milestone 2: Feedback and draft Business Case

- Implement feedback display and edit-request navigation.
- Register Business Case and Business Case Solution sources.
- Deliver the complete draft Business Case, review, submission, and read-only experience.

This is the largest functional expansion and the best point for a revised estimate.

### Milestone 3: GRT and final Business Case

- Implement GRT states and preparation content.
- Reuse the Business Case form for final edits, GRT response, and final submission.

### Milestone 4: GRB, decision, and lifecycle information

- Implement review type, presentation artifacts, requester discussions, and status.
- Implement decision and LCID presentation.
- Validate complete in-flight migration and cutover scenarios.

## Decisions needed before committing to a date

- Must requester documents be stored in SharePoint, Dataverse, or both?
- Are Contract Numbers one Request field or a related-record collection?
- Which current Dataverse fields replace the three deferred EASi question groups?
- What exact Dataverse values and automations unlock Steps 2 through 7?
- Which feedback, discussion, and edit-request tables are authoritative?
- Must all existing in-flight EASi requests resume in the Code App on launch day?
- Is requester withdrawal required in the first production release?
- What production browsers, accessibility standard, test identities, and performance targets are required?

Answering these questions would narrow the likely feature-complete range more than another line-of-code analysis would.
