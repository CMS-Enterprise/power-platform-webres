import type { ChangeEvent } from 'react';

import type { IntakeDraft } from '../../../domain/intake';

type DocumentsPageProps = {
  draft: IntakeDraft;
  busy: boolean;
  uploadDocument: (file: File) => void;
  removeDocument: (documentId: string) => void;
};

export function DocumentsPage({
  draft,
  busy,
  uploadDocument,
  removeDocument
}: DocumentsPageProps) {
  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      uploadDocument(file);
    }

    event.target.value = '';
  }

  return (
    <>
      <h1>Documents</h1>
      <p className="lead">
        Upload any existing documentation that will help the Governance Team
        understand your request.
      </p>
      <div className="upload-box" aria-busy={busy}>
        <label
          className={`button-secondary file-button${busy ? ' disabled' : ''}`}
        >
          Choose files
          <input type="file" hidden disabled={busy} onChange={selectFile} />
        </label>
        <span>
          {busy
            ? 'Uploading…'
            : 'Maximum file size is determined by Dataverse.'}
        </span>
      </div>

      {draft.documents.length === 0 ? (
        <p>No documents have been uploaded.</p>
      ) : (
        <ul className="document-list">
          {draft.documents.map(document => (
            <li key={document.id}>
              <span>
                <strong>{document.name}</strong>
                {document.createdOn && (
                  <small>
                    Uploaded {new Date(document.createdOn).toLocaleDateString()}
                  </small>
                )}
              </span>
              <button
                type="button"
                className="button-link danger"
                disabled={busy}
                onClick={() => removeDocument(document.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
