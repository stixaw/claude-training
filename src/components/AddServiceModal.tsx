import { useState, useEffect, useRef } from 'react';

interface AddServiceModalProps {
  onAdd: (name: string, url: string) => void;
  onClose: () => void;
}

export function AddServiceModal({ onAdd, onClose }: AddServiceModalProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();

    if (!trimmedName) return setError('Name is required.');
    if (!trimmedUrl) return setError('URL is required.');

    try {
      new URL(trimmedUrl);
    } catch {
      return setError('Please enter a valid URL (e.g. https://example.com).');
    }

    onAdd(trimmedName, trimmedUrl);
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add service</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <label className="form-field">
            <span className="form-label">Name</span>
            <input
              ref={nameRef}
              className="form-input"
              type="text"
              placeholder="My API"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
            />
          </label>
          <label className="form-field">
            <span className="form-label">URL</span>
            <input
              className="form-input"
              type="text"
              placeholder="https://example.com"
              value={url}
              onChange={e => { setUrl(e.target.value); setError(''); }}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add service</button>
          </div>
        </form>
      </div>
    </div>
  );
}
