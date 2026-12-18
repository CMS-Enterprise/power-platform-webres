# React + TypeScript + Vite

## IT Governance requester experience

This Code App rebuilds the requester-facing IT Governance workflow against
Dataverse. It currently includes:

- the request dashboard, request-type selection, governance overview, and
  linked CMS systems;
- the Intake Request pages, document uploads, review, submission, and
  confirmation;
- the seven-step Governance Task List and requester feedback;
- Draft and Final Business Case forms with three related solution records;
- GRT and GRB preparation guidance; and
- a read-only decision and Life Cycle ID summary.

Draft form pages persist on Continue. The task list derives availability and
status from Dataverse process and form-state fields rather than browser state.

The field-level implementation contract is in `docs/intake-field-mapping.md`.

### Dataverse sources

The app uses `new_systemintakes`, `cr69a_additionalcontact`,
`cr69a_fundingsources`, `cr69a_document`, `new_systemlink`,
`new_cedarsystem`, and `systemuser`. Their logical/entity-set registrations are
present in `power.config.json`. Repository modules isolate generated and runtime
Dataverse contracts from the form-domain types used by React.

`cr69a_editrequest`, `cr69a_businesscasesolution`, and `cr69a_lifecycleids`
are also registered for requester feedback, Business Case solutions, and
decision details. The legacy PAC CLI failed
with a broken pipe while generating these sources, so their runtime datasource
entries are currently represented in
`.power/schemas/appschemas/dataSourcesInfo.ts` and the application-owned shape
is isolated in the corresponding `src/domain` and `src/data` modules. Regenerate
these sources with the supported
npm-based Power Apps CLI when that tooling is available in this workspace.

### Verification

Run `npm test`, `npm run lint`, and `npm run build`. Vite 7 expects Node 20.19+ or 22.12+; older Node 22 releases can complete the build but emit a version warning.

Before promoting a build, manually verify in the target environment:

1. Create a request for each request type and confirm its linked-systems route.
2. Save, refresh, and resume each Intake Request page; upload and remove a test
   document; then submit and confirm the saved Dataverse values.
3. Verify Not Started, In Progress, Edits Requested, and Submitted task states,
   including read-only submitted forms.
4. Complete Draft and Final Business Cases and confirm all three related
   solution records and conditional fields survive a refresh.
5. Verify the GRT and GRB scheduled/completed states with representative
   records.
6. Verify every decision choice and an issued LCID, including scope and dates.
7. Repeat the main path with keyboard-only navigation and at a narrow viewport.

Publishing with `pac code push` updates only the Code App in the configured
environment. It does not deploy Dataverse schema, forms, views, flows, plugins,
or data.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

It is preconfigured to work with Power Apps Code Apps.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname
      }
      // other options...
    }
  }
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x';
import reactDom from 'eslint-plugin-react-dom';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname
      }
      // other options...
    }
  }
]);
```
