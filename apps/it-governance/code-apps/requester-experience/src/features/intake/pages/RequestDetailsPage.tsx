import {
  CheckboxGroup,
  DraftInput,
  DraftSelect,
  DraftTextArea,
  FormField,
  RadioGroup,
  RequiredFieldsText
} from '../../../components/form/FormControls';
import type { IntakePageProps } from '../types';

const requestTypeOptions = [
  ['new', 'Add a new system or service'],
  ['change', 'Major changes or upgrades to an existing system or service'],
  ['recompete', 'Re-compete a contract without changes'],
  ['shutdown', 'Shutdown'],
  ['other', 'Other']
] as const;

const yesNoOptions = [
  ['yes', 'Yes'],
  ['no', 'No']
] as const;

const softwareOptions = [...yesNoOptions, ['unsure', 'Not sure'] as const];

const acquisitionOptions = [
  ['contractor', 'Furnished by the contractor'],
  ['ela', 'Acquired through an ELA or internal source'],
  ['government', 'Government-furnished software'],
  ['unknown', 'Not yet determined'],
  ['other', 'Other']
] as const;

export function RequestDetailsPage({
  draft,
  setDraft,
  errors
}: IntakePageProps) {
  return (
    <>
      <h1>Request details</h1>
      <p className="lead">
        Tell the Governance Team about your project or idea. This information
        helps CMS understand your business need and proposed approach.
      </p>
      <RequiredFieldsText />

      <div className="two-col">
        <FormField
          id="name"
          label="Project or request name"
          required
          error={errors.name}
        >
          <DraftInput draft={draft} setDraft={setDraft} name="name" />
        </FormField>
        <FormField id="acronym" label="Project acronym">
          <DraftInput draft={draft} setDraft={setDraft} name="acronym" />
        </FormField>
      </div>

      <FormField
        id="requestType"
        label="What type of request is this?"
        required
        error={errors.requestType}
      >
        <RadioGroup
          draft={draft}
          setDraft={setDraft}
          name="requestType"
          options={requestTypeOptions}
        />
      </FormField>

      <FormField
        id="businessNeed"
        label="Describe the business or user need"
        required
        error={errors.businessNeed}
        hint="Explain the problem, who is affected, and why CMS should address it."
      >
        <DraftTextArea draft={draft} setDraft={setDraft} name="businessNeed" />
      </FormField>

      <FormField
        id="proposedSolution"
        label="Describe your proposed solution"
        required
        error={errors.proposedSolution}
      >
        <DraftTextArea
          draft={draft}
          setDraft={setDraft}
          name="proposedSolution"
        />
      </FormField>

      <FormField
        id="priorityAlignment"
        label="How does this align with organizational priorities?"
        required
        error={errors.priorityAlignment}
      >
        <DraftTextArea
          draft={draft}
          setDraft={setDraft}
          name="priorityAlignment"
        />
      </FormField>

      <FormField
        id="currentStage"
        label="Where are you in the process?"
        required
        error={errors.currentStage}
      >
        <DraftSelect draft={draft} setDraft={setDraft} name="currentStage">
          <option value="idea">Just an idea</option>
          <option value="research">I have done some initial research</option>
          <option value="development">Initial development underway</option>
          <option value="operations">Operations and Maintenance</option>
          <option value="recompete">
            O&amp;M with a different direction planned
          </option>
          <option value="services">This project is a services contract</option>
        </DraftSelect>
      </FormField>

      <FormField
        id="eaSupport"
        label="Do you need support from Enterprise Architecture?"
        required
        error={errors.eaSupport}
      >
        <RadioGroup
          draft={draft}
          setDraft={setDraft}
          name="eaSupport"
          options={yesNoOptions}
        />
      </FormField>

      <FormField
        id="usesAi"
        label="Will this request use artificial intelligence technologies?"
        required
        error={errors.usesAi}
      >
        <RadioGroup
          draft={draft}
          setDraft={setDraft}
          name="usesAi"
          options={yesNoOptions}
        />
      </FormField>

      <FormField
        id="usesSoftware"
        label="Will this request use software products?"
        required
        error={errors.usesSoftware}
      >
        <RadioGroup
          draft={draft}
          setDraft={setDraft}
          name="usesSoftware"
          options={softwareOptions}
        />
      </FormField>

      {draft.usesSoftware && draft.usesSoftware !== 'no' && (
        <FormField
          id="acquisitionMethods"
          label="How will the software be acquired?"
          required
          error={errors.acquisitionMethods}
        >
          <CheckboxGroup
            values={draft.acquisitionMethods}
            setValues={acquisitionMethods =>
              setDraft({ ...draft, acquisitionMethods })
            }
            options={acquisitionOptions}
          />
        </FormField>
      )}
    </>
  );
}
