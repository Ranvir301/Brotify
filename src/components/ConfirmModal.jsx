import React, { useEffect } from 'react';

export default function ConfirmModal({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  // press Esc to close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  return (
    <div style={overlayStyle} onClick={onCancel}>
      <div style={modalStyle} className="animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <h3 style={modalTitleStyle}>{title}</h3>
        <p style={modalTextStyle}>{message}</p>
        <div style={buttonRowStyle}>
          <button style={cancelBtnStyle} onClick={onCancel}>Cancel</button>
          <button style={confirmBtnStyle} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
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
  width: '360px',
  backgroundColor: '#16294A',
  border: '1px solid #2A4166',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
};

const modalTitleStyle = {
  fontSize: '1.2rem',
  fontWeight: '800',
  color: '#fff',
  marginBottom: '8px',
};

const modalTextStyle = {
  fontSize: '0.88rem',
  color: '#9FB3CE',
  marginBottom: '24px',
};

const buttonRowStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
};

const cancelBtnStyle = {
  backgroundColor: 'transparent',
  color: '#9FB3CE',
  border: '1px solid #2A4166',
  padding: '8px 18px',
  borderRadius: '20px',
  fontSize: '0.85rem',
  fontWeight: '700',
  cursor: 'pointer',
};

const confirmBtnStyle = {
  backgroundColor: '#ff4d4d',
  color: '#fff',
  border: 'none',
  padding: '8px 18px',
  borderRadius: '20px',
  fontSize: '0.85rem',
  fontWeight: '700',
  cursor: 'pointer',
};
