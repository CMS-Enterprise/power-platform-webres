import { useEffect, useMemo, useState } from 'react';

import {
  navigateToDashboard,
  navigateToGovernanceOverview,
  navigateToIntake,
  navigateToRequestType
} from '../../app/routes';
import { linkedSystemsRepository } from '../../data/linkedSystemsRepository';
import type { IntakeRequestType } from '../../domain/intake';
import {
  formatSystemRelationships,
  systemRelationshipOptions,
  type CmsSystemOption,
  type LinkedSystem,
  type SystemRelationship
} from '../../domain/linkedSystems';

type LinkedSystemsProps = {
  requestId: string;
};

type SortKey = 'name' | 'relationships';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function LinkedSystems({ requestId }: LinkedSystemsProps) {
  const [systems, setSystems] = useState<LinkedSystem[]>([]);
  const [requestType, setRequestType] = useState<IntakeRequestType | ''>('');
  const [doesNotSupportSystems, setDoesNotSupportSystems] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<CmsSystemOption[]>([]);
  const [selectedSystem, setSelectedSystem] = useState<CmsSystemOption | null>(
    null
  );
  const [relationships, setRelationships] = useState<SystemRelationship[]>([]);
  const [otherDescription, setOtherDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAscending, setSortAscending] = useState(true);

  useEffect(() => {
    let active = true;

    void linkedSystemsRepository
      .load(requestId)
      .then(data => {
        if (!active) return;
        setSystems(data.systems);
        setDoesNotSupportSystems(data.doesNotSupportSystems);
        setRequestType(data.requestType);
      })
      .catch(loadError => {
        if (active)
          setError(
            getErrorMessage(loadError, 'Linked systems could not be loaded.')
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestId]);

  useEffect(() => {
    if (!adding || selectedSystem || searchTerm.trim().length < 2) {
      return;
    }

    let active = true;
    const timeout = window.setTimeout(() => {
      setSearching(true);
      void linkedSystemsRepository
        .searchSystems(searchTerm)
        .then(results => {
          if (active) setSearchResults(results);
        })
        .catch(searchError => {
          if (active)
            setError(
              getErrorMessage(searchError, 'CMS systems could not be searched.')
            );
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [adding, searchTerm, selectedSystem]);

  const sortedSystems = useMemo(() => {
    const sorted = [...systems].sort((left, right) => {
      const leftValue =
        sortKey === 'name'
          ? left.systemName
          : formatSystemRelationships(left.relationships);
      const rightValue =
        sortKey === 'name'
          ? right.systemName
          : formatSystemRelationships(right.relationships);
      return leftValue.localeCompare(rightValue);
    });
    return sortAscending ? sorted : sorted.reverse();
  }, [sortAscending, sortKey, systems]);

  function changeSort(nextSortKey: SortKey) {
    if (nextSortKey === sortKey) {
      setSortAscending(current => !current);
    } else {
      setSortKey(nextSortKey);
      setSortAscending(true);
    }
  }

  function resetAddForm() {
    setAdding(false);
    setSearchTerm('');
    setSearchResults([]);
    setSelectedSystem(null);
    setRelationships([]);
    setOtherDescription('');
    setFormError('');
  }

  function toggleRelationship(relationship: SystemRelationship) {
    setRelationships(current =>
      current.includes(relationship)
        ? current.filter(value => value !== relationship)
        : [...current, relationship]
    );
  }

  async function addSystem() {
    if (!selectedSystem) {
      setFormError('Select a CMS system.');
      return;
    }
    if (!relationships.length) {
      setFormError('Select at least one relationship.');
      return;
    }
    if (relationships.includes(971270004) && !otherDescription.trim().length) {
      setFormError('Describe the other relationship.');
      return;
    }
    if (systems.some(system => system.systemId === selectedSystem.id)) {
      setFormError('That CMS system is already linked to this request.');
      return;
    }

    setBusy(true);
    setError('');
    setFormError('');
    try {
      const created = await linkedSystemsRepository.create(
        requestId,
        selectedSystem,
        relationships,
        otherDescription.trim()
      );
      setSystems(current => [...current, created]);
      setDoesNotSupportSystems(false);
      resetAddForm();
    } catch (createError) {
      setError(
        getErrorMessage(createError, 'The CMS system could not be linked.')
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeSystem(system: LinkedSystem) {
    if (!window.confirm(`Remove ${system.systemName} from this request?`))
      return;

    setBusy(true);
    setError('');
    try {
      await linkedSystemsRepository.remove(system.id);
      setSystems(current => current.filter(item => item.id !== system.id));
    } catch (removeError) {
      setError(
        getErrorMessage(removeError, 'The linked system could not be removed.')
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeNoSystemsAnswer(checked: boolean) {
    const previousValue = doesNotSupportSystems;
    setDoesNotSupportSystems(checked);
    setBusy(true);
    setError('');
    try {
      await linkedSystemsRepository.setDoesNotSupportSystems(
        requestId,
        checked
      );
    } catch (saveError) {
      setDoesNotSupportSystems(previousValue);
      setError(getErrorMessage(saveError, 'The answer could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  function goBack() {
    if (requestType === 'new') {
      navigateToGovernanceOverview(requestId);
    } else {
      navigateToRequestType(requestId);
    }
  }

  const canContinue = systems.length > 0 || doesNotSupportSystems;

  return (
    <main className="shell linked-systems-page">
      <h1>Does this request involve any CMS systems?</h1>
      <p className="linked-systems-lead">
        If you are requesting a Life Cycle ID (LCID) and governance approval for
        a new IT investment that is part of an existing system, include the
        additional details below.
      </p>
      <p className="required-fields">
        Fields marked with an asterisk (<span>*</span>) are required.
      </p>

      <section className="linked-systems-guidance">
        <h2>Does this project support or involve any other CMS systems?</h2>
        <p>Please add a CMS system here if:</p>
        <ul>
          <li>This is the primary contract to fund a system</li>
          <li>
            Funding allocated to this project supports a system, even when it is
            not the primary support contract
          </li>
          <li>This project uses a system in its technical solution</li>
          <li>Your project is used by another system to support its need</li>
          <li>Your project has another relationship with a CMS system</li>
        </ul>
        <p>
          If you are unsure or need help, contact the Governance Admin Team at{' '}
          <a href="mailto:IT_Governance@cms.hhs.gov">
            IT_Governance@cms.hhs.gov
          </a>
          .
        </p>
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          <h2>We couldn’t complete that action</h2>
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="loading" aria-live="polite">
          <span className="spinner" /> Loading linked systems…
        </div>
      ) : (
        <>
          <button
            className="button-secondary"
            onClick={() => setAdding(true)}
            disabled={doesNotSupportSystems || adding || busy}
          >
            Add a system
          </button>

          {adding && (
            <section className="linked-system-form" aria-label="Add a system">
              <h2>Add a CMS system</h2>
              {formError && (
                <p className="field-error" role="alert">
                  {formError}
                </p>
              )}

              <label htmlFor="system-search">
                CMS system <span className="required-marker">*</span>
              </label>
              {selectedSystem ? (
                <div className="selected-system">
                  <strong>{selectedSystem.name}</strong>
                  {selectedSystem.acronym && ` (${selectedSystem.acronym})`}
                  <button
                    className="button-link"
                    onClick={() => setSelectedSystem(null)}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <input
                    id="system-search"
                    value={searchTerm}
                    onChange={event => {
                      const nextSearchTerm = event.target.value;
                      setSearchTerm(nextSearchTerm);
                      if (nextSearchTerm.trim().length < 2) {
                        setSearchResults([]);
                        setSearching(false);
                      } else {
                        setSearching(true);
                      }
                    }}
                    placeholder="Enter at least 2 characters"
                    autoComplete="off"
                  />
                  {searching && <p>Searching CMS systems…</p>}
                  {!searching && searchTerm.trim().length >= 2 && (
                    <ul className="system-search-results">
                      {searchResults.length ? (
                        searchResults.map(system => (
                          <li key={system.id}>
                            <button
                              className="button-link"
                              onClick={() => {
                                setSelectedSystem(system);
                                setSearchResults([]);
                                setSearching(false);
                              }}
                            >
                              {system.name}
                              {system.acronym && ` (${system.acronym})`}
                            </button>
                          </li>
                        ))
                      ) : (
                        <li>No matching CMS systems found.</li>
                      )}
                    </ul>
                  )}
                </>
              )}

              <fieldset>
                <legend>
                  Relationships <span className="required-marker">*</span>
                </legend>
                {systemRelationshipOptions.map(option => (
                  <label className="checkbox-label" key={option.value}>
                    <input
                      type="checkbox"
                      checked={relationships.includes(option.value)}
                      onChange={() => toggleRelationship(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>

              {relationships.includes(971270004) && (
                <div>
                  <label htmlFor="other-relationship">
                    Describe the other relationship{' '}
                    <span className="required-marker">*</span>
                  </label>
                  <textarea
                    id="other-relationship"
                    value={otherDescription}
                    onChange={event => setOtherDescription(event.target.value)}
                  />
                </div>
              )}

              <div className="linked-system-form-actions">
                <button onClick={() => void addSystem()} disabled={busy}>
                  {busy ? 'Adding…' : 'Add system'}
                </button>
                <button
                  className="button-secondary"
                  onClick={resetAddForm}
                  disabled={busy}
                >
                  Cancel
                </button>
              </div>
            </section>
          )}

          <label className="no-systems-answer">
            <input
              type="checkbox"
              checked={doesNotSupportSystems}
              disabled={(systems.length > 0 && !doesNotSupportSystems) || busy}
              onChange={event =>
                void changeNoSystemsAnswer(event.target.checked)
              }
            />
            Or check this box if this project does not support or use any
            existing CMS systems
          </label>

          <div className="linked-systems-table-wrapper">
            <table className="linked-systems-table">
              <thead>
                <tr>
                  <th scope="col">
                    <button
                      className="table-sort"
                      onClick={() => changeSort('name')}
                    >
                      System name{' '}
                      {sortKey === 'name' && (sortAscending ? '↑' : '↓')}
                    </button>
                  </th>
                  <th scope="col">
                    <button
                      className="table-sort"
                      onClick={() => changeSort('relationships')}
                    >
                      Relationships{' '}
                      {sortKey === 'relationships' &&
                        (sortAscending ? '↑' : '↓')}
                    </button>
                  </th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedSystems.map(system => (
                  <tr key={system.id}>
                    <td data-label="System name">{system.systemName}</td>
                    <td data-label="Relationships">
                      {formatSystemRelationships(system.relationships)}
                      {system.otherDescription && (
                        <small>Other: {system.otherDescription}</small>
                      )}
                    </td>
                    <td data-label="Actions">
                      <button
                        className="button-link danger"
                        onClick={() => void removeSystem(system)}
                        disabled={busy}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!systems.length && (
              <div className="linked-systems-empty" role="status">
                <strong aria-hidden="true">ⓘ</strong>
                <span>
                  You have not yet listed any systems related to this request or
                  your project.
                </span>
              </div>
            )}
          </div>

          {!canContinue && (
            <p className="linked-systems-validation" role="status">
              Add a CMS system or indicate that this project does not use an
              existing CMS system to continue.
            </p>
          )}

          <div className="linked-systems-actions">
            <button className="button-secondary" onClick={goBack}>
              Back
            </button>
            <button
              onClick={() => navigateToIntake(requestId, 'contact')}
              disabled={!canContinue || busy}
            >
              Continue
            </button>
          </div>

          <button className="back-link" onClick={navigateToDashboard}>
            ← Return to requests
          </button>
        </>
      )}
    </main>
  );
}
