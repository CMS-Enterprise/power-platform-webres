import {
  DraftInput,
  DraftSelect,
  FormField,
  RadioGroup,
  RequiredFieldsText
} from '../../../components/form/FormControls';
import type { FundingDraft } from '../../../domain/intake';
import type { IntakePageProps } from '../types';

export function ContractDetailsPage({
  draft,
  setDraft,
  errors
}: IntakePageProps) {
  function updateFundingSource(index: number, update: Partial<FundingDraft>) {
    const fundingSources = draft.fundingSources.map(
      (fundingSource, fundingIndex) =>
        fundingIndex === index ? { ...fundingSource, ...update } : fundingSource
    );

    setDraft({ ...draft, fundingSources });
  }

  function addFundingSource() {
    setDraft({
      ...draft,
      fundingSources: [
        ...draft.fundingSources,
        { projectNumber: '', investments: '' }
      ]
    });
  }

  function removeFundingSource(index: number) {
    setDraft({
      ...draft,
      fundingSources: draft.fundingSources.filter(
        (_, fundingIndex) => fundingIndex !== index
      )
    });
  }

  return (
    <>
      <h1>Contract details</h1>
      <p className="lead">
        Provide any funding and acquisition information currently available.
        Estimates may be updated later.
      </p>
      <RequiredFieldsText />

      <FormField
        id="existingFunding"
        label="Does this request have existing funding?"
        required
        error={errors.existingFunding}
      >
        <RadioGroup
          draft={draft}
          setDraft={setDraft}
          name="existingFunding"
          options={[
            ['yes', 'Yes'],
            ['no', 'No']
          ]}
        />
      </FormField>

      {draft.existingFunding === 'yes' && (
        <section id="field-fundingSources">
          <h2>Funding sources</h2>
          {errors.fundingSources && (
            <p className="error-text">{errors.fundingSources}</p>
          )}
          {draft.fundingSources.map((fundingSource, index) => (
            <div className="repeat-row" key={fundingSource.id ?? index}>
              <input
                aria-label="Project number"
                placeholder="Project number"
                value={fundingSource.projectNumber}
                onChange={event =>
                  updateFundingSource(index, {
                    projectNumber: event.target.value
                  })
                }
              />
              <input
                aria-label="Investment"
                placeholder="Investment(s)"
                value={fundingSource.investments}
                onChange={event =>
                  updateFundingSource(index, {
                    investments: event.target.value
                  })
                }
              />
              <button
                type="button"
                className="button-link danger"
                onClick={() => removeFundingSource(index)}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="button-secondary"
            onClick={addFundingSource}
          >
            Add a funding source
          </button>
        </section>
      )}

      <FormField
        id="contractStatus"
        label="What is the status of contract support?"
        required
        error={errors.contractStatus}
      >
        <DraftSelect draft={draft} setDraft={setDraft} name="contractStatus">
          <option value="have">We have contract support</option>
          <option value="progress">Acquisition planning is in progress</option>
          <option value="notStarted">
            Acquisition planning has not started
          </option>
          <option value="notNeeded">Contract support is not needed</option>
          <option value="unknown">Unknown</option>
        </DraftSelect>
      </FormField>

      {draft.contractStatus === 'have' && (
        <>
          <div className="two-col">
            <FormField
              id="contractor"
              label="Contractor"
              required
              error={errors.contractor}
            >
              <DraftInput draft={draft} setDraft={setDraft} name="contractor" />
            </FormField>
            <FormField
              id="contractNumber"
              label="Contract number"
              required
              error={errors.contractNumber}
            >
              <DraftInput
                draft={draft}
                setDraft={setDraft}
                name="contractNumber"
              />
            </FormField>
          </div>
          <div className="two-col">
            <FormField id="contractStart" label="Period of performance start">
              <DraftInput
                type="date"
                draft={draft}
                setDraft={setDraft}
                name="contractStart"
              />
            </FormField>
            <FormField id="contractEnd" label="Period of performance end">
              <DraftInput
                type="date"
                draft={draft}
                setDraft={setDraft}
                name="contractEnd"
              />
            </FormField>
          </div>
        </>
      )}

      <h2>Estimated spending</h2>
      <div className="two-col">
        <FormField id="currentSpending" label="Current annual spending ($)">
          <DraftInput
            type="number"
            min="0"
            draft={draft}
            setDraft={setDraft}
            name="currentSpending"
          />
        </FormField>
        <FormField
          id="currentItPercent"
          label="IT portion of current spending (%)"
          error={errors.currentItPercent}
        >
          <DraftInput
            type="number"
            min="0"
            max="100"
            draft={draft}
            setDraft={setDraft}
            name="currentItPercent"
          />
        </FormField>
        <FormField id="plannedSpending" label="Planned first-year spending ($)">
          <DraftInput
            type="number"
            min="0"
            draft={draft}
            setDraft={setDraft}
            name="plannedSpending"
          />
        </FormField>
        <FormField
          id="plannedItPercent"
          label="IT portion of planned spending (%)"
          error={errors.plannedItPercent}
        >
          <DraftInput
            type="number"
            min="0"
            max="100"
            draft={draft}
            setDraft={setDraft}
            name="plannedItPercent"
          />
        </FormField>
      </div>
    </>
  );
}
