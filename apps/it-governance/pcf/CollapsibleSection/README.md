# Collapsible Section Header (PCF)

`ITGovernance.CollapsibleSection` is a field control that renders a clickable
section header with a chevron. Clicking it hides or shows every other control
in the same form section. It was built for the **Requester View** main form of
`new_systemintake`.

## How it works

Model-driven sections cannot collapse natively, and a PCF control can only
render inside its own field slot. So the control:

1. Is bound to a placeholder field placed as the first row of a section.
2. Looks up that section by name through the form API (`Xrm.Page.ui.tabs`).
3. On collapse, hides each *visible* control in the section, except controls
   bound to the placeholder field, and remembers which ones it hid.
4. On expand, re-shows only the controls it hid. Controls that form scripts
   hid on purpose, such as `cr69a_howwillthesoftwarebeacquired`, stay hidden.

The control never changes **section** visibility. `intakeRequest.js` still
decides which sections appear on each page, and its `showPage` logic is
unaffected.

## Properties

| Property | Required | Notes |
| --- | --- | --- |
| Placeholder field | Yes | Bound field. Text, multiline, Yes/No, or whole number. The control never reads or writes it. |
| Header text | Yes | Label shown in the header. |
| Section name | Yes | The section's **name**, such as `section_contact_details`, not its label. |
| Tab name | No | For example, `General`. When blank, every tab is searched. |
| Default state | Yes | `expanded` (default) or `collapsed`. |
| Remember state | Yes | `yes` keeps the user's choice per section for the browser session (`sessionStorage`). Default `no`. |
| Expand on save | Yes | `yes` (default) expands the section on save so required-field notifications inside it are visible. |

## Form setup (Requester View)

1. Create a placeholder column on `new_systemintake`, for example a
   single line of text named `new_sectionheader`. Do not put it on any views
   and do not mark it required.
2. In each section that should collapse:
   - Add the placeholder column as the **first row**, spanning the full width.
   - Turn off **Show label** for that field.
   - Turn off **Show label** for the section, because the header replaces it.
   - On the field, choose **Components → + Component → Collapsible Section
     Header** and set the properties above. Enable it for Web, Phone, and
     Tablet.
3. The same placeholder column can be added to multiple sections. Each instance
   has its own properties.

Suggested sections on the INTAKE and FINISHED pages:
`section_linked_systems`, `section_contact_details`, `section_request_details`,
`section_contract_details`, `section_additional_documentation`,
`section_business_case`, `section_decision`.

## Build, test, and deploy

```sh
cd apps/it-governance/pcf/CollapsibleSection
npm install
npm run build        # validates manifest, lints, bundles to ./out
npm start watch      # local test harness (no form API, so the header renders but cannot collapse anything)
```

Push to the Dev environment for testing. This creates or updates a temporary
`PowerAppsTools_<prefix>` solution:

```sh
pac auth select --name "ITGO Dev"
pac pcf push --publisher-prefix new
```

To ship it through `InitialITGO`, add the control to that solution in the maker
portal after pushing it, or reference the `.pcfproj` from a solution project
(`pac solution add-reference`). Bump `version` in
`ControlManifest.Input.xml` on each change, or the platform keeps serving the
cached bundle.

## Caveats

- **Uses `Xrm.Page`.** PCF does not expose the form context, so the control
  uses the deprecated but still functional global `Xrm.Page`. If Microsoft
  removes it, the header renders but logs a warning and does nothing.
- **Script changes while collapsed.** If form script calls `setVisible(true)`
  on a control while its section is collapsed, that control appears inside
  the collapsed section. With `Default state = expanded` this cannot happen
  during load. Be careful combining `collapsed` with sections whose controls
  are toggled in `onLoad`.
- **Web resources and subgrids.** Hiding and re-showing a web resource control
  can reload its iframe. Helpers that `intakeRequest.js` refreshes only on
  load, such as the progress tracker and request helper, may need a refresh
  after expand. Avoid putting a header in sections whose main content is a
  web resource.
- **Locked forms.** The header still works when `lockAllFields` disables the
  form, because it never edits data.
