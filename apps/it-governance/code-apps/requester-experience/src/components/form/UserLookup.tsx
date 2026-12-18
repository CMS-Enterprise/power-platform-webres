import { useState } from 'react';

import { intakeRepository } from '../../data/intakeRepository';

import { FormField } from './FormControls';

export type UserSearchResult = {
  systemuserid: string;
  fullname?: string;
  internalemailaddress?: string;
};

type UserLookupProps = {
  id: string;
  label: string;
  value: string;
  userId: string;
  required?: boolean;
  error?: string;
  onSelect: (user: UserSearchResult) => void;
  onClear: (query: string) => void;
};

export function UserLookup({
  id,
  label,
  value,
  userId,
  required = false,
  error,
  onSelect,
  onClear
}: UserLookupProps) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  async function search() {
    setSearching(true);
    setSearchError('');

    try {
      setResults(await intakeRepository.searchUsers(query));
    } catch (searchFailure) {
      setResults([]);
      setSearchError(
        searchFailure instanceof Error
          ? searchFailure.message
          : 'Users could not be searched.'
      );
    } finally {
      setSearching(false);
    }
  }

  function selectUser(user: UserSearchResult) {
    onSelect(user);
    setQuery(user.fullname ?? '');
    setResults([]);
  }

  return (
    <FormField id={id} label={label} required={required} error={error}>
      <div className="lookup">
        <input
          id={id}
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setResults([]);
            setSearchError('');
            if (userId) onClear(event.target.value);
          }}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault();
              void search();
            }
          }}
        />
        <button
          type="button"
          className="button-secondary"
          onClick={() => void search()}
          disabled={query.trim().length < 2 || searching}
        >
          {searching ? 'Searching…' : 'Search'}
        </button>
      </div>
      <div className="hint">
        {userId
          ? 'User selected. Search again to change this person.'
          : 'Enter at least two characters, then select a Dataverse user.'}
      </div>
      {searchError && (
        <div className="error-text" role="alert">
          {searchError}
        </div>
      )}
      {results.length > 0 && (
        <ul className="lookup-results">
          {results.map(user => (
            <li key={user.systemuserid}>
              <button type="button" onClick={() => selectUser(user)}>
                <strong>{user.fullname}</strong>
                <small>{user.internalemailaddress}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </FormField>
  );
}
