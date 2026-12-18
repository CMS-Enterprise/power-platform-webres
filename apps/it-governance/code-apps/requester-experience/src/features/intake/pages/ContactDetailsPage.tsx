import {
  CheckboxGroup,
  DraftSelect,
  FormField,
  RadioGroup,
  RequiredFieldsText
} from '../../../components/form/FormControls';
import {
  UserLookup,
  type UserSearchResult
} from '../../../components/form/UserLookup';
import {
  additionalContactComponents,
  additionalContactRoles
} from '../../../data/choiceMappings';
import type { ContactDraft } from '../../../domain/intake';
import { componentOptions } from '../intakeSteps';
import type { IntakePageProps } from '../types';

type PrimaryContactConfig = {
  idKey: 'requesterId' | 'businessOwnerId' | 'productManagerId';
  nameKey: 'requesterName' | 'businessOwnerName' | 'productManagerName';
  componentKey:
    | 'requesterComponent'
    | 'businessOwnerComponent'
    | 'productManagerComponent';
  personLabel: string;
  componentLabel: string;
};

const primaryContacts: PrimaryContactConfig[] = [
  {
    idKey: 'requesterId',
    nameKey: 'requesterName',
    componentKey: 'requesterComponent',
    personLabel: 'Requester',
    componentLabel: 'Requester component'
  },
  {
    idKey: 'businessOwnerId',
    nameKey: 'businessOwnerName',
    componentKey: 'businessOwnerComponent',
    personLabel: 'Business owner',
    componentLabel: 'Business owner component'
  },
  {
    idKey: 'productManagerId',
    nameKey: 'productManagerName',
    componentKey: 'productManagerComponent',
    personLabel: 'CMS project/product manager',
    componentLabel: 'Product manager component'
  }
];

const governanceTeamOptions = [
  ['trb', 'Technical Review Board (TRB)'],
  ['ispg', 'OIT Security and Privacy Group (ISPG)'],
  ['ea', 'Enterprise Architecture (EA)']
] as const;

export function ContactDetailsPage({
  draft,
  setDraft,
  errors
}: IntakePageProps) {
  function selectPrimaryContact(
    config: PrimaryContactConfig,
    user: UserSearchResult
  ) {
    setDraft({
      ...draft,
      [config.idKey]: user.systemuserid,
      [config.nameKey]: user.fullname ?? ''
    });
  }

  function updateAdditionalContact(
    index: number,
    update: Partial<ContactDraft>
  ) {
    const contacts = draft.contacts.map((contact, contactIndex) =>
      contactIndex === index ? { ...contact, ...update } : contact
    );

    setDraft({ ...draft, contacts });
  }

  function addAdditionalContact() {
    setDraft({
      ...draft,
      contacts: [
        ...draft.contacts,
        { userId: '', name: '', component: '', roles: [] }
      ]
    });
  }

  function removeAdditionalContact(index: number) {
    setDraft({
      ...draft,
      contacts: draft.contacts.filter(
        (_, contactIndex) => contactIndex !== index
      )
    });
  }

  return (
    <>
      <h1>Contact details</h1>
      <p className="lead">
        Tell us who is involved with this request. The Governance Team may
        contact these people with questions.
      </p>
      <RequiredFieldsText />

      {primaryContacts.map(config => (
        <div className="two-col" key={config.idKey}>
          <UserLookup
            id={config.idKey}
            label={config.personLabel}
            required
            value={draft[config.nameKey]}
            userId={draft[config.idKey]}
            error={errors[config.idKey]}
            onSelect={user => selectPrimaryContact(config, user)}
            onClear={query =>
              setDraft({
                ...draft,
                [config.idKey]: '',
                [config.nameKey]: query
              })
            }
          />
          <FormField
            id={config.componentKey}
            label={config.componentLabel}
            required
            error={errors[config.componentKey]}
          >
            <DraftSelect
              draft={draft}
              setDraft={setDraft}
              name={config.componentKey}
            >
              {componentOptions.map(component => (
                <option key={component}>{component}</option>
              ))}
            </DraftSelect>
          </FormField>
        </div>
      ))}

      <fieldset id="field-governanceTeamsPresent">
        <legend>
          Have you started collaborating with any governance teams?{' '}
          <span className="required">(Required)</span>
        </legend>
        <p className="hint">
          Select yes if you are already working with the TRB, ISPG, or
          Enterprise Architecture.
        </p>
        {errors.governanceTeamsPresent && (
          <p className="error-text">{errors.governanceTeamsPresent}</p>
        )}
        <RadioGroup
          draft={draft}
          setDraft={setDraft}
          name="governanceTeamsPresent"
          options={[
            ['yes', 'Yes'],
            ['no', 'No']
          ]}
        />
      </fieldset>

      {draft.governanceTeamsPresent === 'yes' && (
        <FormField
          id="governanceTeams"
          label="Which teams?"
          required
          error={errors.governanceTeams}
        >
          <CheckboxGroup
            values={draft.governanceTeams}
            setValues={governanceTeams =>
              setDraft({ ...draft, governanceTeams })
            }
            options={governanceTeamOptions}
          />
        </FormField>
      )}

      <h2>Additional contacts</h2>
      <p>Add anyone else who should be able to collaborate on this request.</p>

      {draft.contacts.map((contact, index) => (
        <div className="repeat-contact" key={contact.id ?? index}>
          <UserLookup
            id={`contact-${index}`}
            label="Contact"
            required
            value={contact.name}
            userId={contact.userId}
            error={errors[`contact-${index}`]}
            onSelect={user =>
              updateAdditionalContact(index, {
                userId: user.systemuserid,
                name: user.fullname ?? ''
              })
            }
            onClear={query =>
              updateAdditionalContact(index, { userId: '', name: query })
            }
          />
          <FormField
            id={`contact-component-${index}`}
            label="Component"
            required
            error={errors[`contact-component-${index}`]}
          >
            <select
              id={`contact-component-${index}`}
              value={contact.component}
              onChange={event =>
                updateAdditionalContact(index, {
                  component: event.target.value
                })
              }
            >
              <option value="">- Select -</option>
              {additionalContactComponents.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            id={`contact-roles-${index}`}
            label="Role(s)"
            required
            error={errors[`contact-roles-${index}`]}
          >
            <CheckboxGroup
              values={contact.roles}
              setValues={roles => updateAdditionalContact(index, { roles })}
              options={additionalContactRoles.map(([value, label]) => [
                String(value),
                label
              ])}
            />
          </FormField>
          <button
            type="button"
            className="button-link danger"
            onClick={() => removeAdditionalContact(index)}
          >
            Remove contact
          </button>
        </div>
      ))}

      <button
        type="button"
        className="button-secondary"
        onClick={addAdditionalContact}
      >
        Add a contact
      </button>
    </>
  );
}
