# View Process Step

Requesters can open a read-only view of an earlier step of their request
(Intake Request, Draft Business Case, Final Business Case) from the Request
form's command bar, then return to the step they are working on.

## How it works

- `web-resources/js/request/intakeRequest.js` holds the logic and the
  in-memory "viewed step". The real step (`new_admingovernanceprocessstep`)
  is never changed. The view resets when the record is reopened or the real
  step changes; a save keeps the user on the step they were viewing.
- While viewing, the step's sections are shown read only: field controls are
  disabled, Submit web resources and the Edit Requests helper are hidden, and
  subgrid command bars are hidden. The Request Helper card says a previous
  step is being viewed.
- `web-resources/js/request/requestViewProcessStepCommands.js` is the ribbon
  library: click handlers and enable rules.

## Which items appear

In Unified Interface a ribbon command whose enable rule returns `false` is
hidden. The rules below give this behavior:

| Item | Shown when |
| --- | --- |
| View Process Step (flyout) | Requester View, and at least one item below is shown |
| Intake Request | Request has moved past Intake Review, and intake is not the current or viewed step |
| Draft Business Case | `cr69a_initialbusinesscasesubmitted` is true, and it is not the current or viewed step |
| Final Business Case | `cr69a_finalbusinesscasesubmitted` is true, and it is not the current or viewed step |
| Return to Current Step | A previous step is being viewed |

**Requester View detection.** The rules check for the `section_request_type`
section in the `General` tab, which exists on Requester View and not on Admin
View. The form selector is not used because it returns no current form when a
user can open only one form. If that section is renamed or added to Admin
View, update `REQUESTER_VIEW_MARKER_SECTION` in the ribbon library.

**Non-linear steps.** The rules use the submitted flags and the current step,
not the order steps were completed in. "Progress to a New Step" clears the
Final Business Case flag when a request is sent back to Final Business Case or
earlier (`ActivityLog_Create_ApplyActivityType.cs`), so that item hides until
the final business case is resubmitted.

`intakeRequest.js` calls `formContext.ui.refreshRibbon()` after the form
loads, when a step is opened or closed, and when the real step changes, so the
menu always matches the current state.

## Ribbon definition

The command is a classic ribbon flyout because modern commands cannot tell
which form is open and cannot read the in-memory viewed step. Apply this to
the `new_systemintake` entity's RibbonDiff, using Ribbon Workbench or the
solution XML, then publish.

Remove the modern "View Process Step" dropdown (and its child commands and
the leftover empty dropdown) from the command designer first, or both will
show.

Add to `<CustomActions>`:

```xml
<CustomAction Id="new.new_systemintake.ViewProcessStep.CustomAction"
              Location="Mscrm.Form.new_systemintake.MainTab.Save.Controls._children"
              Sequence="75">
  <CommandUIDefinition>
    <FlyoutAnchor Id="new.new_systemintake.ViewProcessStep.Flyout"
                  Command="new.new_systemintake.ViewProcessStep.Command"
                  LabelText="View Process Step"
                  Alt="View Process Step"
                  ToolTipTitle="View Process Step"
                  ToolTipDescription="View a read-only copy of a previous step of this request."
                  PopulateDynamically="false"
                  Sequence="75"
                  TemplateAlias="o1">
      <Menu Id="new.new_systemintake.ViewProcessStep.Menu">
        <MenuSection Id="new.new_systemintake.ViewProcessStep.MenuSection"
                     Sequence="10"
                     DisplayMode="Menu16">
          <Controls Id="new.new_systemintake.ViewProcessStep.Controls">
            <Button Id="new.new_systemintake.ViewIntakeRequest.Button"
                    Command="new.new_systemintake.ViewIntakeRequest.Command"
                    LabelText="Intake Request"
                    Alt="Intake Request"
                    Sequence="10" />
            <Button Id="new.new_systemintake.ViewDraftBusinessCase.Button"
                    Command="new.new_systemintake.ViewDraftBusinessCase.Command"
                    LabelText="Draft Business Case"
                    Alt="Draft Business Case"
                    Sequence="20" />
            <Button Id="new.new_systemintake.ViewFinalBusinessCase.Button"
                    Command="new.new_systemintake.ViewFinalBusinessCase.Command"
                    LabelText="Final Business Case"
                    Alt="Final Business Case"
                    Sequence="30" />
            <Button Id="new.new_systemintake.ReturnToCurrentStep.Button"
                    Command="new.new_systemintake.ReturnToCurrentStep.Command"
                    LabelText="Return to Current Step"
                    Alt="Return to Current Step"
                    Sequence="40" />
          </Controls>
        </MenuSection>
      </Menu>
    </FlyoutAnchor>
  </CommandUIDefinition>
</CustomAction>
```

Replace `<CommandDefinitions />` (or add inside `<CommandDefinitions>`):

```xml
<CommandDefinition Id="new.new_systemintake.ViewProcessStep.Command">
  <EnableRules>
    <EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.ShowMenu" />
  </EnableRules>
  <DisplayRules />
  <Actions />
</CommandDefinition>
<CommandDefinition Id="new.new_systemintake.ViewIntakeRequest.Command">
  <EnableRules>
    <EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.CanViewIntake" />
  </EnableRules>
  <DisplayRules />
  <Actions>
    <JavaScriptFunction Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
                        FunctionName="ITGov_ViewIntakeRequest">
      <CrmParameter Value="PrimaryControl" />
    </JavaScriptFunction>
  </Actions>
</CommandDefinition>
<CommandDefinition Id="new.new_systemintake.ViewDraftBusinessCase.Command">
  <EnableRules>
    <EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.CanViewDraftBusinessCase" />
  </EnableRules>
  <DisplayRules />
  <Actions>
    <JavaScriptFunction Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
                        FunctionName="ITGov_ViewDraftBusinessCase">
      <CrmParameter Value="PrimaryControl" />
    </JavaScriptFunction>
  </Actions>
</CommandDefinition>
<CommandDefinition Id="new.new_systemintake.ViewFinalBusinessCase.Command">
  <EnableRules>
    <EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.CanViewFinalBusinessCase" />
  </EnableRules>
  <DisplayRules />
  <Actions>
    <JavaScriptFunction Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
                        FunctionName="ITGov_ViewFinalBusinessCase">
      <CrmParameter Value="PrimaryControl" />
    </JavaScriptFunction>
  </Actions>
</CommandDefinition>
<CommandDefinition Id="new.new_systemintake.ReturnToCurrentStep.Command">
  <EnableRules>
    <EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.IsViewingPreviousStep" />
  </EnableRules>
  <DisplayRules />
  <Actions>
    <JavaScriptFunction Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
                        FunctionName="ITGov_ReturnToCurrentStep">
      <CrmParameter Value="PrimaryControl" />
    </JavaScriptFunction>
  </Actions>
</CommandDefinition>
```

Replace `<EnableRules />` inside `<RuleDefinitions>` (or add inside
`<EnableRules>`):

```xml
<EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.ShowMenu">
  <CustomRule Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
              FunctionName="ITGov_ViewProcessStep_ShowMenu"
              Default="false">
    <CrmParameter Value="PrimaryControl" />
  </CustomRule>
</EnableRule>
<EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.CanViewIntake">
  <CustomRule Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
              FunctionName="ITGov_ViewProcessStep_CanView"
              Default="false">
    <CrmParameter Value="PrimaryControl" />
    <StringParameter Value="INTAKE" />
  </CustomRule>
</EnableRule>
<EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.CanViewDraftBusinessCase">
  <CustomRule Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
              FunctionName="ITGov_ViewProcessStep_CanView"
              Default="false">
    <CrmParameter Value="PrimaryControl" />
    <StringParameter Value="BUSINESS_CASE" />
  </CustomRule>
</EnableRule>
<EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.CanViewFinalBusinessCase">
  <CustomRule Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
              FunctionName="ITGov_ViewProcessStep_CanView"
              Default="false">
    <CrmParameter Value="PrimaryControl" />
    <StringParameter Value="FINAL_BUSINESS_CASE" />
  </CustomRule>
</EnableRule>
<EnableRule Id="new.new_systemintake.ViewProcessStep.EnableRule.IsViewingPreviousStep">
  <CustomRule Library="$webresource:new_itgov/js/request/requestViewProcessStepCommands.js"
              FunctionName="ITGov_ViewProcessStep_IsViewingPreviousStep"
              Default="false">
    <CrmParameter Value="PrimaryControl" />
  </CustomRule>
</EnableRule>
```

In Ribbon Workbench the same structure is: a Flyout button in the main
form's command bar, a Menu Section with four Buttons, five Commands with the
JavaScript actions above, and five Enable Rules of type Custom Rule
(Default = False) with the parameters above.

## Testing

1. Draft request on Requester View: no "View Process Step" button.
2. Draft Business Case request: the flyout shows Intake Request only.
   Opening it shows the intake read only; the flyout then shows Return to
   Current Step.
3. Return to Current Step: business case fields are editable again.
4. Admin View on any request: no "View Process Step" button.
5. Admin sends a Final Business Case request back to Draft: Final Business
   Case disappears from the flyout; Draft Business Case remains.
