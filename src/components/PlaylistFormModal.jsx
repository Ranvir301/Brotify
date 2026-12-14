import React, { useEffect, useState } from 'react';

// Used for both "Create playlist" and "Edit details".
// Pass `initial` to edit an existing playlist.
export default function PlaylistFormModal({ initial, title = 'Create playlist', submitLabel = 'Create', onSubmit, onClose }) {
  const [name, setName] = useState(initial ? initial.name : '');
  const [description, setDescription] = useState(initial ? initial.description : '');

  // press Esc to close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const canSubmit = name.trim().length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canSubmit) return;
    onSubmit(name.trim(), description.trim());
  };

  return (
    <div style={overlayStyle} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form
        style={modalStyle}
        className="animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3 style={modalTitleStyle}>{title}</h3>

        <label style={labelStyle}>Name</label>
        <input
          autoFocus
          type="text"
          maxLength={60}
          placeholder="My playlist"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
        />

        <label style={labelStyle}>Description (optional)</label>
        <textarea
          rows={3}
          maxLength={200}
          placeholder="Add a short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ ...inputStyle, resize: 'none' }}
        />

        <div style={buttonRowStyle}>
          <button type="button" style={cancelBtnStyle} onClick={onClose}>Cancel</button>
          <button type="submit" disabled={!canSubmit} style={submitBtnStyle(canSubmit)}>
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

// Styling
const overlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 900,
};

const modalStyle = {
  width: '400px',
  maxWidth: '90vw',
  backgroundColor: '#16294A',
  border: '1px solid #2A4166',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
  display: 'flex',
  flexDirection: 'column',
};

const modalTitleStyle = {
  fontSize: '1.2rem',
  fontWeight: '800',
  color: '#fff',
  marginBottom: '16px',
};

const labelStyle = {
  fontSize: '0.78rem',
  fontWeight: '700',
  color: '#9FB3CE',
  marginBottom: '6px',
};

const inputStyle = {
  backgroundColor: '#0F1E36',
  border: '1px solid #2A4166',
  borderRadius: '10px',
  color: '#fff',
  padding: '10px 12px',
  fontSize: '0.9rem',
  outline: 'none',
  fontFamily: 'inherit',
  marginBottom: '16px',
};

const buttonRowStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  marginTop: '8px',
};

const cancelBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#9FB3CE',
  fontWeight: '700',
  cursor: 'pointer',
  padding: '10px 16px',
  fontFamily: 'inherit',
};

const submitBtnStyle = (enabled) => ({
  backgroundColor: '#F4A340',
  color: '#0F1E36',
  border: 'none',
  borderRadius: '20px',
  fontWeight: '800',
  padding: '10px 24px',
  cursor: enabled ? 'pointer' : 'not-allowed',
  opacity: enabled ? 1 : 0.5,
  fontFamily: 'inherit',
});
