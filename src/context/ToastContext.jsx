import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((text, type = 'success') => {
    clearTimeout(timerRef.current);
    setToast({ text, type });
    timerRef.current = setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <div style={toastWrapperStyle}>
          <div style={toastStyle(toast.type)} className="animate-fade-in">
            {toast.text}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// Styling
const toastWrapperStyle = {
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: '110px',
  display: 'flex',
  justifyContent: 'center',
  pointerEvents: 'none',
  zIndex: 1000,
};

const toastStyle = (type) => ({
  backgroundColor: '#1D3557',
  border: `1px solid ${type === 'error' ? '#ff4d4d' : '#F4A340'}`,
  color: type === 'error' ? '#ff9999' : '#F4A340',
  padding: '10px 20px',
  borderRadius: '24px',
  fontSize: '0.85rem',
  fontWeight: '600',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
});
