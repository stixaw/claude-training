import { useState } from 'react';

interface AddServiceFormProps {
  onAdd: (name: string, url: string) => void;
}

export function AddServiceForm({ onAdd }: AddServiceFormProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [nameError, setNameError] = useState('');
  const [urlError, setUrlError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    let valid = true;

    if (!name.trim()) {
      setNameError('Name is required');
      valid = false;
    }

    if (!url.trim()) {
      setUrlError('URL is required');
      valid = false;
    } else if (!url.trim().startsWith('http://') && !url.trim().startsWith('https://')) {
      setUrlError('Must be a valid URL');
      valid = false;
    }

    if (!valid) return;

    onAdd(name.trim(), url.trim());
    setName('');
    setUrl('');
    setNameError('');
    setUrlError('');
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #E5E7EB',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
  };

  const errorStyle: React.CSSProperties = {
    color: '#EF4444',
    fontSize: '12px',
    marginTop: '4px',
  };

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        padding: '16px',
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 200px' }}>
            <input
              data-test="pde-add-service-input-name"
              type="text"
              placeholder="Service name"
              maxLength={100}
              value={name}
              onChange={e => {
                setName(e.target.value);
                if (nameError) setNameError('');
              }}
              style={inputStyle}
            />
            {nameError && <p style={errorStyle}>{nameError}</p>}
          </div>
          <div style={{ flex: '2 1 300px' }}>
            <input
              data-test="pde-add-service-input-url"
              type="url"
              placeholder="Health endpoint URL"
              value={url}
              onChange={e => {
                setUrl(e.target.value);
                if (urlError) setUrlError('');
              }}
              style={inputStyle}
            />
            {urlError && <p style={errorStyle}>{urlError}</p>}
          </div>
          <div style={{ flex: '0 0 auto', alignSelf: 'flex-start' }}>
            <button
              data-test="pde-add-service-button-submit"
              type="submit"
              style={{
                backgroundColor: '#3B82F6',
                color: '#FFFFFF',
                fontSize: '14px',
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Add Service
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
