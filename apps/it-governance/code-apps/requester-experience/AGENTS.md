# Requester Experience Development Guide

This directory contains the Power Apps Code App replacement for the requester-facing EASi Intake Request. EASi is the source of truth for requester-facing wording and workflow behavior. Dataverse is the source of truth for records, relationships, choices, and process state.

## Priorities

1. Preserve working Dataverse behavior and data mappings.
2. Match the EASi requester experience: page order, wording, conditional questions, validation, review, and USWDS presentation.
3. Keep the code approachable for a developer who did not build it.
4. Prefer explicit code over generic abstractions that save only a few lines.

## Code style

- Follow the EASi frontend's formatting conventions: two-space indentation, single quotes, semicolons, trailing commas omitted, and parentheses omitted around a single arrow-function parameter when practical.
- Use descriptive names. Do not use one-letter names for drafts, errors, records, callbacks, or array items.
- Keep JSX multiline when a component has multiple props, children, or conditional branches.
- Use named functions for components and workflow operations. Small event callbacks may remain inline when their purpose is obvious.
- Add comments for business reasons, Dataverse quirks, and non-obvious workflow behavior. Do not narrate straightforward code.
- Extract components by responsibility, not simply to reduce line count. Avoid one-use wrapper components that hide ordinary HTML.
- Keep route-level and page-level components focused on orchestration. Put reusable form controls in `src/components`.
- Prefer immutable state updates with small named helper functions for related-record collections.
- Surface errors to the user. Never swallow a failed Dataverse operation or advance after a failed save.

## Project structure

- `src/app`: app-wide routing and navigation helpers.
- `src/components`: reusable presentation and accessible form controls.
- `src/features/requests`: request dashboard and request-list behavior.
- `src/features/intake`: intake flow orchestration and page components.
- `src/domain`: app-owned types, validation, and business rules independent of Dataverse.
- `src/data`: repositories, Dataverse payload mapping, choice mappings, and SDK result handling.
- `src/generated` and `.power`: generated Power Apps code. Do not hand-edit unless schema generation is unavailable and the change is explicitly documented.
- `docs`: field mapping and architecture documentation.

## Dataverse boundaries

- UI components work with `IntakeDraft`, not generated Dataverse types.
- Generated services and Power Apps SDK calls stay behind repository operations.
- Keep logical names and option-set integers out of React components.
- Put UI/domain-to-Dataverse transformations in `src/data` and test unusual option sets, multiselect serialization, lookups, dates, money, and nullable choices.
- Related collections such as contacts, funding sources, documents, linked systems, contracts, edit requests, and collaborators should have focused repository operations. Do not build one oversized query for every relationship.
- Use current production fields in preference to `easi_*legacy` fields when a supported replacement exists.

## Forms and accessibility

- Every input has an associated label and stable id.
- Required fields show an indicator, inline error, and error-summary entry.
- Error-summary controls move focus to the invalid field without changing the hash route.
- Save failures remain visible and block navigation.
- Loading, empty, read-only, permission, and network-error states must be explicit.
- Preserve keyboard access, visible focus, semantic headings, and responsive behavior.

## Verification

After material changes, run:

```sh
npm test
npm run lint
npm run build
```

Add or update targeted tests when changing validation, mappings, repository result handling, or workflow state. Manually compare affected screens with EASi at desktop and narrow widths when presentation changes.
